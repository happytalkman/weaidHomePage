import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import { createEnrollment, listEnrollments, getEnrollmentById, updateEnrollmentStatus } from "./db";
import { z } from "zod";


const automationJobs = [
  { id: "JOB-001", state: "RUNNING", title: "web-prod rolling restart", target: "web-prod-01 ~ 08", progress: 72 },
  { id: "JOB-002", state: "APPROVAL", title: "DB patch 2026.11.27", target: "변경관리 정책 #CHG-218", progress: 0 },
  { id: "JOB-003", state: "SUCCESS", title: "백업 무결성 검사", target: "storage-cluster-a", progress: 100 },
  { id: "JOB-004", state: "DRY-RUN", title: "Firewall policy sync", target: "security-zone-02", progress: 0 },
];
\nconst enrollmentInput = z.object({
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
    dashboard: publicProcedure.query(() => ({
      metrics: { servers: 128, successRate: 96.8, runningPlaybooks: 24, approvals: 7, criticalAlerts: 0, auditRetentionDays: 31 },
      jobs: automationJobs,
      modules: ["ops", "performance", "inventory", "change", "security", "backup"],
      topology: { core: "WEAID CORE", adapters: ["AI Agent", "Ontology", "Ansible"] },
    })),
    dryRun: publicProcedure.input(z.object({ title: z.string().min(1).max(200), target: z.string().min(1).max(200) })).mutation(({ input }) => ({
      id: `DRY-${Date.now()}`, state: "DRY-RUN", title: input.title, target: input.target, result: "SAFE", changed: 0,
      steps: ["Validate inventory", "Check policy", "Resolve dependencies", "Preview playbook", "Await approval"],
    })),
    approve: publicProcedure.input(z.object({ jobId: z.string().min(1) })).mutation(({ input }) => ({
      success: true, jobId: input.jobId, state: "APPROVED", message: "변경 승인 후 실행 단계로 이동합니다.",
    })),
    jobs: publicProcedure.query(() => automationJobs),
  }),
\n  enrollment: router({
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
