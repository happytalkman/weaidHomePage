import { eq, desc, asc } from "drizzle-orm";
import { createHash, randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2/promise";
import { InsertUser, users, enrollments, InsertEnrollment, Enrollment, automationAssets, InsertAutomationAsset, ontologyConcepts, InsertOntologyConcept, ontologyRelations, InsertOntologyRelation, automationPolicies, InsertAutomationPolicy, automationJobs, automationJobApprovals, automationJobEvents, automationAssetConceptLinks, automationMetrics, automationLogs, automationAlerts, automationIncidents, InsertAutomationMetric, InsertAutomationLog, InsertAutomationAlert, InsertAutomationIncident } from "../drizzle/schema";
import { ENV } from './_core/env';

// mysql2's pool type differs slightly between the direct and promise drivers;
// Drizzle accepts both, so keep the lazy handle intentionally broad here.
let _db: any = null;
let _pool: ReturnType<typeof createPool> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db) {
    try {
      // TiDB's Vercel integration exposes discrete connection variables. Use
      // them explicitly so mysql2 receives TLS as an object instead of trying
      // to interpret Postgres-style URL options.
      const host = process.env.TIDB_HOST;
      const user = process.env.TIDB_USER;
      const password = process.env.TIDB_PASSWORD;
      const database = process.env.TIDB_APP_DATABASE || process.env.TIDB_DATABASE;
      const port = Number(process.env.TIDB_PORT || 4000);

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
          connectTimeout: 10_000,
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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ─── Enrollment Queries ─────────────────────────────────────────

/**
 * Insert a new enrollment record and return the created row.
 */
export async function createEnrollment(data: InsertEnrollment): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(enrollments).values(data);
  const insertId = (result as any)[0]?.insertId;
  return { id: insertId };
}

/**
 * Get all enrollments ordered by newest first.
 */
export async function listEnrollments(): Promise<Enrollment[]> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return db.select().from(enrollments).orderBy(desc(enrollments.createdAt));
}

/**
 * Get a single enrollment by ID.
 */
export async function getEnrollmentById(id: number): Promise<Enrollment | undefined> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.select().from(enrollments).where(eq(enrollments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Update enrollment status.
 */
export async function updateEnrollmentStatus(
  id: number,
  status: "pending" | "confirmed" | "cancelled"
): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(enrollments).set({ status }).where(eq(enrollments.id, id));
}


// ─── WeAid Inventory & Ontology ─────────────────────────────────

export async function listAutomationAssets() {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  return db.select().from(automationAssets).orderBy(desc(automationAssets.updatedAt)).limit(500);
}

export async function createAutomationAsset(data: InsertAutomationAsset) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(automationAssets).values(data);
  return { id: Number((result as any)[0]?.insertId) };
}

export async function updateAutomationAssetStatus(assetKey: string, status: "DISCOVERED" | "ACTIVE" | "MAINTENANCE" | "RETIRED") {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  await db.update(automationAssets).set({ status }).where(eq(automationAssets.assetKey, assetKey));
  return { assetKey, status };
}

export async function listOntologySnapshot() {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const [concepts, relations, assetLinks] = await Promise.all([
    db.select().from(ontologyConcepts).orderBy(ontologyConcepts.iri).limit(1000),
    db.select().from(ontologyRelations).orderBy(ontologyRelations.id).limit(5000),
    db.select().from(automationAssetConceptLinks).orderBy(automationAssetConceptLinks.id).limit(5000),
  ]);
  return { concepts, relations, assetLinks };
}

export async function createOntologyConcept(data: InsertOntologyConcept) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(ontologyConcepts).values(data);
  return { id: Number((result as any)[0]?.insertId) };
}

export async function createAssetConceptLink(data: { assetKey: string; conceptIri: string; predicate: "INSTANCE_OF" | "LOCATED_IN" | "MANAGED_BY" | "DEPENDS_ON" | "PROVIDES"; createdBy: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(automationAssetConceptLinks).values(data);
  return { id: Number((result as any)[0]?.insertId) };
}

export async function createOntologyRelation(data: InsertOntologyRelation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const [subject, object] = await Promise.all([
    db.select({ iri: ontologyConcepts.iri }).from(ontologyConcepts).where(eq(ontologyConcepts.iri, data.subjectIri)).limit(1),
    db.select({ iri: ontologyConcepts.iri }).from(ontologyConcepts).where(eq(ontologyConcepts.iri, data.objectIri)).limit(1),
  ]);
  if (!subject.length || !object.length) {
    throw new Error("Both subject and object concepts must exist before creating a relation");
  }
  const result = await db.insert(ontologyRelations).values(data);
  return { id: Number((result as any)[0]?.insertId) };
}


// ─── Deny-by-default Policy Evaluation ───────────────────────────

export async function listAutomationPolicies() {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  return db.select().from(automationPolicies).orderBy(asc(automationPolicies.priority), asc(automationPolicies.id)).limit(500);
}

export async function createAutomationPolicy(data: InsertAutomationPolicy) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const result = await db.insert(automationPolicies).values(data);
  return { id: Number((result as any)[0]?.insertId) };
}

