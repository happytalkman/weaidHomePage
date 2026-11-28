// server/vercelApi.ts
import "dotenv/config";
import { createHmac as createHmac2, timingSafeEqual } from "node:crypto";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// server/db.ts
import { eq, desc, asc } from "drizzle-orm";
import { createHash, randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2/promise";

// drizzle/schema.ts
import { boolean, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
var users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
});
var enrollments = mysqlTable("enrollments", {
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
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
var automationAssets = mysqlTable("automation_assets", {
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
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
var ontologyConcepts = mysqlTable("ontology_concepts", {
  id: int("id").autoincrement().primaryKey(),
  iri: varchar("iri", { length: 255 }).notNull().unique(),
  label: varchar("label", { length: 160 }).notNull(),
  conceptType: mysqlEnum("conceptType", ["SERVICE", "APPLICATION", "HOST", "NETWORK_ZONE", "POLICY", "PLAYBOOK"]).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
var automationAssetConceptLinks = mysqlTable("automation_asset_concept_links", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "restrict" }),
  conceptIri: varchar("conceptIri", { length: 255 }).notNull().references(() => ontologyConcepts.iri, { onDelete: "restrict" }),
  predicate: mysqlEnum("predicate", ["INSTANCE_OF", "LOCATED_IN", "MANAGED_BY", "DEPENDS_ON", "PROVIDES"]).notNull(),
  createdBy: int("createdBy").notNull().references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull()
}, (table) => [
  uniqueIndex("automation_asset_concept_link_unique").on(table.assetKey, table.conceptIri, table.predicate),
  index("automation_asset_concept_asset_idx").on(table.assetKey),
  index("automation_asset_concept_iri_idx").on(table.conceptIri)
]);
var ontologyRelations = mysqlTable("ontology_relations", {
  id: int("id").autoincrement().primaryKey(),
  subjectIri: varchar("subjectIri", { length: 255 }).notNull().references(() => ontologyConcepts.iri, { onDelete: "restrict" }),
  predicate: varchar("predicate", { length: 120 }).notNull(),
  objectIri: varchar("objectIri", { length: 255 }).notNull().references(() => ontologyConcepts.iri, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull()
}, (table) => [
  index("ontology_relations_subject_idx").on(table.subjectIri),
  index("ontology_relations_object_idx").on(table.objectIri)
]);
var automationPolicies = mysqlTable("automation_policies", {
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
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
}, (table) => [index("automation_policies_priority_idx").on(table.enabled, table.priority, table.id)]);
var automationJobs = mysqlTable("automation_jobs", {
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
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
}, (table) => [
  index("automation_jobs_status_created_idx").on(table.status, table.createdAt),
  index("automation_jobs_asset_idx").on(table.assetKey)
]);
var automationJobApprovals = mysqlTable("automation_job_approvals", {
  id: int("id").autoincrement().primaryKey(),
  jobId: varchar("jobId", { length: 64 }).notNull().references(() => automationJobs.jobId, { onDelete: "restrict" }),
  approverId: int("approverId").notNull().references(() => users.id, { onDelete: "restrict" }),
  decision: mysqlEnum("decision", ["APPROVE", "REJECT"]).notNull(),
  comment: varchar("comment", { length: 1e3 }),
  createdAt: timestamp("createdAt").defaultNow().notNull()
}, (table) => [uniqueIndex("automation_job_approvals_job_unique").on(table.jobId)]);
var automationJobEvents = mysqlTable("automation_job_events", {
  id: int("id").autoincrement().primaryKey(),
  jobId: varchar("jobId", { length: 64 }).notNull().references(() => automationJobs.jobId, { onDelete: "restrict" }),
  actorId: int("actorId").references(() => users.id, { onDelete: "set null" }),
  eventType: varchar("eventType", { length: 80 }).notNull(),
  fromState: varchar("fromState", { length: 40 }),
  toState: varchar("toState", { length: 40 }).notNull(),
  detail: text("detail"),
  createdAt: timestamp("createdAt").defaultNow().notNull()
}, (table) => [index("automation_job_events_job_created_idx").on(table.jobId, table.createdAt)]);
var automationMetrics = mysqlTable("automation_metrics", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "cascade" }),
  metricName: varchar("metricName", { length: 120 }).notNull(),
  metricValue: varchar("metricValue", { length: 64 }).notNull(),
  unit: varchar("unit", { length: 32 }),
  source: varchar("source", { length: 80 }).notNull(),
  observedAt: timestamp("observedAt").defaultNow().notNull()
}, (table) => [
  index("automation_metrics_asset_time_idx").on(table.assetKey, table.observedAt),
  index("automation_metrics_name_time_idx").on(table.metricName, table.observedAt)
]);
var automationLogs = mysqlTable("automation_logs", {
  id: int("id").autoincrement().primaryKey(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "cascade" }),
  level: mysqlEnum("level", ["DEBUG", "INFO", "WARN", "ERROR", "FATAL"]).notNull(),
  message: text("message").notNull(),
  source: varchar("source", { length: 80 }).notNull(),
  correlationId: varchar("correlationId", { length: 128 }),
  observedAt: timestamp("observedAt").defaultNow().notNull()
}, (table) => [
  index("automation_logs_asset_time_idx").on(table.assetKey, table.observedAt),
  index("automation_logs_level_time_idx").on(table.level, table.observedAt)
]);
var automationAlerts = mysqlTable("automation_alerts", {
  id: int("id").autoincrement().primaryKey(),
  alertKey: varchar("alertKey", { length: 120 }).notNull().unique(),
  assetKey: varchar("assetKey", { length: 80 }).notNull().references(() => automationAssets.assetKey, { onDelete: "cascade" }),
  severity: mysqlEnum("severity", ["INFO", "WARN", "CRITICAL"]).notNull(),
  ruleName: varchar("ruleName", { length: 160 }).notNull(),
  status: mysqlEnum("status", ["OPEN", "ACKNOWLEDGED", "RESOLVED"]).default("OPEN").notNull(),
  message: text("message").notNull(),
  observedAt: timestamp("observedAt").defaultNow().notNull(),
  resolvedAt: timestamp("resolvedAt")
}, (table) => [
  index("automation_alerts_asset_status_idx").on(table.assetKey, table.status, table.observedAt),
  index("automation_alerts_severity_idx").on(table.severity, table.observedAt)
]);
var automationIncidents = mysqlTable("automation_incidents", {
  id: int("id").autoincrement().primaryKey(),
  incidentKey: varchar("incidentKey", { length: 120 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  severity: mysqlEnum("severity", ["INFO", "WARN", "CRITICAL"]).notNull(),
  status: mysqlEnum("status", ["OPEN", "ACKNOWLEDGED", "RESOLVED"]).default("OPEN").notNull(),
  rootCause: text("rootCause"),
  alertIds: text("alertIds").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
}, (table) => [
  index("automation_incidents_status_time_idx").on(table.status, table.updatedAt)
]);

// server/_core/env.ts
var ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
};

// server/db.ts
var _db = null;
var _pool = null;
async function getDb() {
  if (!_db) {
    try {
      const host = process.env.TIDB_HOST;
      const user = process.env.TIDB_USER;
      const password = process.env.TIDB_PASSWORD;
      const database = process.env.TIDB_APP_DATABASE || process.env.TIDB_DATABASE;
      const port = Number(process.env.TIDB_PORT || 4e3);
      if (host && user && password && database) {
        _pool = createPool({
          host,
          port,
          user,
          password,
          database,
          ssl: { rejectUnauthorized: true },
          waitForConnections: true,
          connectionLimit: 2,
          connectTimeout: 1e4
        });
        _db = drizzle(_pool);
      } else if (process.env.DATABASE_URL) {
        _pool = createPool(process.env.DATABASE_URL);
        _db = drizzle(_pool);
      }
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
      _pool = null;
    }
  }
  return _db;
}
async function upsertUser(user) {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = {
      openId: user.openId
    };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = /* @__PURE__ */ new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function createEnrollment(data) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(enrollments).values(data);
  const insertId = result[0]?.insertId;
  return { id: insertId };
}
async function listEnrollments() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  return db.select().from(enrollments).orderBy(desc(enrollments.createdAt));
}
async function getEnrollmentById(id) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.select().from(enrollments).where(eq(enrollments.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function updateEnrollmentStatus(id, status) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(enrollments).set({ status }).where(eq(enrollments.id, id));
}
async function listAutomationAssets() {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  return db.select().from(automationAssets).orderBy(desc(automationAssets.updatedAt)).limit(500);
}
async function createAutomationAsset(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(automationAssets).values(data);
  return { id: Number(result[0]?.insertId) };
}
async function updateAutomationAssetStatus(assetKey, status) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  await db.update(automationAssets).set({ status }).where(eq(automationAssets.assetKey, assetKey));
  return { assetKey, status };
}
async function listOntologySnapshot() {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const [concepts, relations, assetLinks] = await Promise.all([
    db.select().from(ontologyConcepts).orderBy(ontologyConcepts.iri).limit(1e3),
    db.select().from(ontologyRelations).orderBy(ontologyRelations.id).limit(5e3),
    db.select().from(automationAssetConceptLinks).orderBy(automationAssetConceptLinks.id).limit(5e3)
  ]);
  return { concepts, relations, assetLinks };
}
async function createOntologyConcept(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(ontologyConcepts).values(data);
  return { id: Number(result[0]?.insertId) };
}
async function createAssetConceptLink(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(automationAssetConceptLinks).values(data);
  return { id: Number(result[0]?.insertId) };
}
async function createOntologyRelation(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const [subject, object] = await Promise.all([
    db.select({ iri: ontologyConcepts.iri }).from(ontologyConcepts).where(eq(ontologyConcepts.iri, data.subjectIri)).limit(1),
    db.select({ iri: ontologyConcepts.iri }).from(ontologyConcepts).where(eq(ontologyConcepts.iri, data.objectIri)).limit(1)
  ]);
  if (!subject.length || !object.length) {
    throw new Error("Both subject and object concepts must exist before creating a relation");
  }
  const result = await db.insert(ontologyRelations).values(data);
  return { id: Number(result[0]?.insertId) };
}
async function listAutomationPolicies() {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  return db.select().from(automationPolicies).orderBy(asc(automationPolicies.priority), asc(automationPolicies.id)).limit(500);
}
async function createAutomationPolicy(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(automationPolicies).values(data);
  return { id: Number(result[0]?.insertId) };
}
async function evaluateAutomationPolicy(assetKey, playbookId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const assets = await db.select().from(automationAssets).where(eq(automationAssets.assetKey, assetKey)).limit(1);
  const asset = assets[0];
  if (!asset) {
    return { decision: "DENY", matchedPolicyKey: null, reason: "ASSET_NOT_FOUND", approvalRequired: false, executionAllowed: false, ontologyContext: [] };
  }
  const ontologyContext = await db.select({
    predicate: automationAssetConceptLinks.predicate,
    conceptIri: ontologyConcepts.iri,
    label: ontologyConcepts.label,
    conceptType: ontologyConcepts.conceptType
  }).from(automationAssetConceptLinks).innerJoin(ontologyConcepts, eq(automationAssetConceptLinks.conceptIri, ontologyConcepts.iri)).where(eq(automationAssetConceptLinks.assetKey, assetKey));
  if (asset.status !== "ACTIVE") {
    return { decision: "DENY", matchedPolicyKey: null, reason: "ASSET_NOT_ACTIVE", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }
  const expectedConceptType = asset.assetType === "NETWORK" ? "NETWORK_ZONE" : asset.assetType === "APPLICATION" ? "APPLICATION" : "HOST";
  const instanceConcept = ontologyContext.find((link) => link.predicate === "INSTANCE_OF");
  if (!instanceConcept) {
    return { decision: "DENY", matchedPolicyKey: null, reason: "ONTOLOGY_UNMAPPED", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }
  if (instanceConcept.conceptType !== expectedConceptType) {
    return { decision: "DENY", matchedPolicyKey: null, reason: "ONTOLOGY_TYPE_MISMATCH", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }
  const policies = await db.select().from(automationPolicies).where(eq(automationPolicies.enabled, true)).orderBy(asc(automationPolicies.priority), asc(automationPolicies.id)).limit(500);
  const match = policies.sort((a, b) => a.priority - b.priority || (a.decision === b.decision ? a.id - b.id : a.decision === "DENY" ? -1 : 1)).find(
    (policy) => (policy.assetType === "ANY" || policy.assetType === asset.assetType) && (policy.environment === "ANY" || policy.environment === asset.environment) && (policy.playbookId === "*" || policy.playbookId === playbookId)
  );
  if (!match) {
    return { decision: "DENY", matchedPolicyKey: null, reason: "NO_MATCHING_POLICY_DEFAULT_DENY", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }
  return {
    decision: match.decision,
    matchedPolicyKey: match.policyKey,
    reason: match.decision === "ALLOW" ? "MATCHED_ALLOW_RULE_PREVIEW_ONLY" : "MATCHED_DENY_RULE",
    approvalRequired: asset.environment === "PROD",
    executionAllowed: false,
    ontologyContext
  };
}
async function listAutomationJobs(requesterId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const query = db.select().from(automationJobs);
  if (requesterId !== void 0) return query.where(eq(automationJobs.requestedBy, requesterId)).orderBy(desc(automationJobs.createdAt)).limit(200);
  return query.orderBy(desc(automationJobs.createdAt)).limit(200);
}
async function getAutomationJobDetail(jobId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const [jobs, approvals, events] = await Promise.all([
    db.select().from(automationJobs).where(eq(automationJobs.jobId, jobId)).limit(1),
    db.select().from(automationJobApprovals).where(eq(automationJobApprovals.jobId, jobId)).limit(10),
    db.select().from(automationJobEvents).where(eq(automationJobEvents.jobId, jobId)).orderBy(asc(automationJobEvents.id)).limit(500)
  ]);
  if (!jobs.length) return null;
  return { job: jobs[0], approvals, events };
}
async function createAutomationJob(input) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const existing = await db.select().from(automationJobs).where(eq(automationJobs.idempotencyKey, input.idempotencyKey)).limit(1);
  if (existing.length) return { jobId: existing[0].jobId, status: existing[0].status, idempotent: true };
  const jobId = randomUUID();
  const status = input.policyDecision === "ALLOW" ? "AWAITING_APPROVAL" : "REJECTED";
  const approvalExpiresAt = status === "AWAITING_APPROVAL" ? new Date(Date.now() + 24 * 60 * 60 * 1e3) : null;
  const planJson = JSON.stringify({
    schemaVersion: 1,
    title: input.title,
    assetKey: input.assetKey,
    playbookId: input.playbookId,
    requestedBy: input.requestedBy,
    policyDecision: input.policyDecision,
    policyReason: input.policyReason,
    ontologyContext: input.ontologyContext,
    executionAllowed: false
  });
  const planHash = createHash("sha256").update(planJson).digest("hex");
  await db.transaction(async (tx) => {
    await tx.insert(automationJobs).values({
      jobId,
      title: input.title,
      assetKey: input.assetKey,
      playbookId: input.playbookId,
      requestedBy: input.requestedBy,
      status,
      policyDecision: input.policyDecision,
      policyReason: input.policyReason,
      planHash,
      planJson,
      idempotencyKey: input.idempotencyKey,
      approvalExpiresAt
    });
    await tx.insert(automationJobEvents).values({
      jobId,
      actorId: input.requestedBy,
      eventType: "REQUEST_CREATED",
      fromState: null,
      toState: status,
      detail: JSON.stringify({ policyDecision: input.policyDecision, policyReason: input.policyReason, planHash })
    });
  });
  return { jobId, status, idempotent: false };
}
async function decideAutomationJob(input) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  return db.transaction(async (tx) => {
    const rows = await tx.select().from(automationJobs).where(eq(automationJobs.jobId, input.jobId)).limit(1).for("update");
    const job = rows[0];
    if (!job) throw new Error("JOB_NOT_FOUND");
    if (job.status !== "AWAITING_APPROVAL") throw new Error("JOB_NOT_AWAITING_APPROVAL");
    if (job.requestedBy === input.approverId) throw new Error("SEPARATION_OF_DUTIES_VIOLATION");
    if (job.policyDecision !== "ALLOW") throw new Error("POLICY_DENIED");
    if (job.approvalExpiresAt && job.approvalExpiresAt.getTime() <= Date.now()) {
      await tx.update(automationJobs).set({ status: "EXPIRED" }).where(eq(automationJobs.jobId, input.jobId));
      await tx.insert(automationJobEvents).values({
        jobId: input.jobId,
        actorId: null,
        eventType: "APPROVAL_EXPIRED",
        fromState: "AWAITING_APPROVAL",
        toState: "EXPIRED",
        detail: "Approval window expired before a decision was recorded."
      });
      return { jobId: input.jobId, status: "EXPIRED" };
    }
    const nextState = input.decision === "APPROVE" ? "APPROVED" : "REJECTED";
    await tx.insert(automationJobApprovals).values({
      jobId: input.jobId,
      approverId: input.approverId,
      decision: input.decision,
      comment: input.comment ?? null
    });
    await tx.update(automationJobs).set({ status: nextState }).where(eq(automationJobs.jobId, input.jobId));
    await tx.insert(automationJobEvents).values({
      jobId: input.jobId,
      actorId: input.approverId,
      eventType: input.decision === "APPROVE" ? "APPROVAL_GRANTED" : "APPROVAL_REJECTED",
      fromState: "AWAITING_APPROVAL",
      toState: nextState,
      detail: JSON.stringify({ decision: input.decision, comment: input.comment ?? null, planHash: job.planHash })
    });
    return { jobId: input.jobId, status: nextState };
  });
}
async function ingestAutomationMetrics(rows) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!rows.length) return { inserted: 0 };
  await db.insert(automationMetrics).values(rows.slice(0, 500));
  return { inserted: Math.min(rows.length, 500) };
}
async function ingestAutomationLogs(rows) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!rows.length) return { inserted: 0 };
  await db.insert(automationLogs).values(rows.slice(0, 500));
  return { inserted: Math.min(rows.length, 500) };
}
async function listAutomationMetrics(assetKey, metricName) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationMetrics).orderBy(desc(automationMetrics.observedAt)).limit(500);
  return rows.filter((r) => (!assetKey || r.assetKey === assetKey) && (!metricName || r.metricName === metricName));
}
async function listAutomationLogs(assetKey, level) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationLogs).orderBy(desc(automationLogs.observedAt)).limit(500);
  return rows.filter((r) => (!assetKey || r.assetKey === assetKey) && (!level || r.level === level));
}
async function listAutomationAlerts(status) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationAlerts).orderBy(desc(automationAlerts.observedAt)).limit(500);
  return rows.filter((r) => !status || r.status === status);
}
async function listAutomationIncidents(status) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationIncidents).orderBy(desc(automationIncidents.updatedAt)).limit(200);
  return rows.filter((r) => !status || r.status === status);
}
async function createAutomationAlert(input) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const asset = await db.select({ assetKey: automationAssets.assetKey }).from(automationAssets).where(eq(automationAssets.assetKey, input.assetKey)).limit(1);
  if (!asset.length) throw new Error(`ASSET_NOT_FOUND:${input.assetKey}`);
  const existing = await db.select().from(automationAlerts).where(eq(automationAlerts.alertKey, input.alertKey)).limit(1);
  if (existing.length) return { id: existing[0].id, deduplicated: true };
  const result = await db.insert(automationAlerts).values(input);
  return { id: Number(result[0]?.insertId), deduplicated: false };
}
async function createAutomationIncident(input) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(automationIncidents).where(eq(automationIncidents.incidentKey, input.incidentKey)).limit(1);
  if (existing.length) return { id: existing[0].id, deduplicated: true };
  const result = await db.insert(automationIncidents).values(input);
  return { id: Number(result[0]?.insertId), deduplicated: false };
}
async function resolveOntologyQuestion(question, requesterId, isAdmin) {
  const normalize = (value) => value.normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}._:/-]+/gu, " ").trim();
  const q = normalize(question);
  const stop = /* @__PURE__ */ new Set(["\uBB34\uC5C7", "\uBB34\uC5C7\uC774", "\uC5B4\uB5A4", "\uC54C\uB824", "\uBCF4\uC5EC", "\uC124\uBA85", "\uAD00\uB828", "\uB300\uD574", "\uC5D0\uC11C", "\uC73C\uB85C", "\uC5D0\uAC8C", "\uADF8\uB9AC\uACE0", "\uC788\uB294", "\uC788\uB098\uC694", "\uC778\uAC00\uC694", "\uC5B4\uB5BB\uAC8C", "\uC65C", "\uD604\uC7AC", "\uC804\uCCB4", "\uAD6C\uC870"]);
  const terms = q.split(/\s+/).map((term) => term.replace(/(에서|으로|에게|까지|부터|은|는|이|가|을|를|의|에|와|과|도|만)$/u, "")).filter((term) => term.length > 1 && !stop.has(term));
  const [assets, snapshot, policies, jobs] = await Promise.all([
    listAutomationAssets(),
    listOntologySnapshot(),
    listAutomationPolicies(),
    listAutomationJobs(isAdmin ? void 0 : requesterId)
  ]);
  const includesTerm = (value) => {
    const haystack = normalize(value);
    return terms.some((term) => haystack.includes(term) || term.includes(haystack));
  };
  const predicateAliases = {
    dependsOn: ["\uC758\uC874", "\uC885\uC18D", "depends", "dependency"],
    provides: ["\uC81C\uACF5", "provides"],
    locatedIn: ["\uC704\uCE58", "\uC18C\uC18D", "located"],
    instanceOf: ["\uC720\uD615", "\uC778\uC2A4\uD134\uC2A4", "instance"],
    manages: ["\uAD00\uB9AC", "\uB2F4\uB2F9", "manage"],
    connectsTo: ["\uC5F0\uACB0", "connect"],
    DEPENDS_ON: ["\uC758\uC874", "\uC885\uC18D", "depends"],
    PROVIDES: ["\uC81C\uACF5", "provides"],
    LOCATED_IN: ["\uC704\uCE58", "\uC18C\uC18D", "located"],
    INSTANCE_OF: ["\uC720\uD615", "\uC778\uC2A4\uD134\uC2A4", "instance"],
    MANAGED_BY: ["\uAD00\uB9AC", "\uB2F4\uB2F9", "manage"]
  };
  const predicateMatch = (predicate) => {
    const aliases = predicateAliases[predicate] ?? [predicate.toLocaleLowerCase()];
    return terms.some((term) => aliases.some((alias) => normalize(alias).includes(term) || term.includes(normalize(alias))));
  };
  const typeAliases = { HOST: ["\uC11C\uBC84", "\uD638\uC2A4\uD2B8", "host"], APPLICATION: ["\uC560\uD50C\uB9AC\uCF00\uC774\uC158", "\uC571", "application"], SERVICE: ["\uC11C\uBE44\uC2A4", "service"], NETWORK_ZONE: ["\uB124\uD2B8\uC6CC\uD06C", "\uB9DD", "network"], POLICY: ["\uC815\uCC45", "policy"], PLAYBOOK: ["\uD50C\uB808\uC774\uBD81", "\uC790\uB3D9\uD654", "playbook"] };
  const matchedConcepts = snapshot.concepts.filter(
    (concept) => includesTerm(concept.label) || includesTerm(concept.iri) || includesTerm(concept.conceptType) || (typeAliases[concept.conceptType] ?? []).some(includesTerm)
  );
  const assetTypeAliases = { SERVER: ["\uC11C\uBC84", "\uD638\uC2A4\uD2B8", "server", "host"], VM: ["\uAC00\uC0C1\uBA38\uC2E0", "\uAC00\uC0C1 \uC11C\uBC84", "vm", "virtual machine"], NETWORK: ["\uB124\uD2B8\uC6CC\uD06C", "\uB9DD", "network"], APPLICATION: ["\uC560\uD50C\uB9AC\uCF00\uC774\uC158", "\uC571", "application"] };
  const matchedAssets = assets.filter((asset) => includesTerm(asset.displayName) || includesTerm(asset.assetKey) || includesTerm(asset.assetType) || includesTerm(asset.environment) || (assetTypeAliases[asset.assetType] ?? []).some(includesTerm));
  const seedIris = new Set(matchedConcepts.map((concept) => concept.iri));
  for (const link of snapshot.assetLinks) {
    if (matchedAssets.some((asset) => asset.assetKey === link.assetKey)) seedIris.add(link.conceptIri);
  }
  const neighborIris = new Set(snapshot.relations.flatMap((relation) => {
    if (seedIris.has(relation.subjectIri)) return [relation.objectIri];
    if (seedIris.has(relation.objectIri)) return [relation.subjectIri];
    return [];
  }));
  const selectedConcepts = seedIris.size ? snapshot.concepts.filter((concept) => seedIris.has(concept.iri) || neighborIris.has(concept.iri)).slice(0, 80) : snapshot.concepts.slice(0, 40);
  const selectedIris = new Set(selectedConcepts.map((concept) => concept.iri));
  const linkedAssetKeys = new Set(snapshot.assetLinks.filter((link) => selectedIris.has(link.conceptIri)).map((link) => link.assetKey));
  const selectedAssetKeys = new Set(matchedAssets.map((asset) => asset.assetKey));
  for (const key of linkedAssetKeys) selectedAssetKeys.add(key);
  if (!selectedAssetKeys.size && !matchedConcepts.length) {
    for (const asset of assets.slice(0, 30)) selectedAssetKeys.add(asset.assetKey);
  }
  const selectedAssets = assets.filter((asset) => selectedAssetKeys.has(asset.assetKey)).slice(0, 60);
  const assetKeys = new Set(selectedAssets.map((asset) => asset.assetKey));
  const matchedRelations = snapshot.relations.filter(
    (relation) => selectedIris.has(relation.subjectIri) && selectedIris.has(relation.objectIri)
  );
  const matchedAssetLinks = snapshot.assetLinks.filter(
    (link) => assetKeys.has(link.assetKey) && selectedIris.has(link.conceptIri)
  );
  const wantsPolicy = terms.some((term) => ["\uC815\uCC45", "policy", "\uC2B9\uC778", "\uADDC\uCE59", "\uD50C\uB808\uC774\uBD81"].includes(term));
  const wantsJobs = terms.some((term) => ["\uC791\uC5C5", "\uC2E4\uD589", "\uC2B9\uC778", "\uBCC0\uACBD", "\uBC30\uD3EC"].includes(term));
  const selectedPolicies = policies.filter(
    (policy) => includesTerm(policy.displayName) || includesTerm(policy.policyKey) || includesTerm(policy.playbookId) || includesTerm(policy.decision) || wantsPolicy && selectedAssets.some((asset) => policy.enabled && (policy.assetType === "ANY" || policy.assetType === asset.assetType) && (policy.environment === "ANY" || policy.environment === asset.environment))
  ).slice(0, 30);
  const selectedJobs = jobs.filter(
    (job) => includesTerm(job.title) || includesTerm(job.assetKey) || includesTerm(job.playbookId) || includesTerm(job.status) || wantsJobs && assetKeys.has(job.assetKey)
  ).slice(0, 30);
  const nodes = [
    ...selectedConcepts.map((item) => ({ id: `semantic:${item.iri}`, label: item.label, layer: "SEMANTIC", kind: item.conceptType, detail: item.description ?? item.iri, iri: item.iri })),
    ...selectedAssets.map((item) => ({ id: `kinetic:${item.assetKey}`, label: item.displayName, layer: "KINETIC", kind: item.assetType, detail: `${item.assetKey} \xB7 ${item.environment} \xB7 ${item.status}`, assetKey: item.assetKey })),
    ...selectedPolicies.map((item) => ({ id: `dynamic:policy:${item.policyKey}`, label: item.displayName, layer: "DYNAMIC", kind: "POLICY_ACTION", detail: `${item.decision} \xB7 ${item.playbookId} \xB7 priority ${item.priority}` })),
    ...selectedJobs.map((item) => ({ id: `dynamic:job:${item.jobId}`, label: item.title, layer: "DYNAMIC", kind: "JOB_ACTION", detail: `${item.status} \xB7 ${item.assetKey} \xB7 ${item.playbookId}` }))
  ];
  const labelByIri = new Map(snapshot.concepts.map((item) => [item.iri, item.label]));
  const triples = [
    ...matchedRelations.map((item) => ({
      subject: labelByIri.get(item.subjectIri) ?? item.subjectIri,
      predicate: item.predicate,
      object: labelByIri.get(item.objectIri) ?? item.objectIri,
      layer: "SEMANTIC",
      sourceId: item.subjectIri,
      targetId: item.objectIri
    })),
    ...matchedAssetLinks.map((item) => ({
      subject: assets.find((asset) => asset.assetKey === item.assetKey)?.displayName ?? item.assetKey,
      predicate: item.predicate,
      object: labelByIri.get(item.conceptIri) ?? item.conceptIri,
      layer: "KINETIC",
      sourceId: `kinetic:${item.assetKey}`,
      targetId: `semantic:${item.conceptIri}`
    })),
    ...selectedPolicies.flatMap((policy) => selectedAssets.filter((asset) => policy.enabled && (policy.assetType === "ANY" || policy.assetType === asset.assetType) && (policy.environment === "ANY" || policy.environment === asset.environment)).map((asset) => ({ subject: asset.displayName, predicate: "matchesPolicyScope", object: policy.displayName, layer: "DYNAMIC", sourceId: `kinetic:${asset.assetKey}`, targetId: `dynamic:policy:${policy.policyKey}` }))),
    ...selectedJobs.map((item) => ({
      subject: item.assetKey,
      predicate: "hasRequestedAction",
      object: item.title,
      layer: "DYNAMIC",
      sourceId: `kinetic:${item.assetKey}`,
      targetId: `dynamic:job:${item.jobId}`
    }))
  ];
  const relationTerms = terms.filter((term) => Object.values(predicateAliases).flat().some((alias) => normalize(alias).includes(term) || term.includes(normalize(alias))));
  const directTripleKeys = new Set(matchedRelations.map((relation) => `${relation.subjectIri}|${relation.predicate}|${relation.objectIri}`));
  const inferredRelationKeys = /* @__PURE__ */ new Set();
  const inferredRelations = [];
  const adjacency = /* @__PURE__ */ new Map();
  for (const relation of snapshot.relations) {
    const list = adjacency.get(relation.subjectIri) ?? [];
    list.push({ predicate: relation.predicate, objectIri: relation.objectIri });
    adjacency.set(relation.subjectIri, list);
  }
  const inferTransitive = /* @__PURE__ */ new Set(["subClassOf", "subPropertyOf", "dependsOn", "DEPENDS_ON", "locatedIn", "LOCATED_IN"]);
  for (const relation of matchedRelations) {
    if (!inferTransitive.has(relation.predicate)) continue;
    const queue = [{ iri: relation.objectIri, depth: 1 }];
    const visited = /* @__PURE__ */ new Set();
    while (queue.length && queue[0].depth < 3) {
      const current = queue.shift();
      if (visited.has(current.iri)) continue;
      visited.add(current.iri);
      for (const next of adjacency.get(current.iri) ?? []) {
        if (next.predicate !== relation.predicate) continue;
        const key = `${relation.subjectIri}|${relation.predicate}|${next.objectIri}`;
        if (!directTripleKeys.has(key) && !inferredRelationKeys.has(key)) {
          inferredRelationKeys.add(key);
          inferredRelations.push({ subjectIri: relation.subjectIri, predicate: relation.predicate, objectIri: next.objectIri, rule: `transitive(${relation.predicate})` });
        }
        queue.push({ iri: next.objectIri, depth: current.depth + 1 });
      }
    }
  }
  const inferredTriples = inferredRelations.map((item) => ({
    subject: snapshot.concepts.find((concept) => concept.iri === item.subjectIri)?.label ?? item.subjectIri,
    predicate: item.predicate,
    object: snapshot.concepts.find((concept) => concept.iri === item.objectIri)?.label ?? item.objectIri,
    layer: "SEMANTIC",
    sourceId: item.subjectIri,
    targetId: item.objectIri,
    inferred: true,
    rule: item.rule
  }));
  const subjectCandidates = selectedConcepts.filter((concept) => includesTerm(concept.label) || includesTerm(concept.conceptType)).slice(0, 5);
  const assetSubjectCandidates = selectedAssets.filter((asset) => includesTerm(asset.displayName) || includesTerm(asset.assetKey)).slice(0, 5);
  const predicateCandidate = matchedRelations[0]?.predicate ?? Object.entries(predicateAliases).find(([, aliases]) => aliases.some((alias) => q.includes(normalize(alias))))?.[0] ?? relationTerms[0] ?? "relatedTo";
  const objectCandidates = matchedRelations.length ? matchedRelations.slice(0, 5).map((relation) => labelByIri.get(relation.objectIri) ?? relation.objectIri) : selectedConcepts.filter((concept) => !subjectCandidates.some((subject) => subject.iri === concept.iri)).slice(0, 5).map((concept) => concept.label);
  const parsedSPO = {
    subject: assetSubjectCandidates[0]?.displayName ?? subjectCandidates[0]?.label ?? terms[0] ?? "Unknown",
    predicate: predicateCandidate,
    object: objectCandidates[0] ?? terms.find((term) => term !== (assetSubjectCandidates[0]?.displayName ?? subjectCandidates[0]?.label)) ?? "Unknown",
    candidates: {
      subjects: [...assetSubjectCandidates.map((asset) => asset.displayName), ...subjectCandidates.map((concept) => concept.label)].slice(0, 5),
      predicates: [.../* @__PURE__ */ new Set([predicateCandidate, ...Object.keys(predicateAliases).filter((key) => predicateMatch(key))])].slice(0, 5),
      objects: objectCandidates
    }
  };
  const questionIntent = /실행|변경|배포|재시작|승인|작업/.test(q) ? "ACTION_CONTEXT" : /의존|관계|연결|구성|구조/.test(q) ? "RELATIONSHIP_CONTEXT" : "ENTITY_CONTEXT";
  const competencyQuestions = questionIntent === "RELATIONSHIP_CONTEXT" ? [`\uC5B4\uB5A4 ${parsedSPO.subject}\uAC00 ${parsedSPO.object}\uC640 ${parsedSPO.predicate} \uAD00\uACC4\uC778\uAC00?`, `${parsedSPO.subject}\uC758 ${parsedSPO.predicate} \uACBD\uB85C\uB294 \uBB34\uC5C7\uC778\uAC00?`] : questionIntent === "ACTION_CONTEXT" ? [`${parsedSPO.subject}\uC5D0 \uB300\uD574 \uD5C8\uC6A9\uB41C Action\uACFC Policy\uB294 \uBB34\uC5C7\uC778\uAC00?`, `${parsedSPO.subject}\uC758 Action \uC2E4\uD589\uC5D0 \uD544\uC694\uD55C \uC2B9\uC778 \uC870\uAC74\uC740 \uBB34\uC5C7\uC778\uAC00?`] : [`${parsedSPO.subject}\uB294 \uC5B4\uB5A4 \uAC1C\uB150\uACFC \uC790\uC0B0\uC73C\uB85C \uAD6C\uC131\uB418\uB294\uAC00?`, `${parsedSPO.subject}\uC640 \uC5F0\uACB0\uB41C \uC6B4\uC601 \uAC1D\uCCB4\uB294 \uBB34\uC5C7\uC778\uAC00?`];
  return {
    question,
    questionIntent,
    parsedSPO,
    competencyQuestions,
    inferredTriples,
    inference: { enabled: true, rules: ["bounded-transitive:subClassOf", "bounded-transitive:subPropertyOf", "bounded-transitive:dependsOn", "bounded-transitive:locatedIn"], maxDepth: 3 },
    matchedTerms: terms,
    matchedConceptCount: matchedConcepts.length,
    nodes,
    triples: triples.slice(0, 100),
    layers: {
      semantic: { concepts: selectedConcepts.length, relations: matchedRelations.length, description: "\uC5C5\uBB34 \uC758\uBBF8\xB7\uD0C0\uC785\xB7\uADDC\uCE59\xB7\uAC1C\uB150 \uAD00\uACC4" },
      kinetic: { assets: selectedAssets.length, links: matchedAssetLinks.length, description: "\uC2E4\uC81C \uC778\uD504\uB77C \uC790\uC0B0\uACFC \uC6B4\uC601 \uC778\uC2A4\uD134\uC2A4" },
      dynamic: { policies: selectedPolicies.length, jobs: selectedJobs.length, description: "\uC815\uCC45 \uD310\uB2E8\xB7\uC2B9\uC778 \uC694\uCCAD\xB7\uC791\uC5C5 \uC0C1\uD0DC" }
    },
    explanation: matchedConcepts.length || matchedAssets.length || triples.length ? "\uC9C8\uC758\uC5D0\uC11C \uC2DD\uBCC4\uD55C \uAC1C\uB150\uACFC \uC790\uC0B0\uC744 \uC911\uC2EC\uC73C\uB85C S-P-O \uAD00\uACC4\uB97C \uAD6C\uC131\uD588\uC2B5\uB2C8\uB2E4. Dynamic \uACC4\uCE35\uC740 \uC815\uCC45 \uBC0F \uC791\uC5C5 \uC774\uB825\uC758 \uD604\uC7AC \uC0C1\uD0DC\uB97C \uBCF4\uC5EC\uC8FC\uBA70, \uD45C\uC2DC\uB41C \uC2B9\uC778 \uC0C1\uD0DC\uAC00 \uC2E4\uC81C \uC2E4\uD589\uC744 \uC758\uBBF8\uD558\uC9C0\uB294 \uC54A\uC2B5\uB2C8\uB2E4." : "\uC815\uD655\uD788 \uC77C\uCE58\uD558\uB294 \uAC1C\uB150\uC744 \uCC3E\uC9C0 \uBABB\uD574 \uB4F1\uB85D\uB41C \uAE30\uBCF8 \uC628\uD1A8\uB85C\uC9C0 \uB9E5\uB77D\uC744 \uD45C\uC2DC\uD569\uB2C8\uB2E4. \uC6A9\uC5B4 \uC0AC\uC804\uACFC \uB3D9\uC758\uC5B4\uB97C \uD655\uC7A5\uD558\uBA74 \uC790\uC5F0\uC5B4 \uD574\uC11D \uC815\uD655\uB3C4\uB97C \uB192\uC77C \uC218 \uC788\uC2B5\uB2C8\uB2E4."
  };
}

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
      );
    }
  }
  decodeState(state) {
    const redirectUri = atob(state);
    return redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || !isNonEmptyString(appId) || !isNonEmptyString(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers?.cookie);
    const sessionCookie = cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app2) {
  app2.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/executor.ts
import { createHmac } from "node:crypto";
async function dispatchApprovedJob(jobId, actorId) {
  const runnerUrl = process.env.ANSIBLE_RUNNER_URL?.replace(/\/$/, "");
  const sharedSecret = process.env.ANSIBLE_RUNNER_SHARED_SECRET;
  if (!runnerUrl || !sharedSecret) {
    return { configured: false, dispatched: false, reason: "RUNNER_NOT_CONFIGURED" };
  }
  const detail = await getAutomationJobDetail(jobId);
  const job = detail.job;
  if (!job) throw new Error("JOB_NOT_FOUND");
  if (job.status !== "APPROVED") throw new Error("JOB_NOT_APPROVED");
  if (job.policyDecision !== "ALLOW") throw new Error("POLICY_DENIED");
  const body = JSON.stringify({
    jobId: job.jobId,
    assetKey: job.assetKey,
    playbookId: job.playbookId,
    planHash: job.planHash,
    planJson: job.planJson,
    dispatchedBy: actorId
  });
  const signature = createHmac("sha256", sharedSecret).update(body).digest("hex");
  const response = await fetch(`${runnerUrl}/v1/jobs`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-weaid-signature": signature,
      "x-weaid-job-id": job.jobId
    },
    body,
    signal: AbortSignal.timeout(1e4)
  });
  if (!response.ok) throw new Error(`RUNNER_REJECTED_${response.status}`);
  const result = await response.json().catch(() => ({}));
  return { configured: true, dispatched: true, runnerJobId: result.jobId ?? null };
}

