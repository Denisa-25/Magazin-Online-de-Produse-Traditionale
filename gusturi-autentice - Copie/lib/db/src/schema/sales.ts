import { pgTable, serial, text, numeric, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const saleSaleTypeEnum = pgEnum("sale_sale_type", ["FIXED", "NEGOTIABLE"]);

export const salesTable = pgTable("sales", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  sellerId: integer("seller_id").notNull(),
  sellerName: text("seller_name").notNull(),
  buyerId: integer("buyer_id").notNull(),
  buyerName: text("buyer_name").notNull(),
  finalPrice: numeric("final_price", { precision: 12, scale: 2 }).notNull(),
  saleType: saleSaleTypeEnum("sale_type").notNull(),
  soldAt: timestamp("sold_at").notNull().defaultNow(),
});

export const insertSaleSchema = createInsertSchema(salesTable).omit({ id: true, soldAt: true });
export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof salesTable.$inferSelect;
