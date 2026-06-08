import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";
import { requireAuth } from "../middlewares/session";

const router = Router();

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "salt_gusturi").digest("hex");
}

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

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  if (!user || user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.status === "pending") {
    res.status(401).json({ error: "Your seller account is awaiting admin approval" });
    return;
  }

  if (user.status === "disabled") {
    res.status(401).json({ error: "Your account has been disabled" });
    return;
  }

  res.cookie("userId", String(user.id), {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "lax",
  });

  res.json({ user: formatUser(user), message: "Logged in successfully" });
});

router.post("/auth/logout", (_req, res) => {
  res.clearCookie("userId");
  res.json({ message: "Logged out successfully" });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!))
    .limit(1);

  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  res.json(formatUser(user));
});

router.post("/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email and password required" });
    return;
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  if (existing) {
    res.status(400).json({ error: "Email already in use" });
    return;
  }

  const [user] = await db
    .insert(usersTable)
    .values({
      name,
      email,
      passwordHash: hashPassword(password),
      role: "buyer",
      status: "active",
    })
    .returning();

  res.cookie("userId", String(user.id), {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "lax",
  });

  res.status(201).json({ user: formatUser(user), message: "Registered successfully" });
});

router.post("/auth/seller-register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: "Name, email and password required" });
    return;
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  if (existing) {
    res.status(400).json({ error: "Email already in use" });
    return;
  }

  await db.insert(usersTable).values({
    name,
    email,
    passwordHash: hashPassword(password),
    role: "seller",
    status: "pending",
  });

  res.status(201).json({ message: "Seller request submitted. An administrator will review your account." });
});

export default router;
