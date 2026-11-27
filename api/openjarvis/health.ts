const base = () => (process.env.OPENJARVIS_URL || "").replace(/\/+$/, "");
export default async function handler(_req: any, res: any) {
  const upstream = base();
  if (!upstream) return res.status(503).json({ configured: false, available: false });
  try {
    const headers = process.env.OPENJARVIS_API_KEY ? { authorization: `Bearer ${process.env.OPENJARVIS_API_KEY}` } : undefined;
    const response = await fetch(upstream + "/health", { headers, signal: AbortSignal.timeout(2500) });
    return res.status(response.ok ? 200 : 503).json({ configured: true, available: response.ok });
  } catch {
    return res.status(503).json({ configured: true, available: false });
  }
}