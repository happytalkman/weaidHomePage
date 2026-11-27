import { boolean, index, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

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


/**
 * WeAid infrastructure inventory. Host connection details are stored as metadata
 * only; this table is not an execution allowlist until reviewed by an operator.
 */
export const automationAssets = mysqlTable("automation_assets", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().unique(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  assetType: mysqlEnum("assetType", ["SERVER", "VM", "NETWORK", "APPLICATION"]).notNull(),
  environment: mysqlEnum("environment", ["DEV", "STAGING", "PROD"]).notNull(),
  networkZone: varchar("networkZone", { length: 80 }).notNull(),
  owner: varchar("owner", { length: 120 }).notNull(),
  hostname: varchar("hostname", { length: 255 }),
  status: mysqlEnum("status", ["DISCOVERED", "ACTIVE", "MAINTENANCE", "RETIRED"]).default("DISCOVERED").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type AutomationAsset = typeof automationAssets.$inferSelect;
export type InsertAutomationAsset = typeof automationAssets.$inferInsert;

/** Semantic ontology concepts (TBox vocabulary and governed domain concepts). */
export const ontologyConcepts = mysqlTable("ontology_concepts", {
  id: int("id").autoincrement().primaryKey(),
  iri: varchar("iri", { length: 255 }).notNull().unique(),
  label: varchar("label", { length: 160 }).notNull(),
  conceptType: mysqlEnum("conceptType", ["SERVICE", "APPLICATION", "HOST", "NETWORK_ZONE", "POLICY", "PLAYBOOK"]).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type OntologyConcept = typeof ontologyConcepts.$inferSelect;
export type InsertOntologyConcept = typeof ontologyConcepts.$inferInsert;

/** Directed RDF-like subject-predicate-object links between governed concepts. */
export const ontologyRelations = mysqlTable("ontology_relations", {
  id: int("id").autoincrement().primaryKey(),
  subjectIri: varchar("subjectIri", { length: 255 }).notNull().references(() => ontologyConcepts.iri, { onDelete: "restrict" }),
  predicate: varchar("predicate", { length: 120 }).notNull(),
  objectIri: varchar("objectIri", { length: 255 }).notNull().references(() => ontologyConcepts.iri, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("ontology_relations_subject_idx").on(table.subjectIri),
  index("ontology_relations_object_idx").on(table.objectIri),
]);
export type OntologyRelation = typeof ontologyRelations.$inferSelect;
export type InsertOntologyRelation = typeof ontologyRelations.$inferInsert;


/**
 * Explicit, ordered policy rules. No matching rule means DENY.
 * ALLOW only authorizes a preview decision; it never starts execution.
 */
export const automationPolicies = mysqlTable("automation_policies", {
  id: int("id").autoincrement().primaryKey(),
  policyKey: varchar("policyKey", { length: 100 }).notNull().unique(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  assetType: mysqlEnum("assetType", ["ANY", "SERVER", "VM", "NETWORK", "APPLICATION"]).default("ANY").notNull(),
  environment: mysqlEnum("environment", ["ANY", "DEV", "STAGING", "PROD"]).default("ANY").notNull(),
  playbookId: varchar("playbookId", { length: 120 }).notNull(),
  decision: mysqlEnum("decision", ["ALLOW", "DENY"]).notNull(),
  priority: int("priority").default(100).notNull(),
  enabled: boolean("enabled").default(true).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("automation_policies_priority_idx").on(table.enabled, table.priority, table.id)]);
export type AutomationPolicy = typeof automationPolicies.$inferSelect;
export type InsertAutomationPolicy = typeof automationPolicies.$inferInsert;
