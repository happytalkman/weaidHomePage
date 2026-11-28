import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { createEnrollment, listEnrollments, getEnrollmentById, updateEnrollmentStatus, listAutomationAssets, createAutomationAsset, listOntologySnapshot, createOntologyConcept, createOntologyRelation, updateAutomationAssetStatus, listAutomationPolicies, createAutomationPolicy, evaluateAutomationPolicy, listAutomationJobs, getAutomationJobDetail, createAutomationJob, decideAutomationJob, createAssetConceptLink, resolveOntologyQuestion, ingestAutomationMetrics, ingestAutomationLogs, listAutomationMetrics, listAutomationLogs, listAutomationAlerts, listAutomationIncidents, createAutomationAlert, createAutomationIncident } from "./db";
import { dispatchApprovedJob } from "./executor";
import { z } from "zod";
import { TRPCError } from "@trpc/server";


const enrollmentInput = z.object({
  name: z.string().min(1, "Name is required").max(200),
  email: z.string().email("Invalid email address").max(320),
  phone: z.string().max(30).optional(),
  organization: z.string().max(200).optional(),
  plan: z.enum(["EARLY_BIRD", "STANDARD", "TEAM"]),
  role: z.string().max(100).optional(),
  message: z.string().max(2000).optional(),
  lang: z.string().max(5).optional(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),


  automation: router({
    inventory: router({
      // Inventory is persisted and authenticated; it is not an execution allowlist.
      list: protectedProcedure.query(async () => {
        try {
          return await listAutomationAssets();
        } catch (error) {
          console.error("[Automation] Inventory query failed:", error);
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Inventory database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      setStatus: adminProcedure
        .input(z.object({
          assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
          status: z.enum(["DISCOVERED", "ACTIVE", "MAINTENANCE", "RETIRED"]),
        }))
        .mutation(async ({ input }) => {
          try {
            return await updateAutomationAssetStatus(input.assetKey, input.status);
          } catch (error) {
            console.error("[Automation] Asset status update failed:", error);
            throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Asset status could not be updated." });
          }
        }),
      register: adminProcedure
        .input(z.object({
          assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
          displayName: z.string().trim().min(1).max(160),
          assetType: z.enum(["SERVER", "VM", "NETWORK", "APPLICATION"]),
          environment: z.enum(["DEV", "STAGING", "PROD"]),
          networkZone: z.string().trim().min(1).max(80),
          owner: z.string().trim().min(1).max(120),
          metadata: z.string().max(4000).optional(),
        }))
        .mutation(async ({ input }) => {
          try {
            return await createAutomationAsset({ ...input, status: "DISCOVERED" });
          } catch (error) {
            console.error("[Automation] Asset registration failed:", error);
            throw new TRPCError({ code: "CONFLICT", message: "Asset could not be registered. Check duplicate asset keys and database availability." });
          }
        }),
    }),
    ontology: router({
      contextQuery: protectedProcedure
        .input(z.object({ question: z.string().trim().min(2).max(500) }))
        .query(async ({ input, ctx }) => {
          try {
            return await resolveOntologyQuestion(input.question, ctx.user.id, ctx.user.role === "admin");
          } catch (error) {
            console.error("[Ontology] Natural-language context resolution failed:", error);
            throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "온톨로지 맥락 조회에 실패했습니다. DB 연결과 마이그레이션을 확인해 주세요." });
          }
        }),
      snapshot: protectedProcedure.query(async () => {
        try {
          return await listOntologySnapshot();
        } catch (error) {
          console.error("[Ontology] Snapshot query failed:", error);
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Ontology database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      createConcept: adminProcedure
        .input(z.object({
          iri: z.string().url().max(255),
          label: z.string().trim().min(1).max(160),
          conceptType: z.enum(["SERVICE", "APPLICATION", "HOST", "NETWORK_ZONE", "POLICY", "PLAYBOOK"]),
          description: z.string().max(4000).optional(),
        }))
        .mutation(async ({ input }) => {
          try {
            return await createOntologyConcept(input);
          } catch (error) {
            console.error("[Ontology] Concept creation failed:", error);
            throw new TRPCError({ code: "CONFLICT", message: "Concept could not be created. The IRI may already exist or the database may be unavailable." });
          }
        }),
      createRelation: adminProcedure
        .input(z.object({
          subjectIri: z.string().url().max(255),
          predicate: z.string().trim().regex(/^[a-z][a-zA-Z0-9]{0,119}$/),
          objectIri: z.string().url().max(255),
        }))
        .mutation(async ({ input }) => {
          try {
            return await createOntologyRelation(input);
          } catch (error) {
            console.error("[Ontology] Relation creation failed:", error);
            throw new TRPCError({ code: "BAD_REQUEST", message: "Relation could not be created. Confirm both concept IRIs exist and the database is available." });
          }
        }),
      linkAsset: adminProcedure
        .input(z.object({
          assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
          conceptIri: z.string().url().max(255),
          predicate: z.enum(["INSTANCE_OF", "LOCATED_IN", "MANAGED_BY", "DEPENDS_ON", "PROVIDES"]),
        }))
        .mutation(async ({ input, ctx }) => {
          try {
            return await createAssetConceptLink({ ...input, createdBy: ctx.user.id });
          } catch (error) {
            console.error("[Ontology] Asset link creation failed:", error);
            throw new TRPCError({ code: "CONFLICT", message: "Asset link could not be created. Confirm the asset and concept exist and that the link is not duplicated." });
          }
        }),
    }),

    policy: router({
      list: protectedProcedure.query(async () => {
        try {
          return await listAutomationPolicies();
        } catch (error) {
          console.error("[Policy] Policy list failed:", error);
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Policy database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      create: adminProcedure
        .input(z.object({
          policyKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,99}$/),
          displayName: z.string().trim().min(1).max(160),
          assetType: z.enum(["ANY", "SERVER", "VM", "NETWORK", "APPLICATION"]).default("ANY"),
          environment: z.enum(["ANY", "DEV", "STAGING", "PROD"]).default("ANY"),
          playbookId: z.string().trim().regex(/^(\*|[a-zA-Z0-9][a-zA-Z0-9._-]{0,118})$/),
          decision: z.enum(["ALLOW", "DENY"]),
          priority: z.number().int().min(0).max(100000).default(100),
          enabled: z.boolean().default(true),
          description: z.string().max(4000).optional(),
        }))
        .mutation(async ({ input }) => {
          try {
            return await createAutomationPolicy(input);
          } catch (error) {
            console.error("[Policy] Policy creation failed:", error);
            throw new TRPCError({ code: "CONFLICT", message: "Policy could not be created. Check duplicate keys and database availability." });
          }
        }),
      evaluate: protectedProcedure
        .input(z.object({
          assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
          playbookId: z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,118}$/),
        }))
        .query(async ({ input }) => {
          try {
            return await evaluateAutomationPolicy(input.assetKey, input.playbookId);
          } catch (error) {
            console.error("[Policy] Evaluation failed:", error);
            throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Policy evaluation unavailable. Configure DATABASE_URL and apply migrations." });
          }
        }),
    }),
    observability: router({
      metrics: protectedProcedure.input(z.object({ assetKey: z.string().optional(), metricName: z.string().optional() })).query(async ({ input }) => listAutomationMetrics(input.assetKey, input.metricName)),
      logs: protectedProcedure.input(z.object({ assetKey: z.string().optional(), level: z.enum(["DEBUG","INFO","WARN","ERROR","FATAL"]).optional() })).query(async ({ input }) => listAutomationLogs(input.assetKey, input.level)),
      alerts: protectedProcedure.input(z.object({ status: z.enum(["OPEN","ACKNOWLEDGED","RESOLVED"]).optional() })).query(async ({ input }) => listAutomationAlerts(input.status)),
      incidents: protectedProcedure.input(z.object({ status: z.enum(["OPEN","ACKNOWLEDGED","RESOLVED"]).optional() })).query(async ({ input }) => listAutomationIncidents(input.status)),
      ingestMetrics: adminProcedure.input(z.object({ rows: z.array(z.object({ assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/), metricName: z.string().trim().min(1).max(120), metricValue: z.string().trim().max(64), unit: z.string().max(32).optional(), source: z.string().trim().min(1).max(80), observedAt: z.coerce.date().optional() })).max(500) })).mutation(async ({ input }) => ingestAutomationMetrics(input.rows)),
      ingestLogs: adminProcedure.input(z.object({ rows: z.array(z.object({ assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/), level: z.enum(["DEBUG","INFO","WARN","ERROR","FATAL"]), message: z.string().min(1).max(10000), source: z.string().trim().min(1).max(80), correlationId: z.string().max(128).optional(), observedAt: z.coerce.date().optional() })).max(500) })).mutation(async ({ input }) => ingestAutomationLogs(input.rows)),
      createAlert: adminProcedure.input(z.object({ alertKey: z.string().trim().min(1).max(120), assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/), severity: z.enum(["INFO","WARN","CRITICAL"]), ruleName: z.string().trim().min(1).max(160), status: z.enum(["OPEN","ACKNOWLEDGED","RESOLVED"]).default("OPEN"), message: z.string().min(1).max(10000), observedAt: z.coerce.date().optional() })).mutation(async ({ input }) => createAutomationAlert(input)),
      createIncident: adminProcedure.input(z.object({ incidentKey: z.string().trim().min(1).max(120), title: z.string().trim().min(1).max(200), severity: z.enum(["INFO","WARN","CRITICAL"]), status: z.enum(["OPEN","ACKNOWLEDGED","RESOLVED"]).default("OPEN"), rootCause: z.string().max(10000).optional(), alertIds: z.array(z.number()).max(100) })).mutation(async ({ input }) => createAutomationIncident({ ...input, alertIds: JSON.stringify(input.alertIds) })),
    }),
    // Read-only operational summary. Missing DB/provider data is reported as unavailable;
    // no synthetic servers, jobs, success rates, or alerts are returned.
    dashboard: publicProcedure.query(async () => {
      try {
        const [assets, snapshot, policies, persistedJobs] = await Promise.all([
          listAutomationAssets(),
          listOntologySnapshot(),
          listAutomationPolicies(),
          listAutomationJobs(),
        ]);
        const activeJobs = persistedJobs.filter(job => job.status === "AWAITING_APPROVAL" || job.status === "APPROVED");
        return {
          mode: "CONNECTED" as const,
          metrics: {
            servers: assets.filter(asset => asset.assetType === "SERVER" || asset.assetType === "VM").length,
            successRate: null,
            runningPlaybooks: null,
            approvals: persistedJobs.filter(job => job.status === "AWAITING_APPROVAL").length,
            criticalAlerts: null,
            auditRetentionDays: null,
          },
          jobs: persistedJobs.slice(0, 8).map(job => ({
            id: job.jobId,
            state: job.status,
            title: job.title,
            target: job.assetKey,
            progress: job.status === "APPROVED" ? 100 : job.status === "AWAITING_APPROVAL" ? 0 : null,
          })),
          counts: {
            assets: assets.length,
            concepts: snapshot.concepts.length,
            relations: snapshot.relations.length,
            policies: policies.length,
            jobs: persistedJobs.length,
          },
          modules: ["ops", "performance", "inventory", "change", "security", "backup"],
          topology: { core: "WEAID CORE", adapters: ["AI Agent", "Ontology", "Ansible"], activeJobs: activeJobs.length },
          notice: "Inventory · Ontology · Policy · Job Queue는 연결된 운영 DB에서 조회되었습니다. 실행기는 연결되지 않았습니다.",
        };
      } catch (error) {
        console.error("[Automation] Dashboard query failed:", error);
        return {
          mode: "UNAVAILABLE" as const,
          metrics: { servers: null, successRate: null, runningPlaybooks: null, approvals: null, criticalAlerts: null, auditRetentionDays: null },
          jobs: [],
          counts: { assets: null, concepts: null, relations: null, policies: null, jobs: null },
          modules: ["ops", "performance", "inventory", "change", "security", "backup"],
          topology: { core: "WEAID CORE", adapters: ["AI Agent", "Ontology", "Ansible"], activeJobs: null },
          notice: "운영 DB에 연결되지 않았습니다. DATABASE_URL과 migration 상태를 확인하세요.",
        };
      }
    }),
    // Generates a non-executing preview only. No shell command or remote host is invoked.
    dryRun: protectedProcedure
      .input(z.object({
        title: z.string().trim().min(1).max(200),
        target: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/, "Target must be an uppercase inventory asset key").max(80),
        playbook: z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/, "Playbook must be a repository identifier, not a path").max(120).default("site.yml"),
      }))
      .mutation(async ({ input, ctx }) => {
        let policy;
        try {
          policy = await evaluateAutomationPolicy(input.target, input.playbook);
        } catch (error) {
          console.error("[Automation] Dry-run policy evaluation failed:", error);
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Dry Run requires the Inventory and Policy database to be configured and migrated." });
        }
        return {
          id: `PREVIEW-${Date.now()}`,
          state: "PREVIEW_ONLY" as const,
          requestedBy: ctx.user.id,
          title: input.title,
          target: input.target,
          playbook: input.playbook,
          policy,
          executionStarted: false,
          result: "NOT_EXECUTED" as const,
          steps: [
            "Validate request schema",
            "Resolve asset from persisted inventory",
            `Evaluate policy: ${policy.decision} (${policy.reason})`,
            "Render non-executable plan metadata only",
            "Require separate approval and isolated executor configuration",
          ],
        };
      }),
    jobs: router({
      list: protectedProcedure.query(async ({ ctx }) => {
        try {
          return await listAutomationJobs(ctx.user.role === "admin" ? undefined : ctx.user.id);
        } catch (error) {
          console.error("[Jobs] Job list failed:", error);
          throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Job database is unavailable. Configure DATABASE_URL and apply migrations." });
        }
      }),
      get: protectedProcedure
        .input(z.object({ jobId: z.string().uuid() }))
        .query(async ({ input, ctx }) => {
          try {
            const detail = await getAutomationJobDetail(input.jobId);
            if (!detail) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
            if (ctx.user.role !== "admin" && detail.job.requestedBy !== ctx.user.id) {
              throw new TRPCError({ code: "FORBIDDEN", message: "You can only view your own job requests." });
            }
            return detail;
          } catch (error) {
            if (error instanceof TRPCError) throw error;
            console.error("[Jobs] Job detail failed:", error);
            throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Job detail is unavailable." });
          }
        }),
      request: protectedProcedure
        .input(z.object({
          title: z.string().trim().min(1).max(200),
          assetKey: z.string().trim().regex(/^[A-Z0-9][A-Z0-9._-]{1,79}$/),
          playbookId: z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,118}$/),
          idempotencyKey: z.string().uuid(),
        }))
        .mutation(async ({ input, ctx }) => {
          try {
            const policy = await evaluateAutomationPolicy(input.assetKey, input.playbookId);
            if (policy.reason === "ASSET_NOT_FOUND") {
              throw new TRPCError({ code: "NOT_FOUND", message: "Inventory asset not found." });
            }
            return await createAutomationJob({
              ...input,
              requestedBy: ctx.user.id,
              policyDecision: policy.decision,
              policyReason: policy.reason,
              ontologyContext: policy.ontologyContext,
            });
          } catch (error) {
            if (error instanceof TRPCError) throw error;
            console.error("[Jobs] Job request failed:", error);
            throw new TRPCError({ code: "CONFLICT", message: "Job request could not be persisted. Check the idempotency key and database." });
          }
        }),
      decide: adminProcedure
        .input(z.object({
          jobId: z.string().uuid(),
          decision: z.enum(["APPROVE", "REJECT"]),
          comment: z.string().max(1000).optional(),
        }))
        .mutation(async ({ input, ctx }) => {
          try {
            return await decideAutomationJob({ ...input, approverId: ctx.user.id });
          } catch (error) {
            const message = error instanceof Error ? error.message : "";
            if (message === "JOB_NOT_FOUND") throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
            if (message === "SEPARATION_OF_DUTIES_VIOLATION") throw new TRPCError({ code: "FORBIDDEN", message: "The requester cannot approve their own job." });
            if (message === "JOB_NOT_AWAITING_APPROVAL" || message === "POLICY_DENIED") throw new TRPCError({ code: "CONFLICT", message: "Job is not eligible for approval." });
            console.error("[Jobs] Approval decision failed:", error);
            throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Approval decision could not be saved." });
          }
        }),
      executeApproved: adminProcedure
        .input(z.object({ jobId: z.string().uuid() }))
        .mutation(async ({ input, ctx }) => {
          try {
            return await dispatchApprovedJob(input.jobId, ctx.user.id);
          } catch (error) {
            const message = error instanceof Error ? error.message : "";
            if (message === "JOB_NOT_FOUND") throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
            if (message === "JOB_NOT_APPROVED" || message === "POLICY_DENIED") throw new TRPCError({ code: "CONFLICT", message: "Only an approved ALLOW job can be dispatched." });
            console.error("[Jobs] Runner dispatch failed:", error);
            throw new TRPCError({ code: "BAD_GATEWAY", message: "The isolated Runner rejected or did not receive the job." });
          }
        }),
    }),
    // Compatibility endpoint: admin approval still never starts an executor.
    approve: adminProcedure
      .input(z.object({ jobId: z.string().uuid() }))
      .mutation(async ({ input, ctx }) => {
        try {
          return await decideAutomationJob({ ...input, approverId: ctx.user.id, decision: "APPROVE" });
        } catch (error) {
          const message = error instanceof Error ? error.message : "";
          if (message === "SEPARATION_OF_DUTIES_VIOLATION") throw new TRPCError({ code: "FORBIDDEN", message: "The requester cannot approve their own job." });
          if (message === "JOB_NOT_FOUND") throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
          throw new TRPCError({ code: "CONFLICT", message: "Job is not eligible for approval." });
        }
      }),
  }),
  enrollment: router({
    /**
     * Public: Submit a new enrollment (no login required).
     */
    submit: publicProcedure
      .input(enrollmentInput)
      .mutation(async ({ input }) => {
        // Save to DB
        const { id } = await createEnrollment({
          name: input.name,
          email: input.email,
          phone: input.phone ?? null,
          organization: input.organization ?? null,
          plan: input.plan,
          role: input.role ?? null,
          message: input.message ?? null,
          lang: input.lang ?? "ko",
        });

        // Build plan label
        const planLabels: Record<string, string> = {
          EARLY_BIRD: "Early Bird (₩490,000)",
          STANDARD: "Standard (₩690,000)",
          TEAM: "Team (3인 ₩1,470,000)",
        };

        // Notify owner via Manus notification
        try {
          await notifyOwner({
            title: `🎓 새 수강 신청 #${id} — ${input.name}`,
            content: [
              `이름: ${input.name}`,
              `이메일: ${input.email}`,
              input.phone ? `전화: ${input.phone}` : null,
              input.organization ? `소속: ${input.organization}` : null,
              `플랜: ${planLabels[input.plan] ?? input.plan}`,
              input.role ? `역할: ${input.role}` : null,
              input.message ? `메시지: ${input.message}` : null,
              `언어: ${input.lang ?? "ko"}`,
              `신청 시각: ${new Date().toISOString()}`,
            ]
              .filter(Boolean)
              .join("\n"),
          });
        } catch (err) {
          console.warn("[Enrollment] Owner notification failed:", err);
          // Non-blocking: enrollment is still saved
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
    get: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const row = await getEnrollmentById(input.id);
        if (!row) {
          throw new Error("Enrollment not found");
        }
        return row;
      }),

    /**
     * Admin: Update enrollment status.
     */
    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "confirmed", "cancelled"]),
        })
      )
      .mutation(async ({ input }) => {
        await updateEnrollmentStatus(input.id, input.status);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
