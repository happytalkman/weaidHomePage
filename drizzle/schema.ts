import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Education masterclass enrollment table.
 * Stores course enrollment requests submitted from the Education page.
 */
export const enrollments = mysqlTable("enrollments", {
  id: int("id").autoincrement().primaryKey(),
  /** Full name of the applicant */
  name: varchar("name", { length: 200 }).notNull(),
  /** Email address for contact */
  email: varchar("email", { length: 320 }).notNull(),
  /** Phone number (optional) */
  phone: varchar("phone", { length: 30 }),
  /** Organization or company name (optional) */
  organization: varchar("organization", { length: 200 }),
  /** Selected pricing plan: EARLY_BIRD, STANDARD, TEAM */
  plan: mysqlEnum("plan", ["EARLY_BIRD", "STANDARD", "TEAM"]).notNull(),
  /** Current role / background of the applicant */
  role: varchar("role", { length: 100 }),
  /** Additional message or notes from the applicant */
  message: text("message"),
  /** Enrollment status */
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled"]).default("pending").notNull(),
  /** Preferred language at time of enrollment */
  lang: varchar("lang", { length: 5 }).default("ko"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = typeof enrollments.$inferInsert;
