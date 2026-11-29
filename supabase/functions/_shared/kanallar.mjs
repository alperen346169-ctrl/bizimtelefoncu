// Müşteri mesaj kanalları ve ekip hattı.
//  · Müşteri mesajı: bot cevaplar; bilmediği stok sorusunda müşteriye "bakıp dönüyorum" der ve
//    soruyu ekibin WhatsApp'ına sorar. Ekipten gelen cevabı müşteriye iletir ve öğrenir.
//  · Ekipten gelen mesaj (Ayarlar › Mesaj asistanı'ndaki numaralar): komut ("geldi 13 pro 128 32500",
//    "satıldı …", "stok"), müşteri sorusuna cevap ya da stok listesi (fotoğraf, Excel, PDF).
// Anahtarlar sunucu ortam değişkenlerinden okunur (koda asla yazılmaz).
import C from "./cekirdek.mjs";
import { durumGetir, olayEkle, ilkKezMi } from "./depo.mjs";
import { env } from "./ortam.mjs";
import { yzHazir, stokOku, cevapDuzenle } from "./yz.mjs";
const GRAPH = () => `https://graph.facebook.com/${env("META_GRAPH_SURUM") || "v21.0"}`;
// Sonradan cevap iletilebilen kanallar (SMS, e-posta, web formunda cevap anında döner)
const SONRADAN_ILETILIR = new Set(["whatsapp", "instagram", "messenger", "telegram"]);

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

// Gelen müşteri mesajını işler: botun planını çıkarır, panele kaydeder.
// ekipIletebilir: cevap sonradan aynı kanaldan iletilebiliyorsa soru ekibe de sorulur.
export async function mesajIsle(m, { ekipIletebilir = false } = {}) {
  const d = await durumGetir();
  const subeId = m.subeId || subeBul(d, m.sube);
  let plan;
  try { plan = C.musteriMesaji(d, { ...m, subeId }, new Date()); }
  catch (e) { console.error("Bot cevabı üretilemedi:", e); plan = { r: { tur: "devret", neden: "Bot hatası", metin: "", cihazlar: [] }, cevap: "", bekletme: "", ekibe: null, neden: "Bot hatası", kisiler: [] }; }
  // Ekibe ancak WhatsApp bağlıysa ve cevap müşteriye sonradan iletilebiliyorsa sorulur
  if (plan.ekibe && !(ekipIletebilir && SONRADAN_ILETILIR.has(m.kanal) && bagliKanallar().whatsapp)) {
    plan = { ...plan, ekibe: null, kisiler: [], bekletme: plan.r.tur === "ekibe" ? plan.bekletme : "", neden: plan.r.tur === "ekibe" ? "Stokta mı bilinmiyor" : plan.r.neden };
  }
  const r = plan.r;
  // Talep radarı: hangi cihaz soruldu, stokta var mıydı (kişisel veri yok)
  try {
    const q = m.metinDisi ? {} : C.soruCoz(C.baglamliMetin(d, m, new Date()));
    if (q.model) await olayEkle("talep.kayit", () => ({ model: q.model, hafiza: q.hafiza || "", renk: q.renk?.halk || "", durum: q.durum || "", subeId, kanal: m.kanal,
      vardi: (r.cihazlar || []).some((c) => c.subeId === subeId || (c.vitrin && !c.subeId)), digerde: (r.cihazlar || []).some((c) => c.subeId && c.subeId !== subeId) }), null);
  } catch (e) { console.error("Talep kaydı:", e); }
  const { olay } = await olayEkle("mesaj.gelen", () => ({
    kanal: m.kanal, telefon: m.telefon || "", hedef: m.hedef || "", kullanici: m.kullanici || "", eposta: m.eposta || "",
    ad: m.ad || "", metin: m.metin, subeId, hesap: m.hesap || "",
    neden: plan.cevap ? "" : plan.neden || r.neden || "Bot anlayamadı", oneri: plan.cevap || "", ekip: plan.ekibe,
  }), null);
  return { olay, r, plan, cevapVar: !!plan.cevap };
}

export async function botCevabiKapat(olayId, metin) {
  await olayEkle("mesaj.cevap", () => ({ id: olayId, metin, yontem: "api" }), null);
}

// ---------------- Gönderim ----------------
async function graphPost(yol, token, govde) {
  const r = await fetch(`${GRAPH()}${yol}`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(govde) });
  if (!r.ok) { const t = await r.text(); const e = new Error(`Meta gönderim hatası (${r.status}): ${t.slice(0, 300)}`); e.kod = (t.match(/"code":\s*(\d+)/) || [])[1]; throw e; }
  return r.json();
}
const waNumarasi = (m) => m.hesap || Object.keys(eslemeOku("WA_SUBELER"))[0] || env("WA_NUMARA_ID");

