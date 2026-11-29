// Müşteri mesaj kanalları: gelen mesajı panele düşürür, bot cevabını gönderir.
// Anahtarlar Netlify ortam değişkenlerinden okunur (koda asla yazılmaz).
import C from "./cekirdek.mjs";
import { durumGetir, olayEkle, ilkKezMi } from "./depo.mjs";
import { env } from "./ortam.mjs";
const GRAPH = "https://graph.facebook.com/v21.0";

export function bagliKanallar() {
  return {
    whatsapp: !!env("WA_TOKEN"),
    instagram: !!env("IG_TOKEN"),
    messenger: !!env("FB_SAYFA_TOKEN"),
    telegram: !!env("TG_TOKEN"),
  };
}

// "123456789:Pendik,987654321:Tuzla" → { "123456789": "Pendik", ... }
function eslemeOku(k) {
  const m = {};
  for (const p of env(k).split(",")) { const [a, b] = p.split(":").map((x) => x && x.trim()); if (a && b) m[a] = b; }
  return m;
}
function subeBul(d, ad) {
  if (!ad) return "";
  return Object.values(d.subeler).find((s) => C.sade(s.ad) === C.sade(ad))?.id || "";
}

// Gelen mesajı işler: bot cevabını üretir, panele kaydeder. Gönderilecek cevabı döndürür.
export async function mesajIsle(m) {
  const d = await durumGetir();
  const subeId = m.subeId || subeBul(d, m.sube);
  const fiyat = d.ayar.api?.fiyatGoster !== false;
  let r;
  try { r = C.musteriCevabi(d, m.metin, { subeId, fiyat }); }
  catch (e) { console.error("Bot cevabı üretilemedi:", e); r = { tur: "devret", neden: "Bot hatası", metin: "" }; }
  const cevapVar = r.tur === "cevap" && r.metin;
  // Talep radarı: hangi cihaz soruldu, stokta var mıydı (kişisel veri yok)
  try {
    const q = C.soruCoz(m.metin);
    if (q.model) await olayEkle("talep.kayit", () => ({ model: q.model, hafiza: q.hafiza || "", renk: q.renk?.halk || "", durum: q.durum || "", subeId, kanal: m.kanal,
      vardi: (r.cihazlar || []).some((c) => c.subeId === subeId), digerde: (r.cihazlar || []).some((c) => c.subeId && c.subeId !== subeId) }), null);
  } catch (e) { console.error("Talep kaydı:", e); }
  const { olay } = await olayEkle("mesaj.gelen", () => ({
    kanal: m.kanal, telefon: m.telefon || "", hedef: m.hedef || "", kullanici: m.kullanici || "", eposta: m.eposta || "",
    ad: m.ad || "", metin: m.metin, subeId, hesap: m.hesap || "",
    neden: cevapVar ? "" : r.neden || "Bot anlayamadı", oneri: r.metin || "",
  }), null);
  return { olay, r, cevapVar };
}

export async function botCevabiKapat(olayId, metin) {
  await olayEkle("mesaj.cevap", () => ({ id: olayId, metin, yontem: "api" }), null);
}

// ---------------- Gönderim ----------------
async function graphPost(yol, token, govde) {
  const r = await fetch(`${GRAPH}${yol}`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(govde) });
  if (!r.ok) { const t = await r.text(); throw new Error(`Meta gönderim hatası (${r.status}): ${t.slice(0, 300)}`); }
  return r.json();
}

export async function gonder(m, metin) {
  const kanal = m.kanal || "whatsapp";
  if (kanal === "whatsapp") {
    const token = env("WA_TOKEN"); if (!token) throw new Error("WhatsApp bağlı değil (WA_TOKEN yok).");
    const numaraId = m.hesap || Object.keys(eslemeOku("WA_SUBELER"))[0] || env("WA_NUMARA_ID");
    if (!numaraId) throw new Error("WhatsApp numara kimliği bilinmiyor (WA_SUBELER).");
    return graphPost(`/${numaraId}/messages`, token, { messaging_product: "whatsapp", to: C.telefonDuzenle(m.telefon), type: "text", text: { body: metin } });
  }
  if (kanal === "instagram" || kanal === "messenger") {
    const token = env(kanal === "instagram" ? "IG_TOKEN" : "FB_SAYFA_TOKEN"); if (!token) throw new Error(`${C.KANALLAR[kanal].ad} bağlı değil.`);
    if (!m.hedef) throw new Error("Alıcı kimliği yok.");
    return graphPost(`/me/messages`, token, { recipient: { id: m.hedef }, messaging_type: "RESPONSE", message: { text: metin } });
  }
  if (kanal === "telegram") {
    const token = env("TG_TOKEN"); if (!token) throw new Error("Telegram bağlı değil.");
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: m.hedef, text: metin }) });
    if (!r.ok) throw new Error(`Telegram gönderim hatası (${r.status})`);
    return r.json();
  }
  throw new Error(`${C.KANALLAR[kanal]?.ad || kanal} kanalı panelden gönderime bağlı değil.`);
}

