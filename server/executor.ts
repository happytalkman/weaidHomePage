import { createHmac } from "node:crypto";
import { getAutomationJobDetail } from "./db";

type DispatchResult = {
  configured: boolean;
  dispatched: boolean;
  reason?: string;
  runnerJobId?: string | null;
};

/**
 * Dispatches only an already-approved immutable job plan to an external,
 * isolated Runner. No shell or Ansible process is ever started by Vercel.
 */
export async function dispatchApprovedJob(jobId: string, actorId: number): Promise<DispatchResult> {
  const runnerUrl = process.env.ANSIBLE_RUNNER_URL?.replace(/\/$/, "");
  const sharedSecret = process.env.ANSIBLE_RUNNER_SHARED_SECRET;
  if (!runnerUrl || !sharedSecret) {
    return { configured: false, dispatched: false, reason: "RUNNER_NOT_CONFIGURED" };
  }

  const detail = await getAutomationJobDetail(jobId);
  const job = detail?.job;
  if (!job) throw new Error("JOB_NOT_FOUND");
  if (job.status !== "APPROVED") throw new Error("JOB_NOT_APPROVED");
  if (job.policyDecision !== "ALLOW") throw new Error("POLICY_DENIED");

  const body = JSON.stringify({
    jobId: job.jobId,
    assetKey: job.assetKey,
    playbookId: job.playbookId,
    planHash: job.planHash,
    planJson: job.planJson,
    dispatchedBy: actorId,
  });
  const signature = createHmac("sha256", sharedSecret).update(body).digest("hex");
  const response = await fetch(`${runnerUrl}/v1/jobs`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-weaid-signature": signature,
      "x-weaid-job-id": job.jobId,
    },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`RUNNER_REJECTED_${response.status}`);
  const result = await response.json().catch(() => ({})) as { jobId?: string };
  return { configured: true, dispatched: true, runnerJobId: result.jobId ?? null };
}
