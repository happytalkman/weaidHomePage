import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { createEnrollment, listEnrollments, getEnrollmentById, updateEnrollmentStatus, listAutomationAssets, createAutomationAsset, listOntologySnapshot, createOntologyConcept, createOntologyRelation, updateAutomationAssetStatus, listAutomationPolicies, createAutomationPolicy, evaluateAutomationPolicy } from "./db";
import { z } from "zod";
import { TRPCError } from "@trpc/server";


// Demo-only records. Replace with persisted inventory/job tables before production use.
const automationJobs = [
  { id: "DEMO-JOB-001", state: "DEMO", title: "web-prod rolling restart", target: "sample inventory · web-prod-01 ~ 08", progress: 72 },
  { id: "DEMO-JOB-002", state: "DEMO", title: "DB patch preview", target: "sample change · CHG-218", progress: 0 },
  { id: "DEMO-JOB-003", state: "DEMO", title: "Backup integrity check", target: "sample storage cluster", progress: 100 },
];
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
    // This endpoint intentionally returns clearly labelled sample data until a real
    // inventory/metrics provider and persistent job store are configured.
    dashboard: publicProcedure.query(() => ({
      mode: "DEMO" as const,
      metrics: { servers: 128, successRate: 96.8, runningPlaybooks: 0, approvals: 0, criticalAlerts: 0, auditRetentionDays: 0 },
      jobs: automationJobs,
      modules: ["ops", "performance", "inventory", "change", "security", "backup"],
      topology: { core: "WEAID CORE", adapters: ["AI Agent", "Ontology", "Ansible"] },
      notice: "표시된 수치는 데모 데이터이며 실제 인프라 상태가 아닙니다.",
    })),
    // Generates a non-executing preview only. No shell command or remote host is invoked.
    dryRun: protectedProcedure
      .input(z.object({
        title: z.string().trim().min(1).max(200),
        target: z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,199}$/, "Target must be an inventory alias, not a hostname or path").max(200),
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
    // Approval is an authorization gate placeholder; it deliberately does not launch jobs.
    approve: adminProcedure
      .input(z.object({ jobId: z.string().trim().min(1).max(100) }))
      .mutation(({ input }) => ({
        success: false as const,
        jobId: input.jobId,
        state: "BLOCKED" as const,
        message: "실제 Job 저장소와 승인 워크플로가 연결되기 전에는 승인/실행할 수 없습니다.",
      })),
    jobs: publicProcedure.query(() => ({ mode: "DEMO" as const, items: automationJobs })),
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