// server/routers.ts
import { z as z2 } from "zod";
import { TRPCError as TRPCError3 } from "@trpc/server";
var enrollmentInput = z2.object({
  name: z2.string().min(1, "Name is required").max(200),
  email: z2.string().email("Invalid email address").max(320),
  phone: z2.string().max(30).optional(),
  organization: z2.string().max(200).optional(),
  plan: z2.enum(["EARLY_BIRD", "STANDARD", "TEAM"]),
  role: z2.string().max(100).optional(),
  message: z2.string().max(2e3).optional(),
  lang: z2.string().max(5).optional()
});
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true
      };
    })
  }),
  automation: router({
    inventory: router({
      // Inventory is persisted and authenticated; it is not an execution allowlist.
      list: protectedProcedure.query(async () => {
        try {
          return await listAutomationAssets();
        } catch (error) {
          console.error("[Automation] Inventory query failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Inventory database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      setStatus: adminProcedure.input(z2.object({
        assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
        status: z2.enum(["DISCOVERED", "ACTIVE", "MAINTENANCE", "RETIRED"])
      })).mutation(async ({ input }) => {
        try {
          return await updateAutomationAssetStatus(input.assetKey, input.status);
        } catch (error) {
          console.error("[Automation] Asset status update failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Asset status could not be updated." });
        }
      }),
      register: adminProcedure.input(z2.object({
        assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
        displayName: z2.string().trim().min(1).max(160),
        assetType: z2.enum(["SERVER", "VM", "NETWORK", "APPLICATION"]),
        environment: z2.enum(["DEV", "STAGING", "PROD"]),
        networkZone: z2.string().trim().min(1).max(80),
        owner: z2.string().trim().min(1).max(120),
        metadata: z2.string().max(4e3).optional()
      })).mutation(async ({ input }) => {
        try {
          return await createAutomationAsset({ ...input, status: "DISCOVERED" });
        } catch (error) {
          console.error("[Automation] Asset registration failed:", error);
          throw new TRPCError3({ code: "CONFLICT", message: "Asset could not be registered. Check duplicate asset keys and database availability." });
        }
      })
    }),
    ontology: router({
      contextQuery: protectedProcedure.input(z2.object({ question: z2.string().trim().min(2).max(500) })).query(async ({ input, ctx }) => {
        try {
          return await resolveOntologyQuestion(input.question, ctx.user.id, ctx.user.role === "admin");
        } catch (error) {
          console.error("[Ontology] Natural-language context resolution failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "\uC628\uD1A8\uB85C\uC9C0 \uB9E5\uB77D \uC870\uD68C\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4. DB \uC5F0\uACB0\uACFC \uB9C8\uC774\uADF8\uB808\uC774\uC158\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694." });
        }
      }),
      snapshot: protectedProcedure.query(async () => {
        try {
          return await listOntologySnapshot();
        } catch (error) {
          console.error("[Ontology] Snapshot query failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Ontology database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      createConcept: adminProcedure.input(z2.object({
        iri: z2.string().url().max(255),
        label: z2.string().trim().min(1).max(160),
        conceptType: z2.enum(["SERVICE", "APPLICATION", "HOST", "NETWORK_ZONE", "POLICY", "PLAYBOOK"]),
        description: z2.string().max(4e3).optional()
      })).mutation(async ({ input }) => {
        try {
          return await createOntologyConcept(input);
        } catch (error) {
          console.error("[Ontology] Concept creation failed:", error);
          throw new TRPCError3({ code: "CONFLICT", message: "Concept could not be created. The IRI may already exist or the database may be unavailable." });
        }
      }),
      createRelation: adminProcedure.input(z2.object({
        subjectIri: z2.string().url().max(255),
        predicate: z2.string().trim().regex(/^[a-z][a-zA-Z0-9]{0,119}$/),
        objectIri: z2.string().url().max(255)
      })).mutation(async ({ input }) => {
        try {
          return await createOntologyRelation(input);
        } catch (error) {
          console.error("[Ontology] Relation creation failed:", error);
          throw new TRPCError3({ code: "BAD_REQUEST", message: "Relation could not be created. Confirm both concept IRIs exist and the database is available." });
        }
      }),
      linkAsset: adminProcedure.input(z2.object({
        assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
        conceptIri: z2.string().url().max(255),
        predicate: z2.enum(["INSTANCE_OF", "LOCATED_IN", "MANAGED_BY", "DEPENDS_ON", "PROVIDES"])
      })).mutation(async ({ input, ctx }) => {
        try {
          return await createAssetConceptLink({ ...input, createdBy: ctx.user.id });
        } catch (error) {
          console.error("[Ontology] Asset link creation failed:", error);
          throw new TRPCError3({ code: "CONFLICT", message: "Asset link could not be created. Confirm the asset and concept exist and that the link is not duplicated." });
        }
      })
    }),
    policy: router({
      list: protectedProcedure.query(async () => {
        try {
          return await listAutomationPolicies();
        } catch (error) {
          console.error("[Policy] Policy list failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Policy database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      create: adminProcedure.input(z2.object({
        policyKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,99}$/),
        displayName: z2.string().trim().min(1).max(160),
        assetType: z2.enum(["ANY", "SERVER", "VM", "NETWORK", "APPLICATION"]).default("ANY"),
        environment: z2.enum(["ANY", "DEV", "STAGING", "PROD"]).default("ANY"),
        playbookId: z2.string().trim().regex(/^(\*|[a-zA-Z0-9][a-zA-Z0-9._-]{0,118})$/),
        decision: z2.enum(["ALLOW", "DENY"]),
        priority: z2.number().int().min(0).max(1e5).default(100),
        enabled: z2.boolean().default(true),
        description: z2.string().max(4e3).optional()
      })).mutation(async ({ input }) => {
        try {
          return await createAutomationPolicy(input);
        } catch (error) {
          console.error("[Policy] Policy creation failed:", error);
          throw new TRPCError3({ code: "CONFLICT", message: "Policy could not be created. Check duplicate keys and database availability." });
        }
      }),
      evaluate: protectedProcedure.input(z2.object({
        assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
        playbookId: z2.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,118}$/)
      })).query(async ({ input }) => {
        try {
          return await evaluateAutomationPolicy(input.assetKey, input.playbookId);
        } catch (error) {
          console.error("[Policy] Evaluation failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Policy evaluation unavailable. Configure DATABASE_URL and apply migrations." });
        }
      })
    }),
    observability: router({
      metrics: protectedProcedure.input(z2.object({ assetKey: z2.string().optional(), metricName: z2.string().optional() })).query(async ({ input }) => listAutomationMetrics(input.assetKey, input.metricName)),
      logs: protectedProcedure.input(z2.object({ assetKey: z2.string().optional(), level: z2.enum(["DEBUG", "INFO", "WARN", "ERROR", "FATAL"]).optional() })).query(async ({ input }) => listAutomationLogs(input.assetKey, input.level)),
      alerts: protectedProcedure.input(z2.object({ status: z2.enum(["OPEN", "ACKNOWLEDGED", "RESOLVED"]).optional() })).query(async ({ input }) => listAutomationAlerts(input.status)),
      incidents: protectedProcedure.input(z2.object({ status: z2.enum(["OPEN", "ACKNOWLEDGED", "RESOLVED"]).optional() })).query(async ({ input }) => listAutomationIncidents(input.status)),
      ingestMetrics: adminProcedure.input(z2.object({ rows: z2.array(z2.object({ assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/), metricName: z2.string().trim().min(1).max(120), metricValue: z2.string().trim().max(64), unit: z2.string().max(32).optional(), source: z2.string().trim().min(1).max(80), observedAt: z2.coerce.date().optional() })).max(500) })).mutation(async ({ input }) => ingestAutomationMetrics(input.rows)),
      ingestLogs: adminProcedure.input(z2.object({ rows: z2.array(z2.object({ assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/), level: z2.enum(["DEBUG", "INFO", "WARN", "ERROR", "FATAL"]), message: z2.string().min(1).max(1e4), source: z2.string().trim().min(1).max(80), correlationId: z2.string().max(128).optional(), observedAt: z2.coerce.date().optional() })).max(500) })).mutation(async ({ input }) => ingestAutomationLogs(input.rows)),
      createAlert: adminProcedure.input(z2.object({ alertKey: z2.string().trim().min(1).max(120), assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/), severity: z2.enum(["INFO", "WARN", "CRITICAL"]), ruleName: z2.string().trim().min(1).max(160), status: z2.enum(["OPEN", "ACKNOWLEDGED", "RESOLVED"]).default("OPEN"), message: z2.string().min(1).max(1e4), observedAt: z2.coerce.date().optional() })).mutation(async ({ input }) => createAutomationAlert(input)),
      createIncident: adminProcedure.input(z2.object({ incidentKey: z2.string().trim().min(1).max(120), title: z2.string().trim().min(1).max(200), severity: z2.enum(["INFO", "WARN", "CRITICAL"]), status: z2.enum(["OPEN", "ACKNOWLEDGED", "RESOLVED"]).default("OPEN"), rootCause: z2.string().max(1e4).optional(), alertIds: z2.array(z2.number()).max(100) })).mutation(async ({ input }) => createAutomationIncident({ ...input, alertIds: JSON.stringify(input.alertIds) }))
    }),
    // Read-only operational summary. Missing DB/provider data is reported as unavailable;
    // no synthetic servers, jobs, success rates, or alerts are returned.
    dashboard: publicProcedure.query(async () => {
      try {
        const [assets, snapshot, policies, persistedJobs] = await Promise.all([
          listAutomationAssets(),
          listOntologySnapshot(),
          listAutomationPolicies(),
          listAutomationJobs()
        ]);
        const activeJobs = persistedJobs.filter((job) => job.status === "AWAITING_APPROVAL" || job.status === "APPROVED");
        return {
          mode: "CONNECTED",
          metrics: {
            servers: assets.filter((asset) => asset.assetType === "SERVER" || asset.assetType === "VM").length,
            successRate: null,
            runningPlaybooks: null,
            approvals: persistedJobs.filter((job) => job.status === "AWAITING_APPROVAL").length,
            criticalAlerts: null,
            auditRetentionDays: null
          },
          jobs: persistedJobs.slice(0, 8).map((job) => ({
            id: job.jobId,
            state: job.status,
            title: job.title,
            target: job.assetKey,
            progress: job.status === "APPROVED" ? 100 : job.status === "AWAITING_APPROVAL" ? 0 : null
          })),
          counts: {
            assets: assets.length,
            concepts: snapshot.concepts.length,
            relations: snapshot.relations.length,
            policies: policies.length,
            jobs: persistedJobs.length
          },
          modules: ["ops", "performance", "inventory", "change", "security", "backup"],
          topology: { core: "WEAID CORE", adapters: ["AI Agent", "Ontology", "Ansible"], activeJobs: activeJobs.length },
          notice: "Inventory \xB7 Ontology \xB7 Policy \xB7 Job Queue\uB294 \uC5F0\uACB0\uB41C \uC6B4\uC601 DB\uC5D0\uC11C \uC870\uD68C\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC2E4\uD589\uAE30\uB294 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4."
        };
      } catch (error) {
        console.error("[Automation] Dashboard query failed:", error);
        return {
          mode: "UNAVAILABLE",
          metrics: { servers: null, successRate: null, runningPlaybooks: null, approvals: null, criticalAlerts: null, auditRetentionDays: null },
          jobs: [],
          counts: { assets: null, concepts: null, relations: null, policies: null, jobs: null },
          modules: ["ops", "performance", "inventory", "change", "security", "backup"],
          topology: { core: "WEAID CORE", adapters: ["AI Agent", "Ontology", "Ansible"], activeJobs: null },
          notice: "\uC6B4\uC601 DB\uC5D0 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4. DATABASE_URL\uACFC migration \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694."
        };
      }
    }),
    // Generates a non-executing preview only. No shell command or remote host is invoked.
    dryRun: protectedProcedure.input(z2.object({
      title: z2.string().trim().min(1).max(200),
      target: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/, "Target must be an uppercase inventory asset key").max(80),
      playbook: z2.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/, "Playbook must be a repository identifier, not a path").max(120).default("site.yml")
    })).mutation(async ({ input, ctx }) => {
      let policy;
      try {
        policy = await evaluateAutomationPolicy(input.target, input.playbook);
      } catch (error) {
        console.error("[Automation] Dry-run policy evaluation failed:", error);
        throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Dry Run requires the Inventory and Policy database to be configured and migrated." });
      }
      return {
        id: `PREVIEW-${Date.now()}`,
        state: "PREVIEW_ONLY",
        requestedBy: ctx.user.id,
        title: input.title,
        target: input.target,
        playbook: input.playbook,
        policy,
        executionStarted: false,
        result: "NOT_EXECUTED",
        steps: [
          "Validate request schema",
          "Resolve asset from persisted inventory",
          `Evaluate policy: ${policy.decision} (${policy.reason})`,
          "Render non-executable plan metadata only",
          "Require separate approval and isolated executor configuration"
        ]
      };
    }),
    jobs: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listAutomationJobs(ctx.user.role === "admin" ? void 0 : ctx.user.id);
        } catch (error) {
          console.error("[Jobs] Job list failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Job database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      get: protectedProcedure.input(z2.object({ jobId: z2.string().uuid() })).query(async ({ input, ctx }) => {
        try {
          const detail = await getAutomationJobDetail(input.jobId);
          if (!detail) throw new TRPCError3({ code: "NOT_FOUND", message: "Job not found." });
          if (ctx.user.role !== "admin" && detail.job.requestedBy !== ctx.user.id) {
            throw new TRPCError3({ code: "FORBIDDEN", message: "You can only view your own job requests." });
          }
          return detail;
        } catch (error) {
          if (error instanceof TRPCError3) throw error;
          console.error("[Jobs] Job detail failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Job detail is unavailable." });
        }
      }),
      request: protectedProcedure.input(z2.object({
        title: z2.string().trim().min(1).max(200),
        assetKey: z2.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
        playbookId: z2.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,118}$/),
        idempotencyKey: z2.string().uuid()
      })).mutation(async ({ input, ctx }) => {
        try {
          const policy = await evaluateAutomationPolicy(input.assetKey, input.playbookId);
          if (policy.reason === "ASSET_NOT_FOUND") {
            throw new TRPCError3({ code: "NOT_FOUND", message: "Inventory asset not found." });
          }
          return await createAutomationJob({
            ...input,
            requestedBy: ctx.user.id,
            policyDecision: policy.decision,
            policyReason: policy.reason,
            ontologyContext: policy.ontologyContext
          });
        } catch (error) {
          if (error instanceof TRPCError3) throw error;
          console.error("[Jobs] Job request failed:", error);
          throw new TRPCError3({ code: "CONFLICT", message: "Job request could not be persisted. Check the idempotency key and database." });
        }
      }),
      decide: adminProcedure.input(z2.object({
        jobId: z2.string().uuid(),
        decision: z2.enum(["APPROVE", "REJECT"]),
        comment: z2.string().max(1e3).optional()
      })).mutation(async ({ input, ctx }) => {
        try {
          return await decideAutomationJob({ ...input, approverId: ctx.user.id });
        } catch (error) {
          const message = error instanceof Error ? error.message : "";
          if (message === "JOB_NOT_FOUND") throw new TRPCError3({ code: "NOT_FOUND", message: "Job not found." });
          if (message === "SEPARATION_OF_DUTIES_VIOLATION") throw new TRPCError3({ code: "FORBIDDEN", message: "The requester cannot approve their own job." });
          if (message === "JOB_NOT_AWAITING_APPROVAL" || message === "POLICY_DENIED") throw new TRPCError3({ code: "CONFLICT", message: "Job is not eligible for approval." });
          console.error("[Jobs] Approval decision failed:", error);
          throw new TRPCError3({ code: "SERVICE_UNAVAILABLE", message: "Approval decision could not be saved." });
        }
      }),
      executeApproved: adminProcedure.input(z2.object({ jobId: z2.string().uuid() })).mutation(async ({ input, ctx }) => {
        try {
          return await dispatchApprovedJob(input.jobId, ctx.user.id);
        } catch (error) {
          const message = error instanceof Error ? error.message : "";
          if (message === "JOB_NOT_FOUND") throw new TRPCError3({ code: "NOT_FOUND", message: "Job not found." });
          if (message === "JOB_NOT_APPROVED" || message === "POLICY_DENIED") throw new TRPCError3({ code: "CONFLICT", message: "Only an approved ALLOW job can be dispatched." });
          console.error("[Jobs] Runner dispatch failed:", error);
          throw new TRPCError3({ code: "BAD_GATEWAY", message: "The isolated Runner rejected or did not receive the job." });
        }
      })
    }),
    // Compatibility endpoint: admin approval still never starts an executor.
    approve: adminProcedure.input(z2.object({ jobId: z2.string().uuid() })).mutation(async ({ input, ctx }) => {
      try {
        return await decideAutomationJob({ ...input, approverId: ctx.user.id, decision: "APPROVE" });
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (message === "SEPARATION_OF_DUTIES_VIOLATION") throw new TRPCError3({ code: "FORBIDDEN", message: "The requester cannot approve their own job." });
        if (message === "JOB_NOT_FOUND") throw new TRPCError3({ code: "NOT_FOUND", message: "Job not found." });
        throw new TRPCError3({ code: "CONFLICT", message: "Job is not eligible for approval." });
      }
    })
  }),
  enrollment: router({
    /**
     * Public: Submit a new enrollment (no login required).
     */
    submit: publicProcedure.input(enrollmentInput).mutation(async ({ input }) => {
      const { id } = await createEnrollment({
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        organization: input.organization ?? null,
        plan: input.plan,
        role: input.role ?? null,
        message: input.message ?? null,
        lang: input.lang ?? "ko"
      });
      const planLabels = {
        EARLY_BIRD: "Early Bird (\u20A9490,000)",
        STANDARD: "Standard (\u20A9690,000)",
        TEAM: "Team (3\uC778 \u20A91,470,000)"
      };
      try {
        await notifyOwner({
          title: `\u{1F393} \uC0C8 \uC218\uAC15 \uC2E0\uCCAD #${id} \u2014 ${input.name}`,
          content: [
            `\uC774\uB984: ${input.name}`,
            `\uC774\uBA54\uC77C: ${input.email}`,
            input.phone ? `\uC804\uD654: ${input.phone}` : null,
            input.organization ? `\uC18C\uC18D: ${input.organization}` : null,
            `\uD50C\uB79C: ${planLabels[input.plan] ?? input.plan}`,
            input.role ? `\uC5ED\uD560: ${input.role}` : null,
            input.message ? `\uBA54\uC2DC\uC9C0: ${input.message}` : null,
            `\uC5B8\uC5B4: ${input.lang ?? "ko"}`,
            `\uC2E0\uCCAD \uC2DC\uAC01: ${(/* @__PURE__ */ new Date()).toISOString()}`
          ].filter(Boolean).join("\n")
        });
      } catch (err) {
        console.warn("[Enrollment] Owner notification failed:", err);
      }
      return { success: true, enrollmentId: id };
    }),
    /**
     * Admin: List all enrollments.
     */
    list: adminProcedure.query(async () => {
      const rows = await listEnrollments();
      return rows;
    }),
    /**
     * Admin: Get a single enrollment by ID.
     */
    get: adminProcedure.input(z2.object({ id: z2.number() })).query(async ({ input }) => {
      const row = await getEnrollmentById(input.id);
      if (!row) {
        throw new Error("Enrollment not found");
      }
      return row;
    }),
    /**
     * Admin: Update enrollment status.
     */
    updateStatus: adminProcedure.input(
      z2.object({
        id: z2.number(),
        status: z2.enum(["pending", "confirmed", "cancelled"])
      })
    ).mutation(async ({ input }) => {
      await updateEnrollmentStatus(input.id, input.status);
      return { success: true };
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/vercelApi.ts
var app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
registerOAuthRoutes(app);
app.post("/api/runner/v1/jobs", (req, res) => {
  const secret = process.env.ANSIBLE_RUNNER_SHARED_SECRET;
  const body = JSON.stringify(req.body ?? {});
  const supplied = String(req.header("x-weaid-signature") || "");
  if (!secret || !supplied) return res.status(503).json({ error: "SANDBOX_RUNNER_NOT_CONFIGURED" });
  const expected = createHmac2("sha256", secret).update(body).digest("hex");
  const valid = supplied.length === expected.length && timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
  if (!valid) return res.status(401).json({ error: "INVALID_RUNNER_SIGNATURE" });
  const jobId = String(req.body?.jobId || "");
  const assetKey = String(req.body?.assetKey || "");
  if (!jobId || !assetKey.startsWith("LAB-SANDBOX-")) {
    return res.status(403).json({ error: "SANDBOX_TARGET_REQUIRED" });
  }
  return res.status(202).json({
    accepted: true,
    mode: "sandbox",
    jobId: `sandbox-${jobId}`,
    execution: "not_started",
    reason: "LAB sandbox runner never executes Ansible or shell commands"
  });
});
app.get("/api/openjarvis/health", async (_req, res) => {
  const baseUrl = (process.env.OPENJARVIS_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : void 0;
  try {
    const [chat, stt, tts] = await Promise.all(["/health", "/v1/speech/health", "/v1/speech/tts/health"].map(async (path) => {
      try {
        const response = await fetch(baseUrl + path, { headers, signal: AbortSignal.timeout(4e3) });
        return response.ok ? await response.json() : {};
      } catch {
        return {};
      }
    }));
    const configured = Boolean(process.env.OPENJARVIS_URL);
    const available = Boolean(chat.status === "ok" || chat.status === "healthy" || chat.ok === true || chat.available === true);
    res.status(available ? 200 : 503).json({ configured, available, speechToText: stt.available === true, textToSpeech: tts.available === true, ttsBackend: typeof tts.backend === "string" ? tts.backend : void 0, upstream: baseUrl });
  } catch {
    res.status(503).json({ configured: Boolean(process.env.OPENJARVIS_URL), available: false, speechToText: false, textToSpeech: false, upstream: baseUrl });
  }
});
app.post("/api/openjarvis/speech/transcribe", async (req, res) => {
  const baseUrl = (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
  const audioBase64 = typeof req.body?.audioBase64 === "string" ? req.body.audioBase64 : "";
  const mimeType = typeof req.body?.mimeType === "string" ? req.body.mimeType.split(";")[0] : "audio/webm";
  const extension = { "audio/webm": "webm", "audio/mp4": "m4a", "audio/m4a": "m4a", "audio/wav": "wav", "audio/ogg": "ogg", "audio/mpeg": "mp3" }[mimeType];
  if (!baseUrl) return res.status(503).json({ error: "OPENJARVIS_NOT_CONFIGURED" });
  if (!extension || !audioBase64 || audioBase64.length > 28e6) return res.status(400).json({ error: "INVALID_AUDIO_PAYLOAD" });
  try {
    const audio = Buffer.from(audioBase64, "base64");
    if (!audio.length || audio.length > 20 * 1024 * 1024) return res.status(413).json({ error: "AUDIO_TOO_LARGE" });
    const form = new FormData();
    form.append("file", new Blob([audio], { type: mimeType }), `voice.${extension}`);
    form.append("language", "ko");
    const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : void 0;
    const upstream = await fetch(`${baseUrl}/v1/speech/transcribe`, { method: "POST", body: form, headers, signal: AbortSignal.timeout(6e4) });
    const body = await upstream.text();
    res.status(upstream.status).type("application/json").send(body);
  } catch (error) {
    res.status(502).json({ error: error instanceof Error ? error.message : "OPENJARVIS_STT_FAILED" });
  }
});
app.post("/api/openjarvis/speech/synthesize", async (req, res) => {
  const baseUrl = (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
  const text2 = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!baseUrl) return res.status(503).json({ error: "OPENJARVIS_NOT_CONFIGURED" });
  if (!text2 || text2.length > 5e3) return res.status(400).json({ error: "INVALID_SPEECH_TEXT" });
  try {
    const headers = { "content-type": "application/json" };
    if (process.env.OPENJARVIS_API_KEY) headers.authorization = `Bearer ${process.env.OPENJARVIS_API_KEY}`;
    const upstream = await fetch(`${baseUrl}/v1/speech/synthesize`, { method: "POST", headers, body: JSON.stringify({ text: text2 }), signal: AbortSignal.timeout(6e4) });
    if (!upstream.ok) return res.status(upstream.status).json({ error: await upstream.text() });
    res.type(upstream.headers.get("content-type") || "audio/wav").send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    res.status(502).json({ error: error instanceof Error ? error.message : "OPENJARVIS_TTS_FAILED" });
  }
});
app.post("/api/openjarvis/chat", async (req, res) => {
  const baseUrl = (process.env.OPENJARVIS_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ error: "messages is required" });
  const ctx = await createContext({ req, res });
  const tools = ctx.user ? [
    { type: "function", function: { name: "weaid_query_ontology", description: "Query persisted WeAid ontology.", parameters: { type: "object", properties: { question: { type: "string" } }, required: ["question"] } } },
    { type: "function", function: { name: "weaid_list_assets", description: "List persisted WeAid inventory assets.", parameters: { type: "object", properties: {} } } },
    { type: "function", function: { name: "weaid_check_policy", description: "Evaluate policy without executing Ansible.", parameters: { type: "object", properties: { assetKey: { type: "string" }, playbookId: { type: "string" } }, required: ["assetKey", "playbookId"] } } }
  ] : [];
  const callUpstream = async (body) => {
    const headers = { "content-type": "application/json" };
    if (process.env.OPENJARVIS_API_KEY) headers.authorization = `Bearer ${process.env.OPENJARVIS_API_KEY}`;
    const upstream = await fetch(baseUrl + "/v1/chat/completions", { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(6e4) });
    const text2 = await upstream.text();
    let parsed;
    try {
      parsed = JSON.parse(text2);
    } catch {
      parsed = { content: text2 };
    }
    if (!upstream.ok) throw new Error(typeof parsed?.error === "string" ? parsed.error : `OpenJarvis returned ${upstream.status}`);
    return parsed;
  };
  try {
    let workingMessages = messages;
    let result = await callUpstream({ model: req.body?.model || process.env.OPENJARVIS_MODEL || "auto", messages: workingMessages, temperature: 0.2, max_tokens: 1200, stream: false, tools });
    for (let turn = 0; turn < 4; turn++) {
      const toolCalls = result?.choices?.[0]?.message?.tool_calls;
      if (!Array.isArray(toolCalls) || !toolCalls.length) break;
      workingMessages = [...workingMessages, result.choices[0].message];
      for (const call of toolCalls) {
        let toolResult;
        try {
          const args = JSON.parse(call.function?.arguments || "{}");
          if (call.function?.name === "weaid_query_ontology") toolResult = await resolveOntologyQuestion(String(args.question || ""), ctx.user?.id ?? 0, ctx.user?.role === "admin");
          else if (call.function?.name === "weaid_list_assets") toolResult = await listAutomationAssets();
          else if (call.function?.name === "weaid_check_policy") toolResult = await evaluateAutomationPolicy(String(args.assetKey || ""), String(args.playbookId || ""));
          else toolResult = { error: "Unknown WeAid tool" };
        } catch (error) {
          toolResult = { error: error instanceof Error ? error.message : "Tool execution failed" };
        }
        workingMessages = [...workingMessages, { role: "tool", tool_call_id: call.id, name: call.function?.name, content: JSON.stringify(toolResult) }];
      }
      result = await callUpstream({ model: req.body?.model || process.env.OPENJARVIS_MODEL || "auto", messages: workingMessages, temperature: 0.2, max_tokens: 1200, stream: false, tools });
    }
    res.status(200).json(result);
  } catch (error) {
    res.status(502).json({ error: "OpenJarvis upstream unavailable", detail: error instanceof Error ? error.message : "unknown error" });
  }
});
app.use("/api/trpc", createExpressMiddleware({ router: appRouter, createContext }));
var vercelApi_default = app;
export {
  vercelApi_default as default
};

