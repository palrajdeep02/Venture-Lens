import { pgTable, uuid, varchar, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  ideaText: text("idea_text").notNull(),
  market: varchar("market", { length: 255 }).notNull(),
  audience: varchar("audience", { length: 255 }).notNull(),
  budget: varchar("budget", { length: 100 }),
  feasibilityScore: integer("feasibility_score").notNull(),
  marketDemand: text("market_demand").notNull(),
  competition: text("competition").notNull(),
  risks: jsonb("risks").notNull(), // array of { risk: string, mitigation: string }
  verdict: text("verdict").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
