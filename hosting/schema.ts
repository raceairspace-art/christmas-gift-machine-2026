import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const cards = sqliteTable("cards",{id:text("id").primaryKey(),data:text("data").notNull(),score:integer("score").notNull().default(0)})
export const settings = sqliteTable("settings",{name:text("name").primaryKey(),value:integer("value").notNull()})