export async function evaluateAutomationPolicy(assetKey: string, playbookId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");

  const assets = await db.select().from(automationAssets).where(eq(automationAssets.assetKey, assetKey)).limit(1);
  const asset = assets[0];
  if (!asset) {
    return { decision: "DENY" as const, matchedPolicyKey: null, reason: "ASSET_NOT_FOUND", approvalRequired: false, executionAllowed: false, ontologyContext: [] };
  }
  const ontologyContext = await db.select({
    predicate: automationAssetConceptLinks.predicate,
    conceptIri: ontologyConcepts.iri,
    label: ontologyConcepts.label,
    conceptType: ontologyConcepts.conceptType,
  }).from(automationAssetConceptLinks)
    .innerJoin(ontologyConcepts, eq(automationAssetConceptLinks.conceptIri, ontologyConcepts.iri))
    .where(eq(automationAssetConceptLinks.assetKey, assetKey));

  if (asset.status !== "ACTIVE") {
    return { decision: "DENY" as const, matchedPolicyKey: null, reason: "ASSET_NOT_ACTIVE", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }

  const expectedConceptType = asset.assetType === "NETWORK" ? "NETWORK_ZONE" : asset.assetType === "APPLICATION" ? "APPLICATION" : "HOST";
  const instanceConcept = ontologyContext.find(link => link.predicate === "INSTANCE_OF");
  if (!instanceConcept) {
    return { decision: "DENY" as const, matchedPolicyKey: null, reason: "ONTOLOGY_UNMAPPED", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }
  if (instanceConcept.conceptType !== expectedConceptType) {
    return { decision: "DENY" as const, matchedPolicyKey: null, reason: "ONTOLOGY_TYPE_MISMATCH", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }

  const policies = await db.select().from(automationPolicies)
    .where(eq(automationPolicies.enabled, true))
    .orderBy(asc(automationPolicies.priority), asc(automationPolicies.id))
    .limit(500);
  const match = policies.sort((a, b) => a.priority - b.priority || (a.decision === b.decision ? a.id - b.id : a.decision === "DENY" ? -1 : 1)).find(policy =>
    (policy.assetType === "ANY" || policy.assetType === asset.assetType) &&
    (policy.environment === "ANY" || policy.environment === asset.environment) &&
    (policy.playbookId === "*" || policy.playbookId === playbookId)
  );

  if (!match) {
    return { decision: "DENY" as const, matchedPolicyKey: null, reason: "NO_MATCHING_POLICY_DEFAULT_DENY", approvalRequired: asset.environment === "PROD", executionAllowed: false, ontologyContext };
  }

  return {
    decision: match.decision,
    matchedPolicyKey: match.policyKey,
    reason: match.decision === "ALLOW" ? "MATCHED_ALLOW_RULE_PREVIEW_ONLY" : "MATCHED_DENY_RULE",
    approvalRequired: asset.environment === "PROD",
    executionAllowed: false as const,
    ontologyContext,
  };
}


// ─── Durable Job Queue & Human Approval ──────────────────────────

export async function listAutomationJobs(requesterId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const query = db.select().from(automationJobs);
  if (requesterId !== undefined) return query.where(eq(automationJobs.requestedBy, requesterId)).orderBy(desc(automationJobs.createdAt)).limit(200);
  return query.orderBy(desc(automationJobs.createdAt)).limit(200);
}

export async function getAutomationJobDetail(jobId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");
  const [jobs, approvals, events] = await Promise.all([
    db.select().from(automationJobs).where(eq(automationJobs.jobId, jobId)).limit(1),
    db.select().from(automationJobApprovals).where(eq(automationJobApprovals.jobId, jobId)).limit(10),
    db.select().from(automationJobEvents).where(eq(automationJobEvents.jobId, jobId)).orderBy(asc(automationJobEvents.id)).limit(500),
  ]);
  if (!jobs.length) return null;
  return { job: jobs[0], approvals, events };
}

export async function createAutomationJob(input: {
  title: string;
  assetKey: string;
  playbookId: string;
  requestedBy: number;
  policyDecision: "ALLOW" | "DENY";
  policyReason: string;
  ontologyContext: unknown[];
  idempotencyKey: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available: configure DATABASE_URL and apply migrations");

  const existing = await db.select().from(automationJobs).where(eq(automationJobs.idempotencyKey, input.idempotencyKey)).limit(1);
  if (existing.length) return { jobId: existing[0].jobId, status: existing[0].status, idempotent: true };

  const jobId = randomUUID();
  const status = input.policyDecision === "ALLOW" ? "AWAITING_APPROVAL" as const : "REJECTED" as const;
  const approvalExpiresAt = status === "AWAITING_APPROVAL" ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null;
  const planJson = JSON.stringify({
    schemaVersion: 1,
    title: input.title,
    assetKey: input.assetKey,
    playbookId: input.playbookId,
    requestedBy: input.requestedBy,
    policyDecision: input.policyDecision,
    policyReason: input.policyReason,
    ontologyContext: input.ontologyContext,
    executionAllowed: false,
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
      approvalExpiresAt,
    });
    await tx.insert(automationJobEvents).values({
      jobId,
      actorId: input.requestedBy,
      eventType: "REQUEST_CREATED",
      fromState: null,
      toState: status,
      detail: JSON.stringify({ policyDecision: input.policyDecision, policyReason: input.policyReason, planHash }),
    });
  });
  return { jobId, status, idempotent: false };
}

export async function decideAutomationJob(input: {
  jobId: string;
  approverId: number;
  decision: "APPROVE" | "REJECT";
  comment?: string;
}) {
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
        detail: "Approval window expired before a decision was recorded.",
      });
      return { jobId: input.jobId, status: "EXPIRED" as const };
    }

    const nextState = input.decision === "APPROVE" ? "APPROVED" as const : "REJECTED" as const;
    await tx.insert(automationJobApprovals).values({
      jobId: input.jobId,
      approverId: input.approverId,
      decision: input.decision,
      comment: input.comment ?? null,
    });
    await tx.update(automationJobs).set({ status: nextState }).where(eq(automationJobs.jobId, input.jobId));
    await tx.insert(automationJobEvents).values({
      jobId: input.jobId,
      actorId: input.approverId,
      eventType: input.decision === "APPROVE" ? "APPROVAL_GRANTED" : "APPROVAL_REJECTED",
      fromState: "AWAITING_APPROVAL",
      toState: nextState,
      detail: JSON.stringify({ decision: input.decision, comment: input.comment ?? null, planHash: job.planHash }),
    });
    return { jobId: input.jobId, status: nextState };
  });
}


