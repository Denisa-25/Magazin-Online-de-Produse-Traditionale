import { Router } from "express";
import { db } from "@workspace/db";
import { salesTable, productsTable, offersTable, usersTable } from "@workspace/db";
import { eq, sql, sum, count, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/session";

const router = Router();

function formatSale(sale: typeof salesTable.$inferSelect) {
  return {
    id: sale.id,
    productId: sale.productId,
    productName: sale.productName,
    sellerId: sale.sellerId,
    sellerName: sale.sellerName,
    buyerId: sale.buyerId,
    buyerName: sale.buyerName,
    finalPrice: parseFloat(sale.finalPrice),
    saleType: sale.saleType,
    soldAt: sale.soldAt?.toISOString(),
  };
}

router.get("/sales", requireAuth, async (req, res) => {
  let sales;
  if (req.userRole === "admin") {
    sales = await db
      .select()
      .from(salesTable)
      .orderBy(sql`${salesTable.soldAt} DESC`);
  } else if (req.userRole === "seller") {
    sales = await db
      .select()
      .from(salesTable)
      .where(eq(salesTable.sellerId, req.userId!))
      .orderBy(sql`${salesTable.soldAt} DESC`);
  } else {
    sales = await db
      .select()
      .from(salesTable)
      .where(eq(salesTable.buyerId, req.userId!))
      .orderBy(sql`${salesTable.soldAt} DESC`);
  }

  res.json(sales.map(formatSale));
});

router.get("/dashboard/stats", requireAuth, async (req, res) => {
  if (req.userRole === "admin") {
    const [productCount] = await db.select({ count: count() }).from(productsTable);
    const [saleCount] = await db.select({ count: count() }).from(salesTable);
    const [revenue] = await db.select({ total: sum(salesTable.finalPrice) }).from(salesTable);
    const [pendingSellerCount] = await db
      .select({ count: count() })
      .from(usersTable)
      .where(and(eq(usersTable.role, "seller"), eq(usersTable.status, "pending")));
    const [pendingOfferCount] = await db
      .select({ count: count() })
      .from(offersTable)
      .where(eq(offersTable.status, "PENDING"));
    const recentSales = await db
      .select()
      .from(salesTable)
      .orderBy(sql`${salesTable.soldAt} DESC`)
      .limit(5);

    res.json({
      totalProducts: Number(productCount?.count ?? 0),
      totalSales: Number(saleCount?.count ?? 0),
      totalRevenue: parseFloat(revenue?.total ?? "0"),
      pendingSellers: Number(pendingSellerCount?.count ?? 0),
      pendingOffers: Number(pendingOfferCount?.count ?? 0),
      recentSales: recentSales.map(formatSale),
    });
  } else if (req.userRole === "seller") {
    const [productCount] = await db
      .select({ count: count() })
      .from(productsTable)
      .where(eq(productsTable.sellerId, req.userId!));
    const [saleCount] = await db
      .select({ count: count() })
      .from(salesTable)
      .where(eq(salesTable.sellerId, req.userId!));
    const [revenue] = await db
      .select({ total: sum(salesTable.finalPrice) })
      .from(salesTable)
      .where(eq(salesTable.sellerId, req.userId!));

    const sellerProductIds = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.sellerId, req.userId!));
    const ids = sellerProductIds.map((r) => r.id);
    const pendingOfferCount = ids.length === 0 ? 0 : await db
      .select({ count: count() })
      .from(offersTable)
      .where(and(eq(offersTable.status, "PENDING"), sql`${offersTable.productId} = ANY(${ids})`))
      .then(([r]) => Number(r?.count ?? 0));

    const recentSales = await db
      .select()
      .from(salesTable)
      .where(eq(salesTable.sellerId, req.userId!))
      .orderBy(sql`${salesTable.soldAt} DESC`)
      .limit(5);

    res.json({
      totalProducts: Number(productCount?.count ?? 0),
      totalSales: Number(saleCount?.count ?? 0),
      totalRevenue: parseFloat(revenue?.total ?? "0"),
      pendingSellers: 0,
      pendingOffers: pendingOfferCount,
      recentSales: recentSales.map(formatSale),
    });
  } else {
    const [saleCount] = await db
      .select({ count: count() })
      .from(salesTable)
      .where(eq(salesTable.buyerId, req.userId!));
    const [totalSpent] = await db
      .select({ total: sum(salesTable.finalPrice) })
      .from(salesTable)
      .where(eq(salesTable.buyerId, req.userId!));
    const [pendingOfferCount] = await db
      .select({ count: count() })
      .from(offersTable)
      .where(and(eq(offersTable.buyerId, req.userId!), eq(offersTable.status, "PENDING")));
    const recentSales = await db
      .select()
      .from(salesTable)
      .where(eq(salesTable.buyerId, req.userId!))
      .orderBy(sql`${salesTable.soldAt} DESC`)
      .limit(5);

    res.json({
      totalProducts: 0,
      totalSales: Number(saleCount?.count ?? 0),
      totalRevenue: parseFloat(totalSpent?.total ?? "0"),
      pendingSellers: 0,
      pendingOffers: Number(pendingOfferCount?.count ?? 0),
      recentSales: recentSales.map(formatSale),
    });
  }
});

export default router;
