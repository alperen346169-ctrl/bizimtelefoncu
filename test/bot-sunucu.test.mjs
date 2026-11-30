// Mesaj asistanı sunucu akışı: WhatsApp webhook → ekibe sor → ekip cevabı → müşteriye ilet, dosyadan stok
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { depoUreticiAyarla } from "../supabase/functions/_shared/depo.mjs";

const veri = new Map();
depoUreticiAyarla((ad) => ({
  async get(k, o) { const v = veri.get(ad + "|" + k); return v == null ? null : o?.type === "json" ? JSON.parse(v) : v; },
  async setJSON(k, v, o = {}) { const kk = ad + "|" + k; if (o.onlyIfNew && veri.has(kk)) return { modified: false }; veri.set(kk, JSON.stringify(v)); return { modified: true }; },
  async delete(k) { veri.delete(ad + "|" + k); },
  async list({ prefix = "" } = {}) { return { blobs: [...veri.keys()].filter((k) => k.startsWith(ad + "|" + prefix)).map((k) => ({ key: k.slice(ad.length + 1) })) }; },
}));
Object.assign(process.env, { KURULUM_KODU: "kod-1", WA_TOKEN: "test-anahtar", WA_SUBELER: "111:Kadıköy", META_DOGRULAMA: "dogrula" });
delete process.env.ANTHROPIC_API_KEY;

// Meta Graph API taklidi: giden mesajları kaydeder
const giden = [];
let medya = null, kapaliPencere = new Set(), sayac = 0;
const yzIstekleri = [];
globalThis.fetch = async (url, o = {}) => {
  const u = String(url);
  if (u.includes("graph.facebook.com") && u.endsWith("/messages")) {
    const b = JSON.parse(o.body);
    giden.push(b);
    if (b.type === "text" && kapaliPencere.has(b.to)) return new Response(JSON.stringify({ error: { message: "Re-engagement message", code: 131047 } }), { status: 400 });
    return Response.json({ messages: [{ id: "wamid.giden" + ++sayac }] });
  }
  if (u.includes("graph.facebook.com/v21.0/medya-1")) return Response.json({ url: "https://lookaside.test/dosya", mime_type: medya.mime, file_size: medya.veri.length });
  if (u === "https://lookaside.test/dosya") return new Response(medya.veri);
  if (u === "https://api.anthropic.com/v1/messages") {
    const b = JSON.parse(o.body);
    yzIstekleri.push(b);
    const metin = b.system.includes("stok listesini okuyorsun")
      ? JSON.stringify({ tur: "liste", kayitlar: [{ model: "iPhone 15 Pro", hafiza: "256 GB", renk: "Natürel Titanyum", durum: "ikinciel", pil: 90, fiyat: 52000, adet: 1 }, { model: "iPhone 13", hafiza: "128 GB", renk: "Pembe", fiyat: 23500 }, { model: "iPhone 12 Pro", hafiza: "128 GB", fiyat: 18000, adet: 0 }, { model: "iPhone 11", hafiza: "64 GB", fiyat: 10500 }] })
      : "Merhabalar efendim 😊 Son fiyatımız 31.500 TL; mağazamıza buyurun, yüz yüze konuşalım 🙏";
    return Response.json({ content: [{ type: "text", text: metin }] });
  }
  throw new Error("beklenmeyen istek: " + u);
};
const { istekIsle: api } = await import("../supabase/functions/_shared/uygulama.mjs");

async function cagir(yol, { method = "GET", govde, oturum } = {}) {
  const r = await api(new Request("https://site.test" + yol, { method, headers: { "content-type": "application/json", ...(oturum ? { authorization: "Bearer " + oturum } : {}) }, body: govde ? JSON.stringify(govde) : undefined }));
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  return { status: r.status, j };
}
let mid = 0;
const wa = (from, mesaj) => cagir("/api/meta", { method: "POST", govde: { object: "whatsapp_business_account", entry: [{ changes: [{ value: { metadata: { phone_number_id: "111" }, contacts: [{ wa_id: from, profile: { name: "Ahmet" } }], messages: [{ id: "wamid.gelen" + ++mid, from, ...mesaj }] } }] }] } });
const yazi = (from, body, baglam) => wa(from, { type: "text", text: { body }, ...(baglam ? { context: { id: baglam } } : {}) });
const EKIP = "905321112233", MUSTERI = "905551234567";
let yon, durum;
const guncel = async () => (durum = (await cagir("/api/durum", { oturum: yon })).j.durum);
const sonGiden = (to) => giden.filter((g) => g.to === to).at(-1);

