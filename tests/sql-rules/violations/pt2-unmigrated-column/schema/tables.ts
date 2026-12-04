import { integer, pgTable, text, uuid } from "drizzle-orm/pg-core";

// Planted PT-2 drift: a column the committed migrations do not create.
export const unit = pgTable("unit", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull().unique(),
  factor: integer("factor").notNull(),
  symbol: text("symbol"),
});
