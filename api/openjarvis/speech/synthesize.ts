const base = () => (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const upstream = base();
  if (!upstream) return res.status(503).json({ error: "OPENJARVIS_NOT_CONFIGURED" });
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 5000) return res.status(400).json({ error: "INVALID_SPEECH_TEXT" });
  try {
    const headers: Record<string, string> = { "content-type": "application/json" };
    if (process.env.OPENJARVIS_API_KEY) headers.authorization = `Bearer ${process.env.OPENJARVIS_API_KEY}`;
    const response = await fetch(`${upstream}/v1/speech/synthesize`, { method: "POST", headers, body: JSON.stringify({ text }), signal: AbortSignal.timeout(60_000) });
    if (!response.ok) return res.status(response.status).json({ error: await response.text() });
    res.type(response.headers.get("content-type") || "audio/wav");
    return res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : "OPENJARVIS_TTS_FAILED" });
  }
}

