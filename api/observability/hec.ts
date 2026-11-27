import { ingestAutomationMetrics, ingestAutomationLogs, createAutomationAlert, createAutomationIncident, correlateAlertToIncident } from "../../server/db";

const authorized = (req: any) => {
  const configured = process.env.WEAID_HEC_TOKEN;
  if (!configured) return false;
  const auth = String(req.headers?.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : String(req.headers?.["x-weaid-hec-token"] || "");
  return token === configured;
};

const normalizeEvent = (event: any) => {
  const data = event?.event ?? event;
  return {
    assetKey: String(data.assetKey || data.host || data.source || "").toUpperCase(),
    source: String(event?.source || data.source || "hec").slice(0,80),
    metricName: data.metricName ? String(data.metricName).slice(0,120) : null,
    metricValue: data.metricValue !== undefined ? String(data.metricValue).slice(0,64) : null,
    unit: data.unit ? String(data.unit).slice(0,32) : undefined,
    level: data.level ? String(data.level).toUpperCase() : null,
    message: data.message ? String(data.message).slice(0,10000) : null,
    correlationId: data.correlationId ? String(data.correlationId).slice(0,128) : undefined,
    severity: data.severity ? String(data.severity).toUpperCase() : null,
    ruleName: data.ruleName ? String(data.ruleName).slice(0,160) : null,
    alertKey: data.alertKey ? String(data.alertKey).slice(0,120) : null,
    incidentKey: data.incidentKey ? String(data.incidentKey).slice(0,120) : null,
    incidentTitle: data.title ? String(data.title).slice(0,200) : null,
    rootCause: data.rootCause ? String(data.rootCause).slice(0,10000) : undefined,
  };
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ text: "Method not allowed" });
  if (!authorized(req)) return res.status(401).json({ text: "Unauthorized" });
  const raw = Array.isArray(req.body?.events) ? req.body.events : [req.body];
  const metrics: any[] = [], logs: any[] = [], alerts: any[] = [], incidents: any[] = [];
  for (const item of raw.slice(0, 500)) {
    const e = normalizeEvent(item);
    if (!e.assetKey) continue;
    if (e.metricName && e.metricValue !== null) metrics.push({ assetKey:e.assetKey, metricName:e.metricName, metricValue:e.metricValue, unit:e.unit, source:e.source });
    if (e.message) logs.push({ assetKey:e.assetKey, level:["DEBUG","INFO","WARN","ERROR","FATAL"].includes(e.level || "") ? e.level : "INFO", message:e.message, source:e.source, correlationId:e.correlationId });
    if (e.alertKey && e.severity && e.ruleName && e.message) alerts.push({ alertKey:e.alertKey, assetKey:e.assetKey, severity:e.severity, ruleName:e.ruleName, status:"OPEN", message:e.message });
    if (e.incidentKey && e.incidentTitle && e.severity) incidents.push({ incidentKey:e.incidentKey, title:e.incidentTitle, severity:e.severity, status:"OPEN", rootCause:e.rootCause, alertIds:"[]" });
  }
  const result = {
    metrics: metrics.length ? await ingestAutomationMetrics(metrics) : { inserted:0 },
    logs: logs.length ? await ingestAutomationLogs(logs) : { inserted:0 },
    alerts: { accepted:0 },
    incidents: { accepted:0 },
  };
  for (const alert of alerts) { const created = await createAutomationAlert(alert); result.alerts.accepted++; if (!created.deduplicated) { const persisted = await (async () => { const list = await import("../../server/db"); return list.listAutomationAlerts(); })(); const current = persisted.find(a => a.alertKey === alert.alertKey); if (current) await correlateAlertToIncident(current); } }
  for (const incident of incidents) { await createAutomationIncident(incident); result.incidents.accepted++; }
  return res.status(200).json({ text:"Success", ...result });
}
