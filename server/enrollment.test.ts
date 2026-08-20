import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module
vi.mock("./db", () => ({
  createEnrollment: vi.fn().mockResolvedValue({ id: 42 }),
  listEnrollments: vi.fn().mockResolvedValue([]),
  getEnrollmentById: vi.fn().mockResolvedValue(null),
  updateEnrollmentStatus: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getDb: vi.fn(),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("enrollment.submit", () => {
  it("accepts a valid enrollment and returns success", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.enrollment.submit({
      name: "홍길동",
      email: "test@example.com",
      phone: "010-1234-5678",
      plan: "EARLY_BIRD",
      message: "테스트 메시지",
      lang: "ko",
    });

    expect(result).toEqual({ success: true, enrollmentId: 42 });
  });

  it("rejects invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.enrollment.submit({
        name: "Test",
        email: "not-an-email",
        plan: "STANDARD",
      })
    ).rejects.toThrow();
  });

  it("rejects empty name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.enrollment.submit({
        name: "",
        email: "test@example.com",
        plan: "TEAM",
      })
    ).rejects.toThrow();
  });
});

describe("enrollment.list (admin)", () => {
  it("returns enrollment list for admin users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.enrollment.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("rejects non-admin users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.enrollment.list()).rejects.toThrow();
  });
});