// ─── Observability: metric/log/alert/incident pipeline ─────────────
export async function ingestAutomationMetrics(rows: InsertAutomationMetric[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!rows.length) return { inserted: 0 };
  await db.insert(automationMetrics).values(rows.slice(0, 500));
  return { inserted: Math.min(rows.length, 500) };
}

export async function ingestAutomationLogs(rows: InsertAutomationLog[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!rows.length) return { inserted: 0 };
  await db.insert(automationLogs).values(rows.slice(0, 500));
  return { inserted: Math.min(rows.length, 500) };
}

export async function listAutomationMetrics(assetKey?: string, metricName?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationMetrics).orderBy(desc(automationMetrics.observedAt)).limit(500);
  return rows.filter(r => (!assetKey || r.assetKey === assetKey) && (!metricName || r.metricName === metricName));
}

export async function listAutomationLogs(assetKey?: string, level?: InsertAutomationLog["level"]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationLogs).orderBy(desc(automationLogs.observedAt)).limit(500);
  return rows.filter(r => (!assetKey || r.assetKey === assetKey) && (!level || r.level === level));
}

export async function listAutomationAlerts(status?: InsertAutomationAlert["status"]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationAlerts).orderBy(desc(automationAlerts.observedAt)).limit(500);
  return rows.filter(r => !status || r.status === status);
}