test("kurulum ve mesaj asistanı ayarı", async () => {
  const r = await cagir("/api/kurulum", { method: "POST", govde: { magazaAd: "Örnek Telefoncu", subeler: [{ ad: "Kadıköy" }], yoneticiAd: "Ali", pin: "1234", kurulumKodu: "kod-1" } });
  assert.equal(r.status, 200, JSON.stringify(r.j)); yon = r.j.oturum;
  await guncel();
  const subeId = Object.keys(durum.subeler)[0];
  const a = await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "ayar.kaydet", veri: { ayar: { bot: { panel: "mesaj", ekip: [{ ad: "Mehmet", telefon: "0532 111 22 33", subeId }] } } } } });
  assert.equal(a.status, 200, JSON.stringify(a.j));
});

test("bot bilmiyor: müşteriye 'bakıp dönüyorum', ekibe #1 soru gider", async () => {
  await yazi(MUSTERI, "13 pro 256 var mı fiyatı ne");
  assert.match(sonGiden(MUSTERI).text.body, /kontrol edip size dönüyorum/);
  const soru = sonGiden(EKIP);
  assert.match(soru.text.body, /#1/); assert.match(soru.text.body, /iPhone 13 Pro 256 GB/);
  await guncel();
  const m = durum.mesajlar.at(-1);
  assert.equal(m.ekip.no, 1); assert.equal(m.durum, "bekliyor"); assert.equal(m.ekip.mesajIdleri.length, 1); assert.equal(m.ekip.kime, 1);
});

test("ekip 'Yanıtla' ile cevaplar: müşteriye fiyatlı cevap gider, bot öğrenir", async () => {
  await guncel();
  const baglam = durum.mesajlar.at(-1).ekip.mesajIdleri[0];
  await yazi(EKIP, "var 32500 mavi pil 89 değişen yok", baglam);
  assert.match(sonGiden(MUSTERI).text.body, /32\.500/);
  assert.doesNotMatch(sonGiden(MUSTERI).text.body, /değişen parça yok/); assert.match(sonGiden(MUSTERI).text.body, /🔵 Mavi/);
  assert.match(sonGiden(EKIP).text.body, /#1 müşteriye gönderildi/);
  await guncel();
  const m = durum.mesajlar.find((x) => x.ekip?.no === 1);
  assert.equal(m.durum, "cevaplandi"); assert.equal(m.yanit.yontem, "ekip"); assert.equal(m.yanit.kim, "Mehmet Bey");
  assert.equal(Object.values(durum.vitrin).filter((x) => x.kaynak === "ekip" && x.fiyat === 32500).length, 1);
});

test("başka müşteri aynısını sorar: bot anında cevaplar, ekibe gitmez", async () => {
  const once = giden.filter((g) => g.to === EKIP).length;
  await yazi("905559998877", "iphone 13 pro 256 kaç para");
  assert.match(sonGiden("905559998877").text.body, /32\.500/);
  assert.equal(giden.filter((g) => g.to === EKIP).length, once);
  await guncel();
  assert.equal(durum.mesajlar.at(-1).durum, "cevaplandi");
});

test("aynı webhook iki kez gelirse bir kez işlenir", async () => {
  const govde = { object: "whatsapp_business_account", entry: [{ changes: [{ value: { metadata: { phone_number_id: "111" }, messages: [{ id: "wamid.tekrar", from: "905550000001", type: "text", text: { body: "merhaba" } }] } }] }] };
  const n = giden.length;
  await cagir("/api/meta", { method: "POST", govde }); await cagir("/api/meta", { method: "POST", govde });
  assert.equal(giden.length, n + 1);
});

test("ekip komutları: geldi, stok, satıldı", async () => {
  await yazi(EKIP, "geldi 14 128 siyah pil 92 28000");
  assert.match(sonGiden(EKIP).text.body, /Stoğa ekledim/);
  await yazi("905550000002", "14 128 var mı");
  assert.match(sonGiden("905550000002").text.body, /28\.000/);
  await yazi(EKIP, "stok");
  assert.match(sonGiden(EKIP).text.body, /Botun bildiği stok/);
  await yazi(EKIP, "satıldı 14 siyah");
  assert.match(sonGiden(EKIP).text.body, /düştüm/);
});

test("Excel stok listesi WhatsApp'tan atılır: bot okur, eski listeyi değiştirir", async () => {
  medya = { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", veri: readFileSync(new URL("./ornek/stok.xlsx", import.meta.url)) };
  await wa(EKIP, { type: "document", document: { id: "medya-1", mime_type: medya.mime, filename: "stok.xlsx" } });
  assert.match(sonGiden(EKIP).text.body, /5 cihaz okudum/);
  await guncel();
  assert.equal(Object.values(durum.vitrin).filter((x) => x.kaynak === "liste").length, 4);
  await yazi("905550000003", "14 pro max var mı");
  assert.match(sonGiden("905550000003").text.body, /43\.000/);
});

test("fotoğraf geldi ama yapay zekâ bağlı değil: ekibe nasıl göndereceği söylenir", async () => {
  medya = { mime: "image/jpeg", veri: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]) };
  await wa(EKIP, { type: "image", image: { id: "medya-1", mime_type: "image/jpeg" } });
  assert.match(sonGiden(EKIP).text.body, /yapay zekâ bağlantısı gerekiyor/);
});

test("şikâyet ekibe iletilir, müşteriye bilgi gider; 24 saat penceresi kapalıysa şablonla gider", async () => {
  process.env.WA_EKIP_SABLON = "musteri_sorusu";
  kapaliPencere.add(EKIP);
  await yazi("905550000004", "aldığım 13 pro çalışmıyor iade etmek istiyorum");
  assert.match(sonGiden("905550000004").text.body, /Anlayışınız için çok teşekkür ederim efendim/);
  const s = sonGiden(EKIP);
  assert.equal(s.type, "template"); assert.equal(s.template.name, "musteri_sorusu");
  assert.equal(s.template.components[0].parameters.length, 2);
  assert.ok(!/\n/.test(s.template.components[0].parameters[1].text), "şablon parametresinde satır sonu olmamalı");
  kapaliPencere.clear();
  await guncel();
  const m = durum.mesajlar.at(-1);
  assert.equal(m.ekip.tur, "devret"); assert.equal(m.ekip.kime, 1);
  await yazi(EKIP, `#${m.ekip.no} 31.500 son, gelsin konuşalım`);
  assert.equal(sonGiden("905550000004").text.body, "Efendim, 31.500 son, gelsin konuşalım");
});

test("pazarlık panele düşmez: sabit nazik cevap; teknik servis künye ile yönlendirilir", async () => {
  await yazi("905550000007", "son fiyat ne olur 13 pro");
  assert.match(sonGiden("905550000007").text.body, /Fiyatlarımız güncel piyasa fiyatlarıdır efendim/);
  await guncel();
  assert.equal(durum.mesajlar.at(-1).ekip, undefined);
  await yazi("905550000007", "ekran değişimi yapıyor musunuz");
  // Tek şube (Kadıköy) var, servis şubesi (Tuzla) yok: eski gibi ekibe gider ve müşteriye 2. kez bilgi mesajı
  assert.match(sonGiden("905550000007").text.body, /Anlayışınız için|ilettim/);
});

test("ekip numarası olmayan müşteri mesajı komut sayılmaz", async () => {
  await yazi("905550000005", "stok");
  await guncel();
  assert.equal(durum.mesajlar.at(-1).telefon, "905550000005");
});

test("sağlık ve web formu", async () => {
  const s = await cagir("/api/saglik");
  assert.equal(s.j.bot.ekipSablon, true);
  delete process.env.WA_EKIP_SABLON;
});

test("yapay zekâ bağlıyken: stok ekranı fotoğrafı okunur, serbest cevap nazikleştirilir", async () => {
  process.env.ANTHROPIC_API_KEY = "test-yz";
  medya = { mime: "image/jpeg", veri: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 9, 9, 9]) };
  await wa(EKIP, { type: "image", image: { id: "medya-1", mime_type: "image/jpeg", caption: "sabah listesi" } });
  assert.match(sonGiden(EKIP).text.body, /3 cihaz okudum/);
  const istek = yzIstekleri.at(-1);
  assert.equal(istek.messages[0].content[0].type, "image");
  assert.match(istek.messages[0].content[1].text, /sabah listesi/);
  await guncel();
  assert.ok(Object.values(durum.vitrin).some((x) => x.model === "iPhone 15 Pro" && x.renk === "Gri (Natürel Titanyum)" && x.pil === 90));
  await yazi("905550000006", "aldığım 15 pro bozuldu");
  await guncel();
  const m = durum.mesajlar.at(-1);
  await yazi(EKIP, `#${m.ekip.no} 31.500 son gelsin konuşalım`);
  assert.match(sonGiden("905550000006").text.body, /Son fiyatımız 31\.500 TL/);
  assert.match(sonGiden(EKIP).text.body, /Son fiyatımız 31\.500/);
  await guncel();
  assert.equal(durum.mesajlar.find((x) => x.id === m.id).yanit.ham, "31.500 son gelsin konuşalım");
  delete process.env.ANTHROPIC_API_KEY;
});