export async function gonder(m, metin) {
  const kanal = m.kanal || "whatsapp";
  if (kanal === "whatsapp") {
    const token = env("WA_TOKEN"); if (!token) throw new Error("WhatsApp bağlı değil (WA_TOKEN yok).");
    const numaraId = waNumarasi(m);
    if (!numaraId) throw new Error("WhatsApp numara kimliği bilinmiyor (WA_SUBELER).");
    return graphPost(`/${numaraId}/messages`, token, { messaging_product: "whatsapp", to: C.telefonDuzenle(m.telefon), type: "text", text: { body: String(metin).slice(0, 4000) } });
  }
  if (kanal === "instagram" || kanal === "messenger") {
    const token = env(kanal === "instagram" ? "IG_TOKEN" : "FB_SAYFA_TOKEN"); if (!token) throw new Error(`${C.KANALLAR[kanal].ad} bağlı değil.`);
    if (!m.hedef) throw new Error("Alıcı kimliği yok.");
    return graphPost(`/me/messages`, token, { recipient: { id: m.hedef }, messaging_type: "RESPONSE", message: { text: String(metin).slice(0, 1000) } });
  }
  if (kanal === "telegram") {
    const token = env("TG_TOKEN"); if (!token) throw new Error("Telegram bağlı değil.");
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: m.hedef, text: metin }) });
    if (!r.ok) throw new Error(`Telegram gönderim hatası (${r.status})`);
    return r.json();
  }
  throw new Error(`${C.KANALLAR[kanal]?.ad || kanal} kanalı panelden gönderime bağlı değil.`);
}

// 24 saatlik pencere kapalıyken ekibe onaylı şablonla yazılır (WA_EKIP_SABLON: {{1}} numara, {{2}} soru)
const sablonTemiz = (t) => String(t).replace(/[\n\t]+/g, " · ").replace(/ {4,}/g, "   ").slice(0, 900);
async function sablonGonder(m, ad, parametreler) {
  const token = env("WA_TOKEN"); if (!token) throw new Error("WhatsApp bağlı değil.");
  return graphPost(`/${waNumarasi(m)}/messages`, token, { messaging_product: "whatsapp", to: C.telefonDuzenle(m.telefon), type: "template",
    template: { name: ad, language: { code: env("WA_SABLON_DIL") || "tr" }, components: [{ type: "body", parameters: parametreler.map((t) => ({ type: "text", text: sablonTemiz(t) })) }] } });
}

// Soruyu ekipteki her numaraya gönderir; giden mesaj kimlikleri "Yanıtla" eşleştirmesi için saklanır
export async function ekibeSor(mesajId) {
  const d = await durumGetir();
  const m = (d.mesajlar || []).find((x) => x.id === mesajId);
  if (!m?.ekip) return { kime: 0 };
  const metin = C.ekipSoruMetni(d, m);
  const idler = []; let hata = "";
  for (const k of C.ekipListesi(d, m.subeId)) {
    const hedef = { kanal: "whatsapp", telefon: k.telefon, hesap: m.kanal === "whatsapp" ? m.hesap : "" };
    try { const r = await gonder(hedef, metin); if (r?.messages?.[0]?.id) idler.push(r.messages[0].id); }
    catch (e) {
      const sablon = env("WA_EKIP_SABLON");
      if (sablon) {
        try { const r = await sablonGonder(hedef, sablon, C.ekipSablonParametreleri(d, m)); if (r?.messages?.[0]?.id) idler.push(r.messages[0].id); continue; }
        catch (e2) { hata = e2.message; }
      } else hata = e.message;
      console.error("Soru ekibe gönderilemedi:", k.ad, hata);
    }
  }
  await olayEkle("mesaj.ekibe", () => ({ id: mesajId, mesajIdleri: idler, kime: idler.length, hata: idler.length ? "" : hata }), null);
  return { kime: idler.length };
}

