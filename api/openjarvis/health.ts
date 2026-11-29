const base = () => (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
export default async function handler(req: any, res: any) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const upstream = base();
  if (!upstream) return res.status(503).json({ configured: false, available: false, speechToText: false, textToSpeech: false });
  const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : undefined;
  const probe = async (path: string) => {
    try {
      const response = await fetch(upstream + path, { headers, signal: AbortSignal.timeout(8000) });
      return response.ok ? await response.json() as Record<string, unknown> : {};
    } catch { return {}; }
  };
  const [chat, stt, tts] = await Promise.all([probe("/health"), probe("/v1/speech/health"), probe("/v1/speech/tts/health")]);
  const available = chat.status === "ok";
  return res.status(available ? 200 : 503).json({
    configured: true,
    available,
    speechToText: stt.available === true,
    textToSpeech: tts.available === true,
    ttsBackend: typeof tts.backend === "string" ? tts.backend : undefined,
  });
}

