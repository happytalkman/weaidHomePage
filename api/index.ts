import "dotenv/config";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "../server/_core/oauth";
import { appRouter } from "../server/routers";
import { createContext } from "../server/_core/context";
import { evaluateAutomationPolicy, listAutomationAssets, resolveOntologyQuestion } from "../server/db";

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
registerOAuthRoutes(app);

app.get("/api/openjarvis/health", async (_req, res) => {
  const baseUrl = (process.env.OPENJARVIS_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  try {
    const response = await fetch(baseUrl + "/health", { signal: AbortSignal.timeout(2500) });
    res.status(response.ok ? 200 : 503).json({ configured: Boolean(process.env.OPENJARVIS_URL), available: response.ok, upstream: baseUrl });
  } catch {
    res.status(503).json({ configured: Boolean(process.env.OPENJARVIS_URL), available: false, upstream: baseUrl });
  }
});

app.post("/api/openjarvis/chat", async (req, res) => {
  const baseUrl = (process.env.OPENJARVIS_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ error: "messages is required" });
  const ctx = await createContext({ req, res } as any);
  if (!ctx.user) return res.status(401).json({ error: "Authentication required for WeAid tools." });
  const tools = [
    { type: "function", function: { name: "weaid_query_ontology", description: "Query persisted WeAid ontology.", parameters: { type: "object", properties: { question: { type: "string" } }, required: ["question"] } } },
    { type: "function", function: { name: "weaid_list_assets", description: "List persisted WeAid inventory assets.", parameters: { type: "object", properties: {} } } },
    { type: "function", function: { name: "weaid_check_policy", description: "Evaluate policy without executing Ansible.", parameters: { type: "object", properties: { assetKey: { type: "string" }, playbookId: { type: "string" } }, required: ["assetKey", "playbookId"] } } },
  ];
  const callUpstream = async (body: unknown) => {
    const upstream = await fetch(baseUrl + "/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) });
    const text = await upstream.text();
    let parsed: any;
    try { parsed = JSON.parse(text); } catch { parsed = { content: text }; }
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
        let toolResult: unknown;
        try {
          const args = JSON.parse(call.function?.arguments || "{}");
          if (call.function?.name === "weaid_query_ontology") toolResult = await resolveOntologyQuestion(String(args.question || ""), ctx.user.id, ctx.user.role === "admin");
          else if (call.function?.name === "weaid_list_assets") toolResult = await listAutomationAssets();
          else if (call.function?.name === "weaid_check_policy") toolResult = await evaluateAutomationPolicy(String(args.assetKey || ""), String(args.playbookId || ""));
          else toolResult = { error: "Unknown WeAid tool" };
        } catch (error) { toolResult = { error: error instanceof Error ? error.message : "Tool execution failed" }; }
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
export default app;
