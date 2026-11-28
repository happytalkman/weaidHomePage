const base = () => (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const upstream = base();
  if (!upstream) return res.status(503).json({ error: "OPENJARVIS_NOT_CONFIGURED" });
  const audioBase64 = typeof req.body?.audioBase64 === "string" ? req.body.audioBase64 : "";
  const mimeType = typeof req.body?.mimeType === "string" ? req.body.mimeType.split(";")[0] : "audio/webm";
  const extension = ({ "audio/webm": "webm", "audio/mp4": "m4a", "audio/m4a": "m4a", "audio/wav": "wav", "audio/ogg": "ogg", "audio/mpeg": "mp3" } as Record<string, string>)[mimeType];
  if (!extension || !audioBase64 || audioBase64.length > 28_000_000) return res.status(400).json({ error: "INVALID_AUDIO_PAYLOAD" });
  try {
    const audio = Buffer.from(audioBase64, "base64");
    if (!audio.length || audio.length > 20 * 1024 * 1024) return res.status(413).json({ error: "AUDIO_TOO_LARGE" });
    const form = new FormData();
    form.append("file", new Blob([audio], { type: mimeType }), `voice.${extension}`);
    form.append("language", "ko");
    const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : undefined;
    const response = await fetch(`${upstream}/v1/speech/transcribe`, { method: "POST", headers, body: form, signal: AbortSignal.timeout(60_000) });
    const body = await response.text();
    return res.status(response.status).type("application/json").send(body);
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : "OPENJARVIS_STT_FAILED" });
  }
}

