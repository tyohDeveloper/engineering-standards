import { integer, pgTable, text, uuid } from "drizzle-orm/pg-core";

export const unit = pgTable("unit", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull().unique(),
  factor: integer("factor").notNull(),
  symbol: text("symbol").notNull(),
});
