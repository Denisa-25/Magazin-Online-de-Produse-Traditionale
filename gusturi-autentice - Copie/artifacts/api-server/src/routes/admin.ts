import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireRole } from "../middlewares/session";

const router = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt?.toISOString(),
  };
}

router.get("/admin/sellers", requireRole("admin"), async (_req, res) => {
  const sellers = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.role, "seller"))
    .orderBy(usersTable.createdAt);

  res.json(sellers.map(formatUser));
});

router.patch("/admin/sellers/:id/approve", requireRole("admin"), async (req, res) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid seller id" });
    return;
  }

  const [seller] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, id), eq(usersTable.role, "seller")))
    .limit(1);

  if (!seller) {
    res.status(404).json({ error: "Seller not found" });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ status: "active" })
    .where(eq(usersTable.id, id))
    .returning();

  res.json(formatUser(updated));
});

router.patch("/admin/sellers/:id/disable", requireRole("admin"), async (req, res) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid seller id" });
    return;
  }

  const [seller] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, id), eq(usersTable.role, "seller")))
    .limit(1);

  if (!seller) {
    res.status(404).json({ error: "Seller not found" });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ status: "disabled" })
    .where(eq(usersTable.id, id))
    .returning();

  res.json(formatUser(updated));
});

export default router;
