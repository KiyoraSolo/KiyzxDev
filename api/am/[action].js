/**
 * Proxy Alight Motion Premium
 * Env: AM_API_KEY (default dari req hanya jika belum di-set — sebaiknya set di Vercel)
 * Limit: 5 request sukses / IP / 24 jam (in-memory; di serverless per-instance)
 */
const BASE = process.env.AM_API_BASE || "https://api.axzyedev.biz.id";
const KEY = process.env.AM_API_KEY || "";
const LIMIT = Number(process.env.AM_LIMIT_PER_IP || 5);
const WINDOW_MS = Number(process.env.AM_LIMIT_HOURS || 24) * 3600_000;

const ALLOW = new Set(["send-magiclink", "verify-account", "apply-premium"]);
const hits = globalThis.__amHits || (globalThis.__amHits = new Map());

function clientIp(req) {
  const xf = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return xf || req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown";
}

function limited(ip) {
  const now = Date.now();
  let rec = hits.get(ip);
  if (!rec || now - rec.start > WINDOW_MS) {
    rec = { start: now, count: 0 };
    hits.set(ip, rec);
  }
  return rec;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ status: false, message: "POST only" });

  const action = String(req.query.action || "").replace(/^\//, "");
  if (!ALLOW.has(action)) return res.status(404).json({ status: false, message: "Unknown action" });

  if (!KEY) return res.status(500).json({ status: false, message: "AM_API_KEY belum di-set di Vercel" });

  const ip = clientIp(req);
  const rec = limited(ip);
  if (rec.count >= LIMIT) {
    return res.status(429).json({
      status: false,
      message: `Limit ${LIMIT}x / ${Math.round(WINDOW_MS / 3600000)} jam tercapai untuk IP ini.`
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  try {
    const url = `${BASE}/am-prem/${action}`;
    const r = await fetch(url, {
      signal: AbortSignal.timeout(55_000),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": KEY,
        "Authorization": `Bearer ${KEY}`,
        "apikey": KEY
      },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    // hitung hanya bila bukan error auth kasar
    if (r.ok) {
      rec.count += 1;
      hits.set(ip, rec);
    }

    res.status(r.status).json(typeof data === "object" ? data : { status: r.ok, data });
  } catch (e) {
    res.status(e.name === "TimeoutError" ? 504 : 502).json({ status: false, message: e.name === "TimeoutError" ? "Server Alight terlalu lama merespons" : (e.message || "upstream error") });
  }
};
