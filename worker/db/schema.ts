import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export * from "./auth-schema";

export const apartments = sqliteTable("apartments", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  area: integer("area").notNull(),
  rooms: integer("rooms").notNull(),
  floor: integer("floor"),
  totalFloors: integer("total_floors"),
  address: text("address").notNull(),
  images: text("images").notNull(),
  status: text("status").notNull().default("available"),
  listingType: text("listing_type").notNull().default("rent"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});
