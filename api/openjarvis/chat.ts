import { createContext } from "../../server/_core/context";
import { evaluateAutomationPolicy, listAutomationAssets, resolveOntologyQuestion, listAutomationMetrics, listAutomationLogs, listAutomationAlerts, listAutomationIncidents, getAutomationJobDetail } from "../../server/db";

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
  { type: "function", function: { name: "weaid_create_action_plan", description: "Create a read-only, evidence-backed incident response plan. Never executes Ansible or changes infrastructure. Base recommendations only on persisted incident, alert, metric, log, ontology, and policy data.", parameters: { type: "object", properties: { incidentKey: { type: "string" }, assetKey: { type: "string" }, playbookId: { type: "string" } } } } },
];

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ error: "messages is required" });
  const ctx = await createContext({ req, res } as any);
  const availableTools = ctx.user ? tools : [];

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
    let result = await callUpstream({ model, messages: workingMessages, temperature: 0.2, max_tokens: 1200, stream: false, tools: availableTools });
    for (let turn = 0; turn < 4; turn++) {
      const calls = result?.choices?.[0]?.message?.tool_calls;
      if (!Array.isArray(calls) || !calls.length) break;
      workingMessages = [...workingMessages, result.choices[0].message];
      for (const call of calls) {
        let toolResult: unknown;
        try {
          const args = JSON.parse(call.function?.arguments || "{}");
          if (call.function?.name === "weaid_query_ontology") toolResult = await resolveOntologyQuestion(String(args.question || ""), ctx.user?.id ?? 0, ctx.user?.role === "admin");
          else if (call.function?.name === "weaid_list_assets") toolResult = await listAutomationAssets();
          else if (call.function?.name === "weaid_check_policy") toolResult = await evaluateAutomationPolicy(String(args.assetKey || ""), String(args.playbookId || ""));
          else if (call.function?.name === "weaid_get_dependencies") {
            const context = await resolveOntologyQuestion(`자산 ${String(args.assetKey || "")}의 의존 관계와 연결 관계`, ctx.user?.id ?? 0, ctx.user?.role === "admin");
            toolResult = { matchedAssets: context.selectedAssets ?? [], matchedConcepts: context.selectedConcepts ?? [], triples: context.triples };
          } else if (call.function?.name === "weaid_get_metrics") toolResult = await listAutomationMetrics(args.assetKey ? String(args.assetKey) : undefined, args.metricName ? String(args.metricName) : undefined);
          else if (call.function?.name === "weaid_search_logs") toolResult = await listAutomationLogs(args.assetKey ? String(args.assetKey) : undefined, args.level ? String(args.level) as any : undefined);
          else if (call.function?.name === "weaid_get_alerts") toolResult = await listAutomationAlerts(args.status ? String(args.status) as any : undefined);
          else if (call.function?.name === "weaid_get_incidents") toolResult = await listAutomationIncidents(args.status ? String(args.status) as any : undefined);
          else if (call.function?.name === "weaid_get_job_status") toolResult = await getAutomationJobDetail(String(args.jobId || ""));
          else if (call.function?.name === "weaid_create_action_plan") {
            const incidents = await listAutomationIncidents("OPEN");
            const incident = args.incidentKey ? incidents.find(i => i.incidentKey === String(args.incidentKey)) : incidents[0];
            if (!incident) {
              toolResult = { status: "NO_INCIDENT", message: "OPEN incident가 없습니다. 실행 계획을 생성하지 않았습니다." };
            } else {
              const alerts = await listAutomationAlerts();
              const incidentAlertKeys = String(incident.alertIds || "").split(",").map(v => v.trim()).filter(Boolean);
              const relatedAlerts = alerts.filter(a => incidentAlertKeys.includes(String(a.alertKey)) || (args.assetKey && a.assetKey === String(args.assetKey)));
              const metrics = await listAutomationMetrics(args.assetKey ? String(args.assetKey) : undefined);
              const logs = await listAutomationLogs(args.assetKey ? String(args.assetKey) : undefined);
              const assetKey = String(args.assetKey || relatedAlerts[0]?.assetKey || "");
              const ontology = assetKey ? await resolveOntologyQuestion(`자산 ${assetKey}의 의존 관계와 연결 관계`, ctx.user?.id ?? 0, ctx.user?.role === "admin") : null;
              const policy = assetKey && args.playbookId ? await evaluateAutomationPolicy(assetKey, String(args.playbookId)) : null;
              const evidence = [
                incident.rootCause ? { type: "incident_root_cause", value: incident.rootCause } : null,
                ...relatedAlerts.slice(0, 10).map(a => ({ type: "alert", key: a.alertKey, severity: a.severity, message: a.message, assetKey: a.assetKey })),
                ...metrics.slice(0, 10).map(m => ({ type: "metric", assetKey: m.assetKey, name: m.metricName, value: m.metricValue, unit: m.unit, observedAt: m.observedAt })),
                ...logs.slice(0, 10).map(l => ({ type: "log", assetKey: l.assetKey, level: l.level, message: l.message, observedAt: l.observedAt }))
              ].filter(Boolean);
              const asset = assetKey ? (await listAutomationAssets()).find(a => a.assetKey === assetKey) : null;
              const criticality = asset?.environment === "PROD" ? 35 : asset?.environment === "STAGING" ? 20 : 10;
              const severityScore = incident.severity === "CRITICAL" ? 35 : incident.severity === "WARN" ? 20 : 10;
              const evidenceScore = Math.min(15, relatedAlerts.length * 3 + Math.min(6, logs.length) + Math.min(4, metrics.length));
              const dependencyScore = ontology && ontology.triples.length >= 5 ? 10 : ontology && ontology.triples.length > 0 ? 5 : 0;
              const policyScore = policy?.decision === "DENY" ? 5 : policy?.decision === "ALLOW" ? 0 : 3;
              const riskScore = Math.min(100, criticality + severityScore + evidenceScore + dependencyScore + policyScore);
              const riskLevel = riskScore >= 80 ? "CRITICAL" : riskScore >= 60 ? "HIGH" : riskScore >= 30 ? "MEDIUM" : "LOW";
              const steps = [
                { step: 1, action: "collect_evidence", risk: "LOW", requiresApproval: false, description: "관련 metric/log/alert와 ontology dependency를 재확인합니다." },
                { step: 2, action: "validate_scope", risk: "LOW", requiresApproval: false, description: "asset 및 영향 범위를 확인합니다." },
                { step: 3, action: "prepare_remediation", risk: "MEDIUM", requiresApproval: true, description: "정책에 등록된 playbook이 있는 경우에만 Dry Run 가능한 복구 계획을 준비합니다." }
              ];
              toolResult = {
                status: "PLAN_ONLY",
                incident,
                assetKey: assetKey || null,
                evidence,
                ontologyContext: ontology ? { matchedAssets: ontology.selectedAssets ?? [], matchedConcepts: ontology.selectedConcepts ?? [], triples: ontology.triples } : null,
                policy,
                risk: { score: riskScore, level: riskLevel, factors: { assetCriticality: criticality, incidentSeverity: severityScore, evidence: evidenceScore, dependency: dependencyScore, policy: policyScore } },
                actionPlan: steps,
                execution: { executed: false, approvalRequired: true, nextStep: "DRY_RUN_AND_HUMAN_APPROVAL" }
              };
            }
          }
          else toolResult = { error: "Unknown WeAid tool" };
        } catch (error) {
          toolResult = { error: error instanceof Error ? error.message : "Tool execution failed" };
        }
        workingMessages = [...workingMessages, { role: "tool", tool_call_id: call.id, name: call.function?.name, content: JSON.stringify(toolResult) }];
      }
      result = await callUpstream({ model, messages: workingMessages, temperature: 0.2, max_tokens: 1200, stream: false, tools: availableTools });
    }
    return res.status(200).json(result);
  } catch (error) {
    return res.status(502).json({ error: "OpenJarvis upstream unavailable", detail: error instanceof Error ? error.message : "unknown error" });
  }
}

