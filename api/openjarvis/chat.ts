import { createContext } from "../../server/_core/context";
import { evaluateAutomationPolicy, listAutomationAssets, resolveOntologyQuestion, listAutomationMetrics, listAutomationLogs, listAutomationAlerts, listAutomationIncidents, listAutomationJobs, getAutomationJobDetail } from "../../server/db";

const base = () => (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
const authHeaders = (): Record<string, string> => process.env.OPENJARVIS_API_KEY ? { "content-type": "application/json", authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : { "content-type": "application/json" };

const tools = [
  { type: "function", function: { name: "weaid_query_ontology", description: "Query persisted WeAid ontology. Use this before guessing asset relationships or operational context.", parameters: { type: "object", properties: { question: { type: "string" } }, required: ["question"] } } },
  { type: "function", function: { name: "weaid_list_assets", description: "List persisted WeAid inventory assets. Never invent an asset key.", parameters: { type: "object", properties: {} } } },
  { type: "function", function: { name: "weaid_check_policy", description: "Evaluate WeAid automation policy for a known asset and playbook. Never executes Ansible.", parameters: { type: "object", properties: { assetKey: { type: "string" }, playbookId: { type: "string" } }, required: ["assetKey", "playbookId"] } } },
  { type: "function", function: { name: "weaid_get_dependencies", description: "Return ontology relations and asset links relevant to an asset.", parameters: { type: "object", properties: { assetKey: { type: "string" } }, required: ["assetKey"] } } },
  { type: "function", function: { name: "weaid_get_metrics", description: "Read persisted telemetry metrics. Do not invent values.", parameters: { type: "object", properties: { assetKey: { type: "string" }, metricName: { type: "string" } } } } },
  { type: "function", function: { name: "weaid_search_logs", description: "Search persisted operational logs. Do not invent logs.", parameters: { type: "object", properties: { assetKey: { type: "string" }, level: { type: "string" } } } } },
  { type: "function", function: { name: "weaid_get_alerts", description: "Read persisted alerts and severity.", parameters: { type: "object", properties: { status: { type: "string" } } } } },
  { type: "function", function: { name: "weaid_get_incidents", description: "Read persisted incidents and root cause state.", parameters: { type: "object", properties: { status: { type: "string" } } } } },
  { type: "function", function: { name: "weaid_get_job_status", description: "Read a persisted automation job and immutable approval events.", parameters: { type: "object", properties: { jobId: { type: "string" } }, required: ["jobId"] } } },
];

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ error: "messages is required" });
  const ctx = await createContext({ req, res } as any);
  if (!ctx.user) return res.status(401).json({ error: "Authentication required for WeAid tools." });

  const callUpstream = async (body: any) => {
    if (!base()) throw new Error("OPENJARVIS_URL is not configured");
    const upstream = await fetch(base() + "/v1/chat/completions", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
    const raw = await upstream.text();
    let parsed: any;
    try { parsed = JSON.parse(raw); } catch { parsed = { content: raw }; }
    if (!upstream.ok) throw new Error(typeof parsed?.error === "string" ? parsed.error : `OpenJarvis returned ${upstream.status}`);
    return parsed;
  };

  try {
    let workingMessages = messages;
    const model = req.body?.model || process.env.OPENJARVIS_MODEL || "auto";
    let result = await callUpstream({ model, messages: workingMessages, temperature: 0.2, max_tokens: 1200, stream: false, tools });
    for (let turn = 0; turn < 4; turn++) {
      const calls = result?.choices?.[0]?.message?.tool_calls;
      if (!Array.isArray(calls) || !calls.length) break;
      workingMessages = [...workingMessages, result.choices[0].message];
      for (const call of calls) {
        let toolResult: unknown;
        try {
          const args = JSON.parse(call.function?.arguments || "{}");
          if (call.function?.name === "weaid_query_ontology") toolResult = await resolveOntologyQuestion(String(args.question || ""), ctx.user.id, ctx.user.role === "admin");
          else if (call.function?.name === "weaid_list_assets") toolResult = await listAutomationAssets();
          else if (call.function?.name === "weaid_check_policy") toolResult = await evaluateAutomationPolicy(String(args.assetKey || ""), String(args.playbookId || ""));
          else if (call.function?.name === "weaid_get_dependencies") {
            const context = await resolveOntologyQuestion(`자산 ${String(args.assetKey || "")}의 의존 관계와 연결 관계`, ctx.user.id, ctx.user.role === "admin");
            toolResult = { matchedAssets: context.matchedAssets, matchedConcepts: context.matchedConcepts, triples: context.triples };
          } else if (call.function?.name === "weaid_get_metrics") toolResult = await listAutomationMetrics(args.assetKey ? String(args.assetKey) : undefined, args.metricName ? String(args.metricName) : undefined);
          else if (call.function?.name === "weaid_search_logs") toolResult = await listAutomationLogs(args.assetKey ? String(args.assetKey) : undefined, args.level ? String(args.level) as any : undefined);
          else if (call.function?.name === "weaid_get_alerts") toolResult = await listAutomationAlerts(args.status ? String(args.status) as any : undefined);
          else if (call.function?.name === "weaid_get_incidents") toolResult = await listAutomationIncidents(args.status ? String(args.status) as any : undefined);
          else if (call.function?.name === "weaid_get_job_status") toolResult = await getAutomationJobDetail(String(args.jobId || ""));
          else toolResult = { error: "Unknown WeAid tool" };
        } catch (error) {
          toolResult = { error: error instanceof Error ? error.message : "Tool execution failed" };
        }
        workingMessages = [...workingMessages, { role: "tool", tool_call_id: call.id, name: call.function?.name, content: JSON.stringify(toolResult) }];
      }
      result = await callUpstream({ model, messages: workingMessages, temperature: 0.2, max_tokens: 1200, stream: false, tools });
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(502).json({ error: "OpenJarvis upstream unavailable", detail: error instanceof Error ? error.message : "unknown error" });
  }
}