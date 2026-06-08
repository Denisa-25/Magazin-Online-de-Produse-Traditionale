import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { usersTable } from "./src/schema/index"; // Am folosit numele corect găsit de tine
import { sql } from "drizzle-orm";

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const db = drizzle(client);

  console.log("Șterg utilizatorii din usersTable...");
  
  // TRUNCATE șterge tot și resetează tabela
  await db.execute(sql`TRUNCATE TABLE "users" RESTART IDENTITY CASCADE`); 
  
  console.log("Gata! Tabelul de utilizatori este acum gol.");
  await client.end();
}

run();