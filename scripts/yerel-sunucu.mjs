// Yerel deneme sunucusu: public/ klasörünü sunar, /api isteklerini gerçek sunucu koduna yönlendirir.
// Veriler Netlify yerine bellekte tutulur (yalnızca deneme içindir).
import http from "node:http";
import { readFile } from "node:fs/promises";
import { depoUreticiAyarla } from "../supabase/functions/_shared/depo.mjs";
const veri = new Map();
depoUreticiAyarla((ad) => ({
  async get(k, o) { const v = veri.get(ad + "|" + k); return v == null ? null : o?.type === "json" ? JSON.parse(v) : v; },
  async setJSON(k, v, o = {}) { const kk = ad + "|" + k; if (o.onlyIfNew && veri.has(kk)) return { modified: false }; veri.set(kk, JSON.stringify(v)); return { modified: true }; },
  async delete(k) { veri.delete(ad + "|" + k); },
  async list({ prefix = "" } = {}) { return { blobs: [...veri.keys()].filter((k) => k.startsWith(ad + "|" + prefix)).map((k) => ({ key: k.slice(ad.length + 1) })) }; },
}));
const { istekIsle: api } = await import("../supabase/functions/_shared/uygulama.mjs");
const TUR = { html: "text/html; charset=utf-8", js: "text/javascript", png: "image/png", webmanifest: "application/manifest+json" };
const port = Number(process.env.PORT || 8888);
http.createServer(async (q, s) => {
  const url = new URL(q.url, `http://localhost:${port}`);
  if (url.pathname.startsWith("/api/") || url.pathname === "/meta" || url.pathname === "/telegram") {
    const govde = await new Promise((r) => { const p = []; q.on("data", (c) => p.push(c)); q.on("end", () => r(Buffer.concat(p))); });
    const r = await api(new Request(url, { method: q.method, headers: q.headers, body: ["GET", "HEAD"].includes(q.method) ? undefined : govde }));
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); return;
  }
  const yol = url.pathname === "/" ? "/index.html" : url.pathname;
  try { const b = await readFile(new URL("../public" + yol, import.meta.url)); s.writeHead(200, { "content-type": TUR[yol.split(".").pop()] || "application/octet-stream" }); s.end(b); }
  catch { s.writeHead(404); s.end("yok"); }
}).listen(port, () => console.log(`http://localhost:${port}`));
