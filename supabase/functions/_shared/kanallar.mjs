// Müşteri mesaj kanalları ve ekip hattı.
//  · Müşteri mesajı: bot cevaplar; bilmediği stok sorusunda müşteriye "bakıp dönüyorum" der ve
//    soruyu ekibin WhatsApp'ına sorar. Ekipten gelen cevabı müşteriye iletir ve öğrenir.
//  · Ekipten gelen mesaj (Ayarlar › Mesaj asistanı'ndaki numaralar): komut ("geldi 13 pro 128 32500",
//    "satıldı …", "stok"), müşteri sorusuna cevap ya da stok listesi (fotoğraf, Excel, PDF).
// Anahtarlar sunucu ortam değişkenlerinden okunur (koda asla yazılmaz).
import C from "./cekirdek.mjs";
import { durumGetir, olayEkle, ilkKezMi, sohbetSustur, sohbetSessizMi, gidenKaydet, gidenMi, teslimHatasiKaydet } from "./depo.mjs";
import { env } from "./ortam.mjs";
import { yzHazir, stokOku, cevapDuzenle, musteriCevabiYaz } from "./yz.mjs";
const GRAPH = () => `https://graph.facebook.com/${env("META_GRAPH_SURUM") || "v21.0"}`;
// Sonradan cevap iletilebilen kanallar (SMS, e-posta, web formunda cevap anında döner)
const SONRADAN_ILETILIR = new Set(["whatsapp", "instagram", "messenger", "telegram"]);

// ---------------- Evolution API (WhatsApp, QR ile bağlanan dükkân numarası) ----------------
// EVOLUTION_URL, EVOLUTION_ANAHTAR (global apikey), EVOLUTION_ORNEK (instance adı),
// isteğe bağlı EVOLUTION_SUBELER ("pendik:Pendik,tuzla:Tuzla"), EVOLUTION_WEBHOOK_ANAHTARI (webhook adresindeki ?anahtar=)
export const evolutionHazir = () => !!(env("EVOLUTION_URL") && env("EVOLUTION_ANAHTAR"));
const evoOrnekleri = () => [...new Set([env("EVOLUTION_ORNEK"), ...Object.keys(eslemeOku("EVOLUTION_SUBELER"))].filter(Boolean))];
// WhatsApp mesajı Evolution'dan mı gidecek (Meta Cloud API de tanımlıysa yalnızca Evolution örneğinden gelen sohbetler)
const evolutionMu = (m) => evolutionHazir() && (!env("WA_TOKEN") || evoOrnekleri().includes(m?.hesap || ""));
const evoOrnek = (m) => (evoOrnekleri().includes(m?.hesap) ? m.hesap : env("EVOLUTION_ORNEK") || evoOrnekleri()[0] || "");
const evoAdres = (yol, ornek) => `${env("EVOLUTION_URL").replace(/\/+$/, "")}/${yol}/${encodeURIComponent(ornek)}`;
const evoHedef = (m) => (String(m.hedef || "").includes("@") ? m.hedef : C.telefonDuzenle(m.telefon));
const kisiAnahtari = (m) => String(m.telefon ? C.telefonDuzenle(m.telefon) : m.hedef || "");
async function metinOzeti(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t).trim().replace(/\s+/g, " ")));
  return Array.from(new Uint8Array(b).slice(0, 12), (x) => x.toString(16).padStart(2, "0")).join("");
}
async function evoGonder(m, metin, { gecikme = 0 } = {}) {
  const ornek = evoOrnek(m);
  if (!ornek) throw new Error("Evolution örnek adı tanımlı değil (EVOLUTION_ORNEK).");
  const numara = evoHedef(m);
  if (!numara) throw new Error("Alıcı numarası yok.");
  const govde = String(metin).slice(0, 4000);
  // Telefondan gelen "benden giden" bildiriminde botun kendi mesajı personelinki sanılmasın
  await gidenKaydet(`${kisiAnahtari(m)}:${await metinOzeti(govde)}`).catch(() => {});
  const r = await fetch(evoAdres("message/sendText", ornek), { method: "POST", headers: { apikey: env("EVOLUTION_ANAHTAR"), "content-type": "application/json" },
    body: JSON.stringify({ number: numara, text: govde, ...(gecikme > 0 ? { delay: Math.round(gecikme) } : {}) }) });
  if (!r.ok) throw new Error(`Evolution gönderim hatası (${r.status}): ${(await r.text().catch(() => "")).slice(0, 300)}`);
  const j = await r.json().catch(() => ({}));
  const id = j?.key?.id || j?.data?.key?.id || "";
  if (id) await gidenKaydet(`id:${id}`).catch(() => {});
  return { messages: id ? [{ id }] : [] };
}
// Müşteriye cevaptan önce "yazıyor…" görünür ve birkaç saniye beklenir (daha doğal, numara için daha güvenli)
const yaziyorSuresi = (metin) => {
  const sabit = env("EVOLUTION_GECIKME_MS");
  if (sabit !== "") return Math.max(0, Math.min(15000, Number(sabit) || 0));
  return Math.min(8000, 2500 + String(metin).length * 25);
};
async function evoMedyaIndir(medya) {
  if (medya.base64) return { veri: Uint8Array.from(atob(medya.base64), (c) => c.charCodeAt(0)), mime: medya.mime || "" };
  const r = await fetch(evoAdres("chat/getBase64FromMediaMessage", medya.ornek), { method: "POST", headers: { apikey: env("EVOLUTION_ANAHTAR"), "content-type": "application/json" },
    body: JSON.stringify({ message: { key: medya.key }, convertToMp4: false }) });
  if (!r.ok) throw new Error("Dosya Evolution'dan alınamadı.");
  const j = await r.json();
  const b64 = String(j.base64 || "");
  if (b64.length > 14_000_000) throw new C.IslemHatasi("Dosya çok büyük (en fazla 10 MB).");
  return { veri: Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), mime: String(j.mimetype || medya.mime || "").split(";")[0].trim() };
}