async function isleVeCevapla(m) {
  const { olay, r, cevapVar } = await mesajIsle(m);
  if (!cevapVar || !bagliKanallar()[m.kanal]) return;
  try { await gonder(m, r.metin); await botCevabiKapat(olay.id, r.metin); }
  catch (e) { console.error("Otomatik cevap gönderilemedi, mesaj panelde bekliyor:", e.message); }
}

// ---------------- Meta (WhatsApp, Instagram, Messenger) webhook ----------------
async function imzaDogru(req, ham) {
  const sir = env("META_UYGULAMA_SIRRI");
  if (!sir) return true; // sır tanımlı değilse imza denetlenmez (kurulum notunda yazıyor)
  const imza = req.headers.get("x-hub-signature-256") || "";
  const anahtar = await crypto.subtle.importKey("raw", new TextEncoder().encode(sir), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = await crypto.subtle.sign("HMAC", anahtar, new TextEncoder().encode(ham));
  const beklenen = "sha256=" + Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
  return imza.length === beklenen.length && imza === beklenen;
}

export async function metaWebhook(req) {
  const url = new URL(req.url);
  if (req.method === "GET") {
    const dogru = env("META_DOGRULAMA");
    if (dogru && url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === dogru)
      return new Response(url.searchParams.get("hub.challenge") || "", { status: 200 });
    return new Response("Doğrulama başarısız", { status: 403 });
  }
  const ham = await req.text();
  if (!(await imzaDogru(req, ham))) return new Response("İmza hatalı", { status: 401 });
  let g; try { g = JSON.parse(ham); } catch { return new Response("ok"); }
  const waSube = eslemeOku("WA_SUBELER");
  const isler = [];
  for (const entry of g.entry || []) {
    for (const ch of entry.changes || []) {
      const v = ch.value || {};
      const numaraId = v.metadata?.phone_number_id || "";
      for (const msg of v.messages || []) {
        if (msg.type !== "text" || !msg.text?.body) continue;
        const ad = (v.contacts || []).find((c) => c.wa_id === msg.from)?.profile?.name || "";
        isler.push({ mid: msg.id, kanal: "whatsapp", telefon: msg.from, ad, metin: msg.text.body, hesap: numaraId, sube: waSube[numaraId] || "" });
      }
    }
    for (const ev of entry.messaging || []) {
      if (!ev.message?.text || ev.message.is_echo) continue;
      const kanal = g.object === "instagram" ? "instagram" : "messenger";
      isler.push({ mid: ev.message.mid, kanal, hedef: ev.sender?.id, metin: ev.message.text, sube: env(kanal === "instagram" ? "KANAL_SUBE_INSTAGRAM" : "KANAL_SUBE_MESSENGER") });
    }
  }
  for (const m of isler) {
    try { if (await ilkKezMi(`${m.kanal}/${m.mid}`)) await isleVeCevapla(m); }
    catch (e) { console.error("Meta mesajı işlenemedi:", e); }
  }
  return new Response("ok");
}

// ---------------- Telegram webhook ----------------
export async function telegramWebhook(req) {
  const gizli = env("TG_GIZLI");
  if (!gizli || req.headers.get("x-telegram-bot-api-secret-token") !== gizli) return new Response("Yetkisiz", { status: 401 });
  let u; try { u = await req.json(); } catch { return new Response("ok"); }
  const msg = u.message;
  if (msg?.text && (await ilkKezMi(`telegram/${u.update_id}`))) {
    try {
      await isleVeCevapla({ kanal: "telegram", hedef: String(msg.chat.id), kullanici: msg.from?.username || "", ad: [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" "), metin: msg.text, sube: env("KANAL_SUBE_TELEGRAM") });
    } catch (e) { console.error("Telegram mesajı işlenemedi:", e); }
  }
  return new Response("ok");
}
