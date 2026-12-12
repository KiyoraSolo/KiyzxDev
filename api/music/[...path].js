const { Readable } = require("stream");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Range");
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const parts = [].concat(req.query.path || []);
    if (!parts.length) return res.status(400).json({ error: "path required" });
    // jangan proxy download mentah bila tidak perlu
    if (parts[0] === "download") return res.status(403).json({ error: "download via client API langsung" });

    const base = process.env.MUSIC_API_BASE || "https://api.kiyzx.web.id/api/music";
    const url = new URL(`${base}/${parts.join("/")}`);
    for (const [k, v] of Object.entries(req.query)) {
      if (k === "path") continue;
      url.searchParams.set(k, [].concat(v)[0]);
    }

    const headers = {};
    if (req.headers.range) headers.range = req.headers.range;

    const r = await fetch(url, { headers });
    res.status(r.status);
    for (const h of ["content-type", "content-length", "accept-ranges", "content-range"]) {
      const v = r.headers.get(h);
      if (v) res.setHeader(h, v);
    }
    res.setHeader("cache-control", "no-store");
    const ct = r.headers.get("content-type") || "";
    if (ct.includes("json")) {
      const t = await r.text();
      return res.send(t);
    }
    if (!r.body) return res.end();
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) {
    res.status(502).json({ error: "upstream error", message: e.message });
  }
};