export function bagliKanallar() {
  return {
    whatsapp: !!env("WA_TOKEN") || evolutionHazir(),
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
export async function mesajIsle(m, { ekipIletebilir = false, sessiz = false } = {}) {
  const d = await durumGetir();
  const subeId = m.subeId || subeBul(d, m.sube);
  let plan;
  try { plan = C.musteriMesaji(d, { ...m, subeId }, new Date()); }
  catch (e) { console.error("Bot cevabı üretilemedi:", e); plan = { r: { tur: "devret", neden: "Bot hatası", metin: "", cihazlar: [] }, cevap: "", bekletme: "", ekibe: null, neden: "Bot hatası", kisiler: [] }; }
  const kural = plan; // talep radarı stokta var mıydı bilgisini kural botundan alır
  // Önce yapay zekâ: dükkânın kural metni (skill) + güncel stok + son yazışma. Kural botu yedekte.
  // Cevap kodla denetlenir: listede olmayan tutar/model ya da verilemeyecek söz varsa gönderilmez, yerine kural botunun cevabı gider.
  if (!sessiz && !m.metinDisi && C.yzSorulsunMu(plan) && yzHazir() && C.botAyar(d).yzCevap !== false) {
    try {
      const x = await musteriCevabiYaz(d, { ...m, subeId }, new Date());
      const { plan: yzPlan, red } = C.yzPlani(d, { ...m, subeId }, x, new Date());
      if (yzPlan) plan = yzPlan;
      else { console.error("Yapay zekâ cevabı kullanılmadı, kural botu cevaplıyor:", red); plan = { ...plan, neden: plan.neden ? `${plan.neden} · yapay zekâ: ${red}` : plan.neden, yzRed: red }; }
    } catch (e) { console.error("Yapay zekâya ulaşılamadı, kural botu cevaplıyor:", e.message); }
  }
  // Personel sohbeti telefondan sürdürüyor: bot cevap önermez, ekibe sormaz
  if (sessiz) plan = { ...plan, cevap: "", bekletme: "", ekibe: null, kisiler: [], neden: "Personel telefondan konuşuyor (bot sessiz)" };
  // Ekibe ancak WhatsApp bağlıysa ve cevap müşteriye sonradan iletilebiliyorsa sorulur
  if (plan.ekibe && !(ekipIletebilir && SONRADAN_ILETILIR.has(m.kanal) && bagliKanallar().whatsapp)) {
    plan = { ...plan, ekibe: null, kisiler: [], neden: plan.r.tur === "ekibe" ? "Stokta mı bilinmiyor" : String(plan.neden || plan.r.neden).replace(" · ekibe iletildi", "") };
  }
  const r = plan.r, kr = kural.r;
  // Talep radarı: hangi cihaz soruldu, stokta var mıydı (kişisel veri yok)
  try {
    const q = m.metinDisi ? {} : C.soruCoz(C.baglamliMetin(d, m, new Date()));
    if (q.model) await olayEkle("talep.kayit", () => ({ model: q.model, hafiza: q.hafiza || "", renk: q.renk?.halk || "", durum: q.durum || "", subeId, kanal: m.kanal,
      // Ortak hatta (subeId boş) herhangi bir mağazada olması "vardı" sayılır
      vardi: (kr.cihazlar || []).some((c) => !subeId || c.subeId === subeId || (c.vitrin && !c.subeId)), digerde: !!subeId && (kr.cihazlar || []).some((c) => c.subeId && c.subeId !== subeId) }), null);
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

export async function gonder(m, metin, { gecikme = 0 } = {}) {
  const kanal = m.kanal || "whatsapp";
  if (kanal === "whatsapp" && evolutionMu(m)) return evoGonder(m, metin, { gecikme });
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
      if (sablon && !evolutionMu(hedef)) {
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
  // Personel bu müşteriyle telefondan konuşuyorsa bot karışmaz; mesaj yalnızca panele düşer
  if (m.kanal === "whatsapp" && evolutionMu(m) && (await sohbetSessizMi(kisiAnahtari(m)))) {
    await mesajIsle(m, { ekipIletebilir: false, sessiz: true });
    return;
  }
  const { olay, plan } = await mesajIsle(m, { ekipIletebilir: true });
  const bagli = bagliKanallar()[m.kanal];
  const yazGecikme = (t) => (m.kanal === "whatsapp" && evolutionMu(m) ? yaziyorSuresi(t) : 0);
  if (plan.cevap) {
    if (!bagli) return;
    try { await gonder(m, plan.cevap, { gecikme: yazGecikme(plan.cevap) }); await botCevabiKapat(olay.id, plan.cevap); }
    catch (e) { console.error("Otomatik cevap gönderilemedi, mesaj panelde bekliyor:", e.message); }
    return;
  }
  if (plan.bekletme && bagli) await gonder(m, plan.bekletme, { gecikme: yazGecikme(plan.bekletme) }).catch((e) => console.error("Bekletme mesajı gönderilemedi:", e.message));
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
      const { veri, mime } = m.medya.evo ? await evoMedyaIndir(m.medya) : await waMedyaIndir(m.medya.id);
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
      for (const st of v.statuses || []) {
        if (st.status !== "failed") continue;
        console.error("WhatsApp mesajı teslim edilemedi:", JSON.stringify(st.errors || []));
        isler.push({ teslimHatasi: st });
      }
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
    if (m.teslimHatasi) { await teslimHatasiKaydet(m.teslimHatasi.id || "", { alici: m.teslimHatasi.recipient_id || "", hatalar: m.teslimHatasi.errors || [] }).catch(() => {}); continue; }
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

// ---------------- Evolution API webhook (messages.upsert) ----------------
// Evolution'da webhook adresi: {BOT_API}/api/evolution?anahtar={EVOLUTION_WEBHOOK_ANAHTARI}, olay: MESSAGES_UPSERT
const sarmal = (msg) => {
  let x = msg || {};
  for (let i = 0; i < 4; i++) {
    const ic = x.ephemeralMessage?.message || x.viewOnceMessage?.message || x.viewOnceMessageV2?.message || x.documentWithCaptionMessage?.message || x.editedMessage?.message;
    if (!ic) break; x = ic;
  }
  return x;
};
export function evoMesaji(veri, ornek) {
  const key = veri?.key || {};
  const jid = String(key.remoteJid || "");
  if (!jid || /@g\.us$|@broadcast$|@newsletter$|^status@/.test(jid)) return null;
  const msg = sarmal(veri.message);
  if (msg.protocolMessage || msg.reactionMessage || msg.senderKeyDistributionMessage && Object.keys(msg).length === 1) return null;
  // Yeni WhatsApp kimlikleri (@lid): gerçek numara ayrı alanda gelir
  const pn = [key.remoteJidAlt, key.senderPn, veri.senderPn].map((x) => String(x || "")).find((x) => /@s\.whatsapp\.net$/.test(x));
  const numaraJid = /@s\.whatsapp\.net$/.test(jid) ? jid : pn || "";
  const telefon = numaraJid ? numaraJid.split("@")[0].replace(/\D/g, "") : "";
  const tip = Object.keys(msg).find((k) => /Message$/.test(k)) || (msg.conversation != null ? "conversation" : "");
  const metin = msg.conversation || msg.extendedTextMessage?.text || msg.imageMessage?.caption || msg.documentMessage?.caption || msg.videoMessage?.caption
    || msg.buttonsResponseMessage?.selectedDisplayText || msg.templateButtonReplyMessage?.selectedDisplayText || msg.listResponseMessage?.title || "";
  const ctx = msg.extendedTextMessage?.contextInfo || msg.imageMessage?.contextInfo || msg.documentMessage?.contextInfo || veri.contextInfo || {};
  const dosya = msg.imageMessage || msg.documentMessage;
  const medya = dosya ? { evo: true, ornek, key: { id: key.id, remoteJid: jid, fromMe: !!key.fromMe }, mime: String(dosya.mimetype || "").split(";")[0].trim(), ad: dosya.fileName || "", base64: veri.message?.base64 || msg.base64 || "" } : null;
  return {
    mid: String(key.id || ""), kanal: "whatsapp", telefon, hedef: numaraJid ? "" : jid, ad: String(veri.pushName || "").slice(0, 80), metin: String(metin).trim(), medya,
    tip: tip === "conversation" || tip === "extendedTextMessage" ? "text" : tip.replace(/Message$/, ""), baglam: String(ctx.stanzaId || ""), hesap: ornek, benden: !!key.fromMe,
  };
}

// Personel dükkânın telefonundan bu müşteriye yazdı: bot o sohbette susar, bekleyen mesajları kapanır
async function personelYazdi(m) {
  const kisi = kisiAnahtari(m);
  if (!kisi) return;
  if (m.mid && (await gidenMi(`id:${m.mid}`))) return; // botun kendi mesajı
  if (m.metin && (await gidenMi(`${kisi}:${await metinOzeti(m.metin)}`))) return;
  const d = await durumGetir();
  if (C.ekipUyesi(d, m.telefon)) return; // ekibe yazılan mesaj müşteri sohbeti değildir
  await sohbetSustur(kisi, Math.max(5, Number(env("BOT_SUSMA_DK")) || 60));
  const bekleyen = (d.mesajlar || []).filter((x) => x.kanal === "whatsapp" && x.durum === "bekliyor" && kisiAnahtari(x) === kisi);
  for (const x of bekleyen) await olayEkle("mesaj.cevap", () => ({ id: x.id, metin: m.metin ? `(Telefondan) ${m.metin}` : "", yontem: "uygulama" }), null).catch(() => {});
}

export async function evolutionWebhook(req) {
  const sir = env("EVOLUTION_WEBHOOK_ANAHTARI");
  const verilen = new URL(req.url).searchParams.get("anahtar") || req.headers.get("x-webhook-anahtari") || "";
  if (sir.length < 16 || verilen.length !== sir.length || verilen !== sir) return new Response("Yetkisiz", { status: 401 });
  let g; try { g = await req.json(); } catch { return new Response("ok"); }
  const olayAdi = String(g.event || "").toLowerCase().replace(/_/g, ".");
  if (olayAdi && olayAdi !== "messages.upsert") return new Response("ok");
  const ornek = String(g.instance || g.instanceName || env("EVOLUTION_ORNEK") || "");
  const sube = eslemeOku("EVOLUTION_SUBELER")[ornek] || env("EVOLUTION_SUBE") || "";
  for (const veri of Array.isArray(g.data) ? g.data : g.data?.messages || [g.data]) {
    const m = evoMesaji(veri, ornek);
    if (!m || !m.mid) continue;
    try {
      if (!(await ilkKezMi(`evolution/${ornek}/${m.benden ? "ben/" : ""}${m.mid}`))) continue;
      if (m.benden) { await personelYazdi(m); continue; }
      if (!m.telefon && !m.hedef) continue;
      await isleVeCevapla({ ...m, sube });
    } catch (e) { console.error("Evolution mesajı işlenemedi:", e); }
  }
  return new Response("ok");
}
