import { boolean, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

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

/** Explicit bridge from an inventory asset to a typed ontology concept. */
export const automationAssetConceptLinks = mysqlTable("automation_asset_concept_links", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "restrict" }),
  conceptIri: varchar("conceptIri", { length: 255 }).notNull().references(() => ontologyConcepts.iri, { onDelete: "restrict" }),
  predicate: mysqlEnum("predicate", ["INSTANCE_OF", "LOCATED_IN", "MANAGED_BY", "DEPENDS_ON", "PROVIDES"]).notNull(),
  createdBy: int("createdBy").notNull().references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("automation_asset_concept_link_unique").on(table.assetKey, table.conceptIri, table.predicate),
  index("automation_asset_concept_asset_idx").on(table.assetKey),
  index("automation_asset_concept_iri_idx").on(table.conceptIri),
]);
export type AutomationAssetConceptLink = typeof automationAssetConceptLinks.$inferSelect;
export type InsertAutomationAssetConceptLink = typeof automationAssetConceptLinks.$inferInsert;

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


/** Durable request state. APPROVED is not an execution state; no runner is connected. */
export const automationJobs = mysqlTable("automation_jobs", {
  id: int("id").autoincrement().primaryKey(),
  jobId: varchar("jobId", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "restrict" }),
  playbookId: varchar("playbookId", { length: 120 }).notNull(),
  requestedBy: int("requestedBy").notNull().references(() => users.id, { onDelete: "restrict" }),
  status: mysqlEnum("status", ["AWAITING_APPROVAL", "APPROVED", "REJECTED", "EXPIRED"]).notNull(),
  policyDecision: mysqlEnum("policyDecision", ["ALLOW", "DENY"]).notNull(),
  policyReason: varchar("policyReason", { length: 100 }).notNull(),
  planHash: varchar("planHash", { length: 64 }).notNull(),
  planJson: text("planJson").notNull(),
  idempotencyKey: varchar("idempotencyKey", { length: 128 }).notNull().unique(),
  approvalExpiresAt: timestamp("approvalExpiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("automation_jobs_status_created_idx").on(table.status, table.createdAt),
  index("automation_jobs_asset_idx").on(table.assetKey),
]);
export type AutomationJob = typeof automationJobs.$inferSelect;
export type InsertAutomationJob = typeof automationJobs.$inferInsert;

/** One immutable approval/rejection decision per job. Requester cannot approve own job. */
export const automationJobApprovals = mysqlTable("automation_job_approvals", {
  id: int("id").autoincrement().primaryKey(),
  jobId: varchar("jobId", { length: 64 }).notNull().references(() => automationJobs.jobId, { onDelete: "restrict" }),
  approverId: int("approverId").notNull().references(() => users.id, { onDelete: "restrict" }),
  decision: mysqlEnum("decision", ["APPROVE", "REJECT"]).notNull(),
  comment: varchar("comment", { length: 1000 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [uniqueIndex("automation_job_approvals_job_unique").on(table.jobId)]);
export type AutomationJobApproval = typeof automationJobApprovals.$inferSelect;

/** Append-only state transition and request history. */
export const automationJobEvents = mysqlTable("automation_job_events", {
  id: int("id").autoincrement().primaryKey(),
  jobId: varchar("jobId", { length: 64 }).notNull().references(() => automationJobs.jobId, { onDelete: "restrict" }),
  actorId: int("actorId").references(() => users.id, { onDelete: "set null" }),
  eventType: varchar("eventType", { length: 80 }).notNull(),
  fromState: varchar("fromState", { length: 40 }),
  toState: varchar("toState", { length: 40 }).notNull(),
  detail: text("detail"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [index("automation_job_events_job_created_idx").on(table.jobId, table.createdAt)]);
export type AutomationJobEvent = typeof automationJobEvents.$inferSelect;

/** Observability telemetry. Raw events are normalized into metrics/logs/alerts/incidents. */
export const automationMetrics = mysqlTable("automation_metrics", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "cascade" }),
  metricName: varchar("metricName", { length: 120 }).notNull(),
  metricValue: varchar("metricValue", { length: 64 }).notNull(),
  unit: varchar("unit", { length: 32 }),
  source: varchar("source", { length: 80 }).notNull(),
  observedAt: timestamp("observedAt").defaultNow().notNull(),
}, (table) => [
  index("automation_metrics_asset_time_idx").on(table.assetKey, table.observedAt),
  index("automation_metrics_name_time_idx").on(table.metricName, table.observedAt),
]);
export type AutomationMetric = typeof automationMetrics.$inferSelect;
export type InsertAutomationMetric = typeof automationMetrics.$inferInsert;

export const automationLogs = mysqlTable("automation_logs", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "cascade" }),
  level: mysqlEnum("level", ["DEBUG","INFO","WARN","ERROR","FATAL"]).notNull(),
  message: text("message").notNull(),
  source: varchar("source", { length: 80 }).notNull(),
  correlationId: varchar("correlationId", { length: 128 }),
  observedAt: timestamp("observedAt").defaultNow().notNull(),
}, (table) => [
  index("automation_logs_asset_time_idx").on(table.assetKey, table.observedAt),
  index("automation_logs_level_time_idx").on(table.level, table.observedAt),
]);
export type AutomationLog = typeof automationLogs.$inferSelect;
export type InsertAutomationLog = typeof automationLogs.$inferInsert;

export const automationAlerts = mysqlTable("automation_alerts", {
  id: int("id").autoincrement().primaryKey(),
  alertKey: varchar("alertKey", { length: 120 }).notNull().unique(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "cascade" }),
  severity: mysqlEnum("severity", ["INFO","WARN","CRITICAL"]).notNull(),
  ruleName: varchar("ruleName", { length: 160 }).notNull(),
  status: mysqlEnum("status", ["OPEN","ACKNOWLEDGED","RESOLVED"]).default("OPEN").notNull(),
  message: text("message").notNull(),
  observedAt: timestamp("observedAt").defaultNow().notNull(),
  resolvedAt: timestamp("resolvedAt"),
}, (table) => [
  index("automation_alerts_asset_status_idx").on(table.assetKey, table.status, table.observedAt),
  index("automation_alerts_severity_idx").on(table.severity, table.observedAt),
]);
export type AutomationAlert = typeof automationAlerts.$inferSelect;
export type InsertAutomationAlert = typeof automationAlerts.$inferInsert;

export const automationIncidents = mysqlTable("automation_incidents", {
  id: int("id").autoincrement().primaryKey(),
  incidentKey: varchar("incidentKey", { length: 120 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  severity: mysqlEnum("severity", ["INFO","WARN","CRITICAL"]).notNull(),
  status: mysqlEnum("status", ["OPEN","ACKNOWLEDGED","RESOLVED"]).default("OPEN").notNull(),
  rootCause: text("rootCause"),
  alertIds: text("alertIds").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("automation_incidents_status_time_idx").on(table.status, table.updatedAt),
]);
export type AutomationIncident = typeof automationIncidents.$inferSelect;
export type InsertAutomationIncident = typeof automationIncidents.$inferInsert;
