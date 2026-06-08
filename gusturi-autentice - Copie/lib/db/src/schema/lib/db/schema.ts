import { pgTable, text, boolean, serial, timestamp, decimal, integer, varchar } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  parola: varchar('parola', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).default('cumparator').notNull(), // 'admin' | 'vanzator' | 'cumparator'
  isApproved: boolean('is_approved').default(false).notNull(), // pentru vânzători
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const produse = pgTable('produse', {
  id: serial('id').primaryKey(),
  nume: varchar('nume', { length: 255 }).notNull(),
  pret: decimal('pret', { precision: 10, scale: 2 }).notNull(),
  pretMinim: decimal('pret_minim', { precision: 10, scale: 2 }),
  descriere: text('descriere'),
  vanzatorId: integer('vanzator_id').references(() => users.id).notNull(),
  isNegociabil: boolean('is_negociabil').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const oferte = pgTable('oferte', {
  id: serial('id').primaryKey(),
  produsId: integer('produs_id').references(() => produse.id).notNull(),
  cumparatorId: integer('cumparator_id').references(() => users.id).notNull(),
  pretOferta: decimal('pret_oferta', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('pending').notNull(), // 'pending' | 'approved' | 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const vanzari = pgTable('vanzari', {
  id: serial('id').primaryKey(),
  produsId: integer('produs_id').references(() => produse.id).notNull(),
  cumparatorId: integer('cumparator_id').references(() => users.id).notNull(),
  vanzatorId: integer('vanzator_id').references(() => users.id).notNull(),
  pretFinal: decimal('pret_final', { precision: 10, scale: 2 }).notNull(),
  data: timestamp('data').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  produseVanzare: many(produse),
  oferteProprietate: many(oferte),
  cumparaturiIstoric: many(vanzari),
}));

export const produseRelations = relations(produse, ({ one, many }) => ({
  vanzator: one(users, { fields: [produse.vanzatorId], references: [users.id] }),
  oferte: many(oferte),
}));

export const ofertaRelations = relations(oferte, ({ one }) => ({
  produs: one(produse, { fields: [oferte.produsId], references: [produse.id] }),
  cumparator: one(users, { fields: [oferte.cumparatorId], references: [users.id] }),
}));