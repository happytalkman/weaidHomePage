const base = () => (process.env.OPENJARVIS_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
export default async function handler(_req: any, res: any) {
  const upstream = base();
  try {
    const response = await fetch(upstream + "/health", { signal: AbortSignal.timeout(2500) });
    return res.status(response.ok ? 200 : 503).json({ configured: Boolean(process.env.OPENJARVIS_URL), available: response.ok, upstream });
  } catch {
    return res.status(503).json({ configured: Boolean(process.env.OPENJARVIS_URL), available: false, upstream });
  }
}