export async function listAutomationIncidents(status?: InsertAutomationIncident["status"]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(automationIncidents).orderBy(desc(automationIncidents.updatedAt)).limit(200);
  return rows.filter(r => !status || r.status === status);
}

export async function createAutomationAlert(input: InsertAutomationAlert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const asset = await db.select({ assetKey: automationAssets.assetKey }).from(automationAssets).where(eq(automationAssets.assetKey, input.assetKey)).limit(1);
  if (!asset.length) throw new Error(`ASSET_NOT_FOUND:${input.assetKey}`);
  const existing = await db.select().from(automationAlerts).where(eq(automationAlerts.alertKey, input.alertKey)).limit(1);
  if (existing.length) return { id: existing[0].id, deduplicated: true };
  const result = await db.insert(automationAlerts).values(input);
  return { id: Number((result as any)[0]?.insertId), deduplicated: false };
}

export async function correlateAlertToIncident(alertOrKey: AutomationAlert | string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const alert = typeof alertOrKey === "string"
    ? (await db.select().from(automationAlerts).where(eq(automationAlerts.alertKey, alertOrKey)).limit(1))[0]
    : alertOrKey;
  if (!alert) throw new Error("ALERT_NOT_FOUND");
  const windowStart = new Date(alert.observedAt.getTime() - 10 * 60 * 1000);
  const existing = await db.select().from(automationIncidents)
    .where(eq(automationIncidents.status, "OPEN"))
    .orderBy(desc(automationIncidents.updatedAt)).limit(100);
  const candidate = existing.find(incident => {
    const ids = String(incident.alertIds || "").split(",").map(v => v.trim()).filter(Boolean);
    const incidentTime = incident.updatedAt.getTime();
    return incidentTime >= windowStart.getTime() &&
      (ids.includes(String(alert.id)) || incident.title.toLocaleLowerCase().includes(alert.assetKey.toLocaleLowerCase()));
  });
  if (candidate) {
    const ids = Array.from(new Set([
      ...String(candidate.alertIds || "").split(",").map(v => v.trim()).filter(Boolean),
      String(alert.id),
    ]));
    await db.update(automationIncidents).set({
      alertIds: ids.join(","),
      severity: candidate.severity === "CRITICAL" || alert.severity === "CRITICAL" ? "CRITICAL" : candidate.severity === "WARN" || alert.severity === "WARN" ? "WARN" : "INFO",
      updatedAt: new Date(),
    }).where(eq(automationIncidents.id, candidate.id));
    return { incidentId: candidate.id, created: false, correlated: true };
  }
  const incidentKey = `INC-${alert.assetKey}-${alert.ruleName}-${alert.observedAt.getTime()}`;
  const result = await db.insert(automationIncidents).values({
    incidentKey,
    title: `[${alert.severity}] ${alert.assetKey} · ${alert.ruleName}`,
    severity: alert.severity,
    status: "OPEN",
    rootCause: null,
    alertIds: String(alert.id),
  });
  return { incidentId: Number((result as any)[0]?.insertId), created: true, correlated: false };
}

export async function createAutomationIncident(input: InsertAutomationIncident) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(automationIncidents).where(eq(automationIncidents.incidentKey, input.incidentKey)).limit(1);
  if (existing.length) return { id: existing[0].id, deduplicated: true };
  const result = await db.insert(automationIncidents).values(input);
  return { id: Number((result as any)[0]?.insertId), deduplicated: false };
}

