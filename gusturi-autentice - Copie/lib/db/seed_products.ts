import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { productsTable, usersTable } from "./src/schema/index";

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const db = drizzle(client);

  console.log("Obțin ID-ul vânzătorilor...");
  const sellers = await db.select().from(usersTable);
  const maria = sellers.find(s => s.email === "maria@email.com");
  const gheorghe = sellers.find(s => s.email === "gheorghe@email.com");

  if (!maria || !gheorghe) {
    console.error("Vânzători nu găsiți!");
    await client.end();
    return;
  }

  console.log("Șterg produsele existente...");
  await db.delete(productsTable);

  console.log("Adaug produse demo...");
  await db.insert(productsTable).values([
    {
      sellerId: maria.id,
      name: "Brânză de Burduf",
      description: "Brânză tradițională românească din lapte de oaie, afumată și conservată în foi de pin",
      price: "45.99",
      saleType: "FIXED",
      minimumPrice: null,
    },
    {
      sellerId: maria.id,
      name: "Mici Tradiționale",
      description: "Mici din carne de porc și vită, condimentați cu usturoi și cimbrișor",
      price: "32.50",
      saleType: "FIXED",
      minimumPrice: null,
    },
    {
      sellerId: gheorghe.id,
      name: "Miere de Acacia",
      description: "Miere pură de acacia, recoltată din Munții Apuseni",
      price: "55.00",
      saleType: "FIXED",
      minimumPrice: null,
    },
    {
      sellerId: gheorghe.id,
      name: "Ciorbă de Burtă",
      description: "Ciorbă tradițională, gata fiartă și congelată - se negociază prețul",
      price: "20.00",
      saleType: "NEGOTIABLE",
      minimumPrice: "18.00",
    },
    {
      sellerId: maria.id,
      name: "Papanasi",
      description: "Prăjitură tradițională cu brânză și magiun",
      price: "24.99",
      saleType: "FIXED",
      minimumPrice: null,
    },
  ]);

  console.log("✅ Demo products created successfully!");
  await client.end();
}

run().catch(console.error);
