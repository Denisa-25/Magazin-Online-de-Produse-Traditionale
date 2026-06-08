import { Router } from "express";
import { db } from "@workspace/db";
import { offersTable, productsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/session";

const router = Router();

function formatOffer(
  offer: typeof offersTable.$inferSelect,
  product: typeof productsTable.$inferSelect,
  buyer: typeof usersTable.$inferSelect
) {
  return {
    id: offer.id,
    productId: offer.productId,
    productName: product.name,
    buyerId: offer.buyerId,
    buyerName: buyer.name,
    proposedPrice: parseFloat(offer.proposedPrice),
    status: offer.status,
    createdAt: offer.createdAt?.toISOString(),
  };
}

router.get("/products/:id/offers", requireRole("seller"), async (req, res) => {
  const productId = parseInt(String(req.params.id));
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  // Ensure seller owns this product
  const [product] = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.id, productId), eq(productsTable.sellerId, req.userId!)))
    .limit(1);

  if (!product) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }

  const offers = await db
    .select()
    .from(offersTable)
    .leftJoin(usersTable, eq(offersTable.buyerId, usersTable.id))
    .where(eq(offersTable.productId, productId));

  res.json(
    offers.map((row) =>
      formatOffer(row.offers, product, row.users!)
    )
  );
});

router.post("/products/:id/offers", requireRole("buyer"), async (req, res) => {
  const productId = parseInt(String(req.params.id));
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const { proposedPrice } = req.body;
  if (proposedPrice == null || proposedPrice <= 0) {
    res.status(400).json({ error: "proposedPrice must be a positive number" });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId))
    .limit(1);

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (product.saleType !== "NEGOTIABLE") {
    res.status(400).json({ error: "This product does not accept offers" });
    return;
  }

  const [buyer] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!))
    .limit(1);

  // Auto-reject if below minimum price (silently drop)
  if (product.minimumPrice && parseFloat(proposedPrice) < parseFloat(product.minimumPrice)) {
    // Return a "rejected" offer without storing it
    res.status(201).json({
      id: -1,
      productId,
      productName: product.name,
      buyerId: buyer.id,
      buyerName: buyer.name,
      proposedPrice: parseFloat(proposedPrice),
      status: "REJECTED",
      createdAt: new Date().toISOString(),
    });
    return;
  }

  const [offer] = await db
    .insert(offersTable)
    .values({
      productId,
      buyerId: req.userId!,
      proposedPrice: String(proposedPrice),
      status: "PENDING",
    })
    .returning();

  res.status(201).json(formatOffer(offer, product, buyer));
});

router.get("/offers", requireRole("buyer"), async (req, res) => {
  const offers = await db
    .select()
    .from(offersTable)
    .leftJoin(productsTable, eq(offersTable.productId, productsTable.id))
    .leftJoin(usersTable, eq(offersTable.buyerId, usersTable.id))
    .where(eq(offersTable.buyerId, req.userId!));

  const [buyer] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!))
    .limit(1);

  res.json(
    offers.map((row) => ({
      id: row.offers.id,
      productId: row.offers.productId,
      productName: row.products?.name ?? "Unknown Product",
      buyerId: row.offers.buyerId,
      buyerName: buyer.name,
      proposedPrice: parseFloat(row.offers.proposedPrice),
      status: row.offers.status,
      createdAt: row.offers.createdAt?.toISOString(),
    }))
  );
});

router.patch("/offers/:id/approve", requireRole("seller"), async (req, res) => {
  const offerId = parseInt(String(req.params.id));
  if (isNaN(offerId)) {
    res.status(400).json({ error: "Invalid offer id" });
    return;
  }

  const [row] = await db
    .select()
    .from(offersTable)
    .leftJoin(productsTable, eq(offersTable.productId, productsTable.id))
    .leftJoin(usersTable, eq(offersTable.buyerId, usersTable.id))
    .where(eq(offersTable.id, offerId))
    .limit(1);

  if (!row || row.products?.sellerId !== req.userId) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }

  const [updated] = await db
    .update(offersTable)
    .set({ status: "APPROVED" })
    .where(eq(offersTable.id, offerId))
    .returning();

  res.json(formatOffer(updated, row.products!, row.users!));
});

router.patch("/offers/:id/reject", requireRole("seller"), async (req, res) => {
  const offerId = parseInt(String(req.params.id));
  if (isNaN(offerId)) {
    res.status(400).json({ error: "Invalid offer id" });
    return;
  }

  const [row] = await db
    .select()
    .from(offersTable)
    .leftJoin(productsTable, eq(offersTable.productId, productsTable.id))
    .leftJoin(usersTable, eq(offersTable.buyerId, usersTable.id))
    .where(eq(offersTable.id, offerId))
    .limit(1);

  if (!row || row.products?.sellerId !== req.userId) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }

  const [updated] = await db
    .update(offersTable)
    .set({ status: "REJECTED" })
    .where(eq(offersTable.id, offerId))
    .returning();

  res.json(formatOffer(updated, row.products!, row.users!));
});

export default router;