async function isleVeCevapla(m) {
  const d = await durumGetir();
  if (m.kanal === "whatsapp" && C.ekipUyesi(d, m.telefon)) return ekipMesajiIsle(m);
  if (!m.metin) m = { ...m, metin: `[${m.tip || "ek"} mesajı]`, metinDisi: true };
  const { olay, plan } = await mesajIsle(m, { ekipIletebilir: true });
  const bagli = bagliKanallar()[m.kanal];
  if (plan.cevap) {
    if (!bagli) return;
    try { await gonder(m, plan.cevap); await botCevabiKapat(olay.id, plan.cevap); }
    catch (e) { console.error("Otomatik cevap gönderilemedi, mesaj panelde bekliyor:", e.message); }
    return;
  }
  if (plan.bekletme && bagli) await gonder(m, plan.bekletme).catch((e) => console.error("Bekletme mesajı gönderilemedi:", e.message));
  if (plan.ekibe) await ekibeSor(olay.id).catch((e) => console.error("Ekibe sorulamadı:", e));
}

// ---------------- Ekip hattı ----------------
async function waMedyaIndir(id) {
  const token = env("WA_TOKEN");
  const r = await fetch(`${GRAPH()}/${encodeURIComponent(id)}`, { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error("Dosya bilgisi alınamadı.");
  const j = await r.json();
  if (Number(j.file_size) > 10_000_000) throw new C.IslemHatasi("Dosya çok büyük (en fazla 10 MB).");
  const f = await fetch(j.url, { headers: { authorization: `Bearer ${token}` } });
  if (!f.ok) throw new Error("Dosya indirilemedi.");
  return { veri: new Uint8Array(await f.arrayBuffer()), mime: String(j.mime_type || "").split(";")[0].trim() };
}
const base64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };

// Stok listesi dosyası ya da fotoğrafı → botun stoğu. Fotoğraf saklanmaz, yalnızca okunan satırlar kaydedilir.
export async function stokDosyasiIsle({ veri, mime, aciklama = "", uye = null }) {
  const d = await durumGetir();
  let kayitlar, tekCihaz = false;
  if (/^image\//.test(mime) || mime === "application/pdf") {
    if (!yzHazir()) return { yanit: "📸 Fotoğraftan ya da PDF'ten okumak için yapay zekâ bağlantısı gerekiyor. Şimdilik Excel (.xlsx) atın ya da yazın: *geldi 13 pro 128 mavi 32500*" };
    const sonuc = await stokOku({ mime, base64: base64(veri), aciklama });
    kayitlar = sonuc.kayitlar; tekCihaz = sonuc.tur === "tek";
  } else kayitlar = C.tablodanVitrin(await C.dosyaTablosu(veri), d);
  // Açıklamadaki bilgi (fiyat, pil) tek cihazın eksiklerini tamamlar
  const ek = aciklama ? C.cihazBilgisiCoz(aciklama) : null;
  if (ek && kayitlar.length === 1) for (const a of ["fiyat", "pil", "hafiza", "renk", "durum"]) if (!kayitlar[0][a] && ek[a]) kayitlar[0][a] = ek[a];
  if (!kayitlar.length) return { yanit: C.listeOnayMetni([]) };
  const subeId = uye?.subeId || "", kim = uye?.ad || "";
  // Tek cihaz fotoğrafı listeyi silmez: ekip mesajı gibi eklenir
  if (tekCihaz || kayitlar.length <= 2) {
    await olayEkle("vitrin.liste", () => ({ kaynak: "komut", kayitlar: kayitlar.map((k) => ({ ...k, subeId: k.subeId || subeId, kim })) }), null);
    return { yanit: `✅ Stoğa ekledim:\n${kayitlar.map((k) => `• ${[k.model, k.hafiza, k.renk, k.pil ? "%" + k.pil : ""].filter(Boolean).join(" ")}${k.fiyat ? " — " + C.tl(k.fiyat) : " — fiyat yok"}`).join("\n")}`, kayitlar };
  }
  const degistir = C.listeYeniMi(d, new Date());
  await olayEkle("vitrin.liste", () => ({ kaynak: "liste", degistir, kayitlar: kayitlar.map((k) => ({ ...k, subeId: k.subeId || subeId, kim })) }), null);
  return { yanit: C.listeOnayMetni(kayitlar, { degistir }), kayitlar };
}

async function ekipMesajiIsle(m) {
  const cevapla = (metin) => metin && gonder({ kanal: "whatsapp", telefon: m.telefon, hesap: m.hesap }, metin).catch((e) => console.error("Ekibe cevap gönderilemedi:", e.message));
  try {
    const d = await durumGetir();
    const uye = C.ekipUyesi(d, m.telefon);
    if (m.medya) {
      const { veri, mime } = await waMedyaIndir(m.medya.id);
      return cevapla((await stokDosyasiIsle({ veri, mime: mime || m.medya.mime || "", aciklama: m.metin, uye })).yanit);
    }
    if (!m.metin) return cevapla("Sesli mesajı henüz anlayamıyorum 🙏 Yazıyla yazar mısınız? (*yardım* yazarsanız komutları gönderirim)");
    const plan = C.ekipMesaji(d, { metin: m.metin, baglam: m.baglam, telefon: m.telefon }, new Date());
    if (plan.is === "cevap") {
      const hedef = d.mesajlar.find((x) => x.id === plan.mesajId);
      let musteri = plan.musteri;
      if (plan.serbest && yzHazir() && C.botAyar(d).yzDuzelt !== false) musteri = await cevapDuzenle(hedef, plan.ham).catch(() => musteri) || musteri;
      try { await gonder(hedef, musteri); }
      catch (e) { return cevapla(`⚠️ #${plan.no} müşteriye gönderilemedi (${String(e.message).slice(0, 120)}). Panelden ya da uygulamadan cevaplayın.`); }
      await olayEkle("mesaj.ekipCevap", () => ({ id: plan.mesajId, metin: musteri, ham: plan.ham, kim: plan.kim, ogren: plan.ogren }), null);
      return cevapla(musteri === plan.musteri ? plan.yanit : plan.yanit.replace(/“[\s\S]*”$/, `“${musteri.length > 220 ? musteri.slice(0, 220) + "…" : musteri}”`));
    }
    if (plan.is === "instagram") return cevapla(await instagramSenkron());
    for (const x of plan.olaylar || []) await olayEkle(x.tip, () => x.veri, null);
    return cevapla(plan.yanit);
  } catch (e) {
    console.error("Ekip mesajı işlenemedi:", e);
    return cevapla(e instanceof C.IslemHatasi || e?.name === "IslemHatasi" ? `🙏 ${e.message}` : "Bir sorun oldu, tekrar dener misiniz? 🙏");
  }
}

// ---------------- Instagram gönderilerinden stok ----------------
// IG_TOKEN: Instagram API with Instagram Login anahtarı (graph.instagram.com). Farklıysa IG_GRAPH ile değiştirilebilir.
export async function instagramSenkron() {
  const token = env("IG_TOKEN"); if (!token) return "Instagram bağlı değil (IG_TOKEN tanımlı değil).";
  const taban = env("IG_GRAPH") || "https://graph.instagram.com";
  const r = await fetch(`${taban}/me/media?fields=id,caption,permalink,timestamp&limit=50&access_token=${encodeURIComponent(token)}`);
  if (!r.ok) throw new Error(`Instagram gönderileri alınamadı (${r.status}).`);
  const j = await r.json();
  const kayitlar = C.instagramKayitlari(j.data || [], new Date());
  await olayEkle("vitrin.liste", () => ({ kaynak: "instagram", degistir: true, kayitlar }), null);
  return `📸 Instagram'dan ${kayitlar.length} ilan okudum (son 60 gün, “satıldı” yazanlar hariç).`;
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

function waMesaji(msg) {
  const t = msg.type;
  const metin = t === "text" ? msg.text?.body || "" : t === "image" ? msg.image?.caption || "" : t === "document" ? msg.document?.caption || "" : t === "button" ? msg.button?.text || ""
    : t === "interactive" ? msg.interactive?.button_reply?.title || msg.interactive?.list_reply?.title || "" : "";
  const medya = t === "image" || t === "document" ? { id: msg[t]?.id, mime: msg[t]?.mime_type || "", ad: msg.document?.filename || "" } : null;
  return { metin, medya: medya?.id ? medya : null };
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
        if (!msg.from || msg.type === "reaction" || msg.type === "system") continue;
        const { metin, medya } = waMesaji(msg);
        const ad = (v.contacts || []).find((c) => c.wa_id === msg.from)?.profile?.name || "";
        isler.push({ mid: msg.id, kanal: "whatsapp", telefon: msg.from, ad, metin: metin.trim(), medya, tip: msg.type, baglam: msg.context?.id || "", hesap: numaraId, sube: waSube[numaraId] || "" });
      }
    }
    for (const ev of entry.messaging || []) {
      if (!ev.message || ev.message.is_echo || !ev.sender?.id || ev.sender.id === entry.id) continue;
      const kanal = g.object === "instagram" ? "instagram" : "messenger";
      isler.push({ mid: ev.message.mid, kanal, hedef: ev.sender?.id, metin: String(ev.message.text || "").trim(), tip: ev.message.attachments?.[0]?.type || "ek", sube: env(kanal === "instagram" ? "KANAL_SUBE_INSTAGRAM" : "KANAL_SUBE_MESSENGER") });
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
