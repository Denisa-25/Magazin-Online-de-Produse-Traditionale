import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { usersTable } from "./src/schema/index";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password + "salt_gusturi").digest("hex");
}

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const db = drizzle(client);

  console.log("Șterg utilizatorii existenți...");
  await db.delete(usersTable);

  console.log("Adaug utilizatorii demo...");
  await db.insert(usersTable).values([
    {
      name: "Admin",
      email: "admin@email.com",
      passwordHash: hashPassword("admin"),
      role: "admin",
      status: "active",
    },
    {
      name: "Maria",
      email: "maria@email.com",
      passwordHash: hashPassword("maria123"),
      role: "seller",
      status: "active",
    },
    {
      name: "Gheorghe",
      email: "gheorghe@email.com",
      passwordHash: hashPassword("gheorghe123"),
      role: "seller",
      status: "active",
    },
    {
      name: "Ion",
      email: "ion@email.com",
      passwordHash: hashPassword("ion123"),
      role: "buyer",
      status: "active",
    },
  ]);

  console.log("✅ Demo users created successfully!");
  await client.end();
}

run().catch(console.error);
