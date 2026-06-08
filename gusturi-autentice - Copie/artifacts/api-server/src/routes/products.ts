import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, usersTable, offersTable, salesTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/session";

const router = Router();

function formatProduct(
  product: typeof productsTable.$inferSelect,
  seller: typeof usersTable.$inferSelect
) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: parseFloat(product.price),
    saleType: product.saleType,
    sellerId: product.sellerId,
    sellerName: seller.name,
    createdAt: product.createdAt?.toISOString(),
  };
}

router.get("/products", async (req, res) => {
  const { search, type } = req.query as { search?: string; type?: string };

  const conditions = [];
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (type && (type === "FIXED" || type === "NEGOTIABLE")) {
    conditions.push(eq(productsTable.saleType, type));
  }

  const products = await db
    .select()
    .from(productsTable)
    .leftJoin(usersTable, eq(productsTable.sellerId, usersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`${productsTable.createdAt} DESC`);

  res.json(
    products.map((row) =>
      formatProduct(row.products, row.users!)
    )
  );
});

router.post("/products", requireRole("seller"), async (req, res) => {
  const { name, description, price, saleType, minimumPrice } = req.body;

  if (!name || !description || price == null || !saleType) {
    res.status(400).json({ error: "name, description, price and saleType are required" });
    return;
  }

  if (saleType === "NEGOTIABLE" && minimumPrice == null) {
    res.status(400).json({ error: "minimumPrice is required for NEGOTIABLE products" });
    return;
  }

  const [product] = await db
    .insert(productsTable)
    .values({
      name,
      description,
      price: String(price),
      saleType,
      minimumPrice: minimumPrice != null ? String(minimumPrice) : null,
      sellerId: req.userId!,
    })
    .returning();

  const [seller] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!))
    .limit(1);

  res.status(201).json(formatProduct(product, seller));
});

router.get("/products/:id", async (req, res) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [row] = await db
    .select()
    .from(productsTable)
    .leftJoin(usersTable, eq(productsTable.sellerId, usersTable.id))
    .where(eq(productsTable.id, id))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(formatProduct(row.products, row.users!));
});

router.delete("/products/:id", requireRole("seller"), async (req, res) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.id, id), eq(productsTable.sellerId, req.userId!)))
    .limit(1);

  if (!product) {
    res.status(403).json({ error: "Not authorized or product not found" });
    return;
  }

  // Remove all pending offers first
  await db
    .delete(offersTable)
    .where(and(eq(offersTable.productId, id), eq(offersTable.status, "PENDING")));

  await db.delete(productsTable).where(eq(productsTable.id, id));

  res.json({ message: "Product cancelled successfully" });
});

router.post("/products/:id/buy", requireAuth, async (req, res) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  if (req.userRole === "seller") {
    res.status(403).json({ error: "Sellers cannot purchase products" });
    return;
  }

  const [row] = await db
    .select()
    .from(productsTable)
    .leftJoin(usersTable, eq(productsTable.sellerId, usersTable.id))
    .where(eq(productsTable.id, id))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const product = row.products;
  const seller = row.users!;

  const [buyer] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!))
    .limit(1);

  let finalPrice = parseFloat(product.price);
  let saleType: "FIXED" | "NEGOTIABLE" = product.saleType as "FIXED" | "NEGOTIABLE";

  if (product.saleType === "NEGOTIABLE") {
    const { offerId } = req.body ?? {};
    if (!offerId) {
      res.status(400).json({ error: "offerId required for negotiable products" });
      return;
    }

    const [offer] = await db
      .select()
      .from(offersTable)
      .where(
        and(
          eq(offersTable.id, offerId),
          eq(offersTable.productId, id),
          eq(offersTable.buyerId, req.userId!),
          eq(offersTable.status, "APPROVED")
        )
      )
      .limit(1);

    if (!offer) {
      res.status(400).json({ error: "No approved offer found for this product" });
      return;
    }

    finalPrice = parseFloat(offer.proposedPrice);
    saleType = "NEGOTIABLE";

    // Remove the used offer
    await db.delete(offersTable).where(eq(offersTable.id, offerId));
  }

  // Log the sale
  const [sale] = await db
    .insert(salesTable)
    .values({
      productId: product.id,
      productName: product.name,
      sellerId: seller.id,
      sellerName: seller.name,
      buyerId: buyer.id,
      buyerName: buyer.name,
      finalPrice: String(finalPrice),
      saleType,
    })
    .returning();

  // Remove product and all remaining offers
  await db
    .delete(offersTable)
    .where(eq(offersTable.productId, id));

  await db.delete(productsTable).where(eq(productsTable.id, id));

  res.json({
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
  });
});

export default router;
