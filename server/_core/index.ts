import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { evaluateAutomationPolicy, listAutomationAssets, resolveOntologyQuestion } from "../db";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // Local OpenJarvis bridge. It never executes infrastructure commands;
  // it only forwards OpenAI-compatible chat requests to the configured
  // OpenJarvis instance.
  app.get("/api/openjarvis/health", async (_req, res) => {
    const baseUrl = (process.env.OPENJARVIS_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
    const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : undefined;
    try {
      const [chat, stt, tts] = await Promise.all(["/health", "/v1/speech/health", "/v1/speech/tts/health"].map(async path => {
        try {
          const response = await fetch(baseUrl + path, { headers, signal: AbortSignal.timeout(4000) });
          return response.ok ? await response.json() as Record<string, unknown> : {};
        } catch { return {}; }
      }));
      const configured = Boolean(process.env.OPENJARVIS_URL);
      const available = Boolean(chat.status === "ok" || chat.status === "healthy" || chat.ok === true || chat.available === true);
      res.status(available ? 200 : 503).json({ configured, available, speechToText: stt.available === true, textToSpeech: tts.available === true, ttsBackend: typeof tts.backend === "string" ? tts.backend : undefined, upstream: baseUrl });
    } catch {
      res.status(503).json({ configured: Boolean(process.env.OPENJARVIS_URL), available: false, speechToText: false, textToSpeech: false, upstream: baseUrl });
    }
  });

  app.post("/api/openjarvis/speech/transcribe", async (req, res) => {
    const baseUrl = (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
    const audioBase64 = typeof req.body?.audioBase64 === "string" ? req.body.audioBase64 : "";
    const mimeType = typeof req.body?.mimeType === "string" ? req.body.mimeType.split(";")[0] : "audio/webm";
    const extension = ({ "audio/webm": "webm", "audio/mp4": "m4a", "audio/m4a": "m4a", "audio/wav": "wav", "audio/ogg": "ogg", "audio/mpeg": "mp3" } as Record<string, string>)[mimeType];
    if (!baseUrl) return res.status(503).json({ error: "OPENJARVIS_NOT_CONFIGURED" });
    if (!extension || !audioBase64 || audioBase64.length > 28_000_000) return res.status(400).json({ error: "INVALID_AUDIO_PAYLOAD" });
    try {
      const audio = Buffer.from(audioBase64, "base64");
      if (!audio.length || audio.length > 20 * 1024 * 1024) return res.status(413).json({ error: "AUDIO_TOO_LARGE" });
      const form = new FormData();
      form.append("file", new Blob([audio], { type: mimeType }), `voice.${extension}`);
      form.append("language", "ko");
      const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : undefined;
      const upstream = await fetch(`${baseUrl}/v1/speech/transcribe`, { method: "POST", body: form, headers, signal: AbortSignal.timeout(60_000) });
      const body = await upstream.text();
      res.status(upstream.status).type("application/json").send(body);
    } catch (error) {
      res.status(502).json({ error: error instanceof Error ? error.message : "OPENJARVIS_STT_FAILED" });
    }
  });

  app.post("/api/openjarvis/speech/synthesize", async (req, res) => {
    const baseUrl = (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!baseUrl) return res.status(503).json({ error: "OPENJARVIS_NOT_CONFIGURED" });
    if (!text || text.length > 5000) return res.status(400).json({ error: "INVALID_SPEECH_TEXT" });
    try {
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (process.env.OPENJARVIS_API_KEY) headers.authorization = `Bearer ${process.env.OPENJARVIS_API_KEY}`;
      const upstream = await fetch(`${baseUrl}/v1/speech/synthesize`, { method: "POST", headers, body: JSON.stringify({ text }), signal: AbortSignal.timeout(60_000) });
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

    const ctx = await createContext({ req, res } as any);
    const tools = ctx.user ? [
      { type: "function", function: { name: "weaid_query_ontology", description: "Query persisted WeAid ontology. Use this before guessing asset relationships or operational context.", parameters: { type: "object", properties: { question: { type: "string" } }, required: ["question"] } } },
      { type: "function", function: { name: "weaid_list_assets", description: "List persisted WeAid inventory assets. Never invent an asset key.", parameters: { type: "object", properties: {} } } },
      { type: "function", function: { name: "weaid_check_policy", description: "Evaluate WeAid automation policy for a known asset and playbook. Never executes Ansible.", parameters: { type: "object", properties: { assetKey: { type: "string" }, playbookId: { type: "string" } }, required: ["assetKey", "playbookId"] } } },
    ] : [];

    const callUpstream = async (body: any) => {
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (process.env.OPENJARVIS_API_KEY) headers.authorization = `Bearer ${process.env.OPENJARVIS_API_KEY}`;
      const upstream = await fetch(baseUrl + "/v1/chat/completions", { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(60000) });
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
            if (call.function?.name === "weaid_query_ontology") toolResult = await resolveOntologyQuestion(String(args.question || ""), ctx.user?.id ?? 0, ctx.user?.role === "admin");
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
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);