test("panelden fotoğraf okuma ve Instagram'dan stok", async () => {
  process.env.ANTHROPIC_API_KEY = "test-yz";
  const r = await cagir("/api/yz/stok", { method: "POST", oturum: yon, govde: { dosya: "data:image/png;base64,iVBORw0KGgo=" } });
  assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(r.j.kayitlar.length, 3);
  assert.equal((await cagir("/api/yz/stok", { method: "POST", oturum: yon, govde: { dosya: "data:text/html;base64,PGI+" } })).status, 400);
  delete process.env.ANTHROPIC_API_KEY;
  const i = await cagir("/api/bot/instagram", { method: "POST", oturum: yon, govde: {} });
  assert.match(i.j.mesaj, /Instagram bağlı değil/);
});

test("stok programından otomatik okuma: anahtarla kabul, aynı liste tekrar yazılmaz, yarım okuma reddedilir", async () => {
  process.env.STOK_AKTARIM_ANAHTARI = "a".repeat(30);
  const gonder = (satirlar, anahtar = "a".repeat(30)) => api(new Request("https://site.test/api/stok-aktar", { method: "POST", headers: { "content-type": "application/json", "x-stok-anahtari": anahtar }, body: JSON.stringify({ program: "WinGSM", satirlar }) })).then(async (r) => ({ status: r.status, j: await r.json() }));
  const baslik = ["Stok Kodu", "Ürün Adı", "GB", "Renk", "Pil", "Alış Fiyatı", "Satış Fiyatı"];
  const liste = Array.from({ length: 12 }, (_, i) => [`ST${i}`, i % 2 ? "iPhone 15 Pro" : "iPhone 13", i % 2 ? "256" : "128", "Siyah", "%90", "20.000", `${30000 + i * 100} TL`]);
  assert.equal((await gonder([baslik, ...liste], "yanlis")).status, 401);
  let r = await gonder([baslik, ...liste]);
  assert.equal(r.status, 200); assert.equal(r.j.adet, 12);
  await guncel();
  const kayit = Object.values(durum.vitrin).find((x) => x.model === "iPhone 15 Pro");
  assert.equal(kayit.fiyat, 30100, "alış değil satış fiyatı"); assert.equal(kayit.kim, "WinGSM (otomatik)");
  assert.equal((await gonder([baslik, ...liste])).j.degismedi, true);
  assert.equal((await gonder([baslik, ...liste.slice(0, 2)])).status, 409);
  assert.equal((await gonder([["boş"]])).status, 422);
  await yazi("905550000077", "15 pro 256 var mı");
  assert.match(sonGiden("905550000077").text.body, /30\.100/);
});