// ─── Three-layer ontology context resolver ───────────────────────
export async function resolveOntologyQuestion(question: string, requesterId: number, isAdmin: boolean) {
  const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}._:/-]+/gu, " ").trim();
  const q = normalize(question);
  const stop = new Set(["무엇", "무엇이", "어떤", "알려", "보여", "설명", "관련", "대해", "에서", "으로", "에게", "그리고", "있는", "있나요", "인가요", "어떻게", "왜", "현재", "전체", "구조"]);
  const terms = q.split(/\s+/).map((term) => term.replace(/(에서|으로|에게|까지|부터|은|는|이|가|을|를|의|에|와|과|도|만)$/u, "")).filter((term) => term.length > 1 && !stop.has(term));
  const [assets, snapshot, policies, jobs] = await Promise.all([
    listAutomationAssets(),
    listOntologySnapshot(),
    listAutomationPolicies(),
    listAutomationJobs(isAdmin ? undefined : requesterId),
  ]);
  const includesTerm = (value: string) => {
    const haystack = normalize(value);
    return terms.some((term) => haystack.includes(term) || term.includes(haystack));
  };
  const predicateAliases: Record<string, string[]> = {
    dependsOn: ["의존", "종속", "depends", "dependency"],
    provides: ["제공", "provides"],
    locatedIn: ["위치", "소속", "located"],
    instanceOf: ["유형", "인스턴스", "instance"],
    manages: ["관리", "담당", "manage"],
    connectsTo: ["연결", "connect"],
    DEPENDS_ON: ["의존", "종속", "depends"],
    PROVIDES: ["제공", "provides"],
    LOCATED_IN: ["위치", "소속", "located"],
    INSTANCE_OF: ["유형", "인스턴스", "instance"],
    MANAGED_BY: ["관리", "담당", "manage"],
  };
  const predicateMatch = (predicate: string) => {
    const aliases = predicateAliases[predicate] ?? [predicate.toLocaleLowerCase()];
    return terms.some((term) => aliases.some((alias) => normalize(alias).includes(term) || term.includes(normalize(alias))));
  };
  const typeAliases: Record<string, string[]> = { HOST: ["서버", "호스트", "host"], APPLICATION: ["애플리케이션", "앱", "application"], SERVICE: ["서비스", "service"], NETWORK_ZONE: ["네트워크", "망", "network"], POLICY: ["정책", "policy"], PLAYBOOK: ["플레이북", "자동화", "playbook"] };
  const matchedConcepts = snapshot.concepts.filter((concept) =>
    includesTerm(concept.label) || includesTerm(concept.iri) || includesTerm(concept.conceptType) || (typeAliases[concept.conceptType] ?? []).some(includesTerm)
  );
  const assetTypeAliases: Record<string, string[]> = { SERVER: ["서버", "호스트", "server", "host"], VM: ["가상머신", "가상 서버", "vm", "virtual machine"], NETWORK: ["네트워크", "망", "network"], APPLICATION: ["애플리케이션", "앱", "application"] };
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
  const selectedConcepts = seedIris.size
    ? snapshot.concepts.filter((concept) => seedIris.has(concept.iri) || neighborIris.has(concept.iri)).slice(0, 80)
    : snapshot.concepts.slice(0, 40);
  const selectedIris = new Set(selectedConcepts.map((concept) => concept.iri));
  const linkedAssetKeys = new Set(snapshot.assetLinks.filter((link) => selectedIris.has(link.conceptIri)).map((link) => link.assetKey));
  const selectedAssetKeys = new Set(matchedAssets.map((asset) => asset.assetKey));
  for (const key of linkedAssetKeys) selectedAssetKeys.add(key);
  if (!selectedAssetKeys.size && !matchedConcepts.length) {
    for (const asset of assets.slice(0, 30)) selectedAssetKeys.add(asset.assetKey);
  }
  const selectedAssets = assets.filter((asset) => selectedAssetKeys.has(asset.assetKey)).slice(0, 60);
  const assetKeys = new Set(selectedAssets.map((asset) => asset.assetKey));
  const matchedRelations = snapshot.relations.filter((relation) =>
    selectedIris.has(relation.subjectIri) && selectedIris.has(relation.objectIri)
  );
  const matchedAssetLinks = snapshot.assetLinks.filter((link) =>
    assetKeys.has(link.assetKey) && selectedIris.has(link.conceptIri)
  );
  const wantsPolicy = terms.some((term) => ["정책", "policy", "승인", "규칙", "플레이북"].includes(term));
  const wantsJobs = terms.some((term) => ["작업", "실행", "승인", "변경", "배포"].includes(term));
  const selectedPolicies = policies.filter((policy) =>
    includesTerm(policy.displayName) || includesTerm(policy.policyKey) || includesTerm(policy.playbookId) || includesTerm(policy.decision) || (wantsPolicy && selectedAssets.some((asset) => policy.enabled && (policy.assetType === "ANY" || policy.assetType === asset.assetType) && (policy.environment === "ANY" || policy.environment === asset.environment)))
  ).slice(0, 30);
  const selectedJobs = jobs.filter((job) =>
    includesTerm(job.title) || includesTerm(job.assetKey) || includesTerm(job.playbookId) || includesTerm(job.status) || (wantsJobs && assetKeys.has(job.assetKey))
  ).slice(0, 30);

  const nodes = [
    ...selectedConcepts.map((item) => ({ id: `semantic:${item.iri}`, label: item.label, layer: "SEMANTIC" as const, kind: item.conceptType, detail: item.description ?? item.iri, iri: item.iri })),
    ...selectedAssets.map((item) => ({ id: `kinetic:${item.assetKey}`, label: item.displayName, layer: "KINETIC" as const, kind: item.assetType, detail: `${item.assetKey} · ${item.environment} · ${item.status}`, assetKey: item.assetKey })),
    ...selectedPolicies.map((item) => ({ id: `dynamic:policy:${item.policyKey}`, label: item.displayName, layer: "DYNAMIC" as const, kind: "POLICY_ACTION", detail: `${item.decision} · ${item.playbookId} · priority ${item.priority}` })),
    ...selectedJobs.map((item) => ({ id: `dynamic:job:${item.jobId}`, label: item.title, layer: "DYNAMIC" as const, kind: "JOB_ACTION", detail: `${item.status} · ${item.assetKey} · ${item.playbookId}` })),
  ];
  const labelByIri = new Map(snapshot.concepts.map((item) => [item.iri, item.label]));
  const triples = [
    ...matchedRelations.map((item) => ({
      subject: labelByIri.get(item.subjectIri) ?? item.subjectIri,
      predicate: item.predicate,
      object: labelByIri.get(item.objectIri) ?? item.objectIri,
      layer: "SEMANTIC" as const,
      sourceId: item.subjectIri,
      targetId: item.objectIri,
    })),
    ...matchedAssetLinks.map((item) => ({
      subject: assets.find((asset) => asset.assetKey === item.assetKey)?.displayName ?? item.assetKey,
      predicate: item.predicate,
      object: labelByIri.get(item.conceptIri) ?? item.conceptIri,
      layer: "KINETIC" as const,
      sourceId: `kinetic:${item.assetKey}`,
      targetId: `semantic:${item.conceptIri}`,
    })),
    ...selectedPolicies.flatMap((policy) => selectedAssets.filter((asset) => policy.enabled && (policy.assetType === "ANY" || policy.assetType === asset.assetType) && (policy.environment === "ANY" || policy.environment === asset.environment)).map((asset) => ({ subject: asset.displayName, predicate: "matchesPolicyScope", object: policy.displayName, layer: "DYNAMIC" as const, sourceId: `kinetic:${asset.assetKey}`, targetId: `dynamic:policy:${policy.policyKey}` }))),
    ...selectedJobs.map((item) => ({
      subject: item.assetKey,
      predicate: "hasRequestedAction",
      object: item.title,
      layer: "DYNAMIC" as const,
      sourceId: `kinetic:${item.assetKey}`,
      targetId: `dynamic:job:${item.jobId}`,
    })),
  ];
  const relationTerms = terms.filter((term) => Object.values(predicateAliases).flat().some((alias) => normalize(alias).includes(term) || term.includes(normalize(alias))));
  const directTripleKeys = new Set(matchedRelations.map((relation) => `${relation.subjectIri}|${relation.predicate}|${relation.objectIri}`));
  const inferredRelationKeys = new Set<string>();
  const inferredRelations: Array<{subjectIri:string; predicate:string; objectIri:string; rule:string}> = [];
  const adjacency = new Map<string, Array<{predicate:string; objectIri:string}>>();
  for (const relation of snapshot.relations) {
    const list = adjacency.get(relation.subjectIri) ?? [];
    list.push({predicate: relation.predicate, objectIri: relation.objectIri});
    adjacency.set(relation.subjectIri, list);
  }
  const inferTransitive = new Set(["subClassOf", "subPropertyOf", "dependsOn", "DEPENDS_ON", "locatedIn", "LOCATED_IN"]);
  for (const relation of matchedRelations) {
    if (!inferTransitive.has(relation.predicate)) continue;
    const queue = [{iri: relation.objectIri, depth: 1}];
    const visited = new Set<string>();
    while (queue.length && queue[0].depth < 3) {
      const current = queue.shift()!;
      if (visited.has(current.iri)) continue;
      visited.add(current.iri);
      for (const next of adjacency.get(current.iri) ?? []) {
        if (next.predicate !== relation.predicate) continue;
        const key = `${relation.subjectIri}|${relation.predicate}|${next.objectIri}`;
        if (!directTripleKeys.has(key) && !inferredRelationKeys.has(key)) {
          inferredRelationKeys.add(key);
          inferredRelations.push({subjectIri: relation.subjectIri, predicate: relation.predicate, objectIri: next.objectIri, rule: `transitive(${relation.predicate})`});
        }
        queue.push({iri: next.objectIri, depth: current.depth + 1});
      }
    }
  }
  const inferredTriples = inferredRelations.map((item) => ({
    subject: snapshot.concepts.find((concept) => concept.iri === item.subjectIri)?.label ?? item.subjectIri,
    predicate: item.predicate,
    object: snapshot.concepts.find((concept) => concept.iri === item.objectIri)?.label ?? item.objectIri,
    layer: "SEMANTIC" as const,
    sourceId: item.subjectIri,
    targetId: item.objectIri,
    inferred: true,
    rule: item.rule,
  }));

  const subjectCandidates = selectedConcepts.filter((concept) => includesTerm(concept.label) || includesTerm(concept.conceptType)).slice(0, 5);
  const assetSubjectCandidates = selectedAssets.filter((asset) => includesTerm(asset.displayName) || includesTerm(asset.assetKey)).slice(0, 5);
  const predicateCandidate = matchedRelations[0]?.predicate ?? Object.entries(predicateAliases).find(([, aliases]) => aliases.some((alias) => q.includes(normalize(alias))))?.[0] ?? relationTerms[0] ?? "relatedTo";
  const objectCandidates = matchedRelations.length
    ? matchedRelations.slice(0, 5).map((relation) => labelByIri.get(relation.objectIri) ?? relation.objectIri)
    : selectedConcepts.filter((concept) => !subjectCandidates.some((subject) => subject.iri === concept.iri)).slice(0, 5).map((concept) => concept.label);
  const parsedSPO = {
    subject: assetSubjectCandidates[0]?.displayName ?? subjectCandidates[0]?.label ?? terms[0] ?? "Unknown",
    predicate: predicateCandidate,
    object: objectCandidates[0] ?? terms.find((term) => term !== (assetSubjectCandidates[0]?.displayName ?? subjectCandidates[0]?.label)) ?? "Unknown",
    candidates: {
      subjects: [...assetSubjectCandidates.map((asset) => asset.displayName), ...subjectCandidates.map((concept) => concept.label)].slice(0, 5),
      predicates: [...new Set([predicateCandidate, ...Object.keys(predicateAliases).filter((key) => predicateMatch(key))])].slice(0, 5),
      objects: objectCandidates,
    },
  };

  const questionIntent = /실행|변경|배포|재시작|승인|작업/.test(q) ? "ACTION_CONTEXT" : /의존|관계|연결|구성|구조/.test(q) ? "RELATIONSHIP_CONTEXT" : "ENTITY_CONTEXT";
  const competencyQuestions = questionIntent === "RELATIONSHIP_CONTEXT"
    ? [`어떤 ${parsedSPO.subject}가 ${parsedSPO.object}와 ${parsedSPO.predicate} 관계인가?`, `${parsedSPO.subject}의 ${parsedSPO.predicate} 경로는 무엇인가?`]
    : questionIntent === "ACTION_CONTEXT"
      ? [`${parsedSPO.subject}에 대해 허용된 Action과 Policy는 무엇인가?`, `${parsedSPO.subject}의 Action 실행에 필요한 승인 조건은 무엇인가?`]
      : [`${parsedSPO.subject}는 어떤 개념과 자산으로 구성되는가?`, `${parsedSPO.subject}와 연결된 운영 객체는 무엇인가?`];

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
      semantic: { concepts: selectedConcepts.length, relations: matchedRelations.length, description: "업무 의미·타입·규칙·개념 관계" },
      kinetic: { assets: selectedAssets.length, links: matchedAssetLinks.length, description: "실제 인프라 자산과 운영 인스턴스" },
      dynamic: { policies: selectedPolicies.length, jobs: selectedJobs.length, description: "정책 판단·승인 요청·작업 상태" },
    },
    explanation: matchedConcepts.length || matchedAssets.length || triples.length
      ? "질의에서 식별한 개념과 자산을 중심으로 S-P-O 관계를 구성했습니다. Dynamic 계층은 정책 및 작업 이력의 현재 상태를 보여주며, 표시된 승인 상태가 실제 실행을 의미하지는 않습니다."
      : "정확히 일치하는 개념을 찾지 못해 등록된 기본 온톨로지 맥락을 표시합니다. 용어 사전과 동의어를 확장하면 자연어 해석 정확도를 높일 수 있습니다.",
  };
}
