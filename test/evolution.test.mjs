// Evolution API (QR ile bağlı dükkân numarası) üzerinden WhatsApp akışı:
// karşılama, dükkân kuralları, ekibe sor-öğren, personel telefondan yazınca botun susması, yapay zekâ cevabı ve denetimi.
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
const SIR = "evo-webhook-sirri-1234567890";
Object.assign(process.env, { KURULUM_KODU: "kod-1", EVOLUTION_URL: "https://evo.test/", EVOLUTION_ANAHTAR: "evo-anahtar", EVOLUTION_ORNEK: "pendik", EVOLUTION_SUBELER: "pendik:Pendik,tuzla:Tuzla", EVOLUTION_WEBHOOK_ANAHTARI: SIR, EVOLUTION_GECIKME_MS: "1500" });
for (const k of ["WA_TOKEN", "ANTHROPIC_API_KEY", "WA_EKIP_SABLON"]) delete process.env[k];

const giden = []; let sayac = 0;
const yz = { istekler: [], cevap: null };
const xlsx = readFileSync(new URL("./ornek/stok.xlsx", import.meta.url));
globalThis.fetch = async (url, o = {}) => {
  const u = String(url);
  if (u.startsWith("https://evo.test/message/sendText/")) {
    assert.equal(o.headers.apikey, "evo-anahtar");
    const b = JSON.parse(o.body);
    giden.push({ ornek: decodeURIComponent(u.split("/").pop()), ...b });
    return Response.json({ key: { id: "EVO" + ++sayac, remoteJid: b.number + "@s.whatsapp.net", fromMe: true }, status: "PENDING" });
  }
  if (u.startsWith("https://evo.test/chat/getBase64FromMediaMessage/")) return Response.json({ base64: xlsx.toString("base64"), mimetype: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  if (u === "https://api.anthropic.com/v1/messages") {
    const b = JSON.parse(o.body); yz.istekler.push(b);
    return Response.json({ content: [{ type: "text", text: typeof yz.cevap === "function" ? yz.cevap(b) : yz.cevap }] });
  }
  throw new Error("beklenmeyen istek: " + u);
};
const { istekIsle: api } = await import("../supabase/functions/_shared/uygulama.mjs");
const { default: C } = await import("../supabase/functions/_shared/cekirdek.mjs");
const { yzCevapDenetle, tutarlar } = C;

async function cagir(yol, { method = "GET", govde, oturum } = {}) {
  const r = await api(new Request("https://site.test" + yol, { method, headers: { "content-type": "application/json", ...(oturum ? { authorization: "Bearer " + oturum } : {}) }, body: govde ? JSON.stringify(govde) : undefined }));
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  return { status: r.status, j };
}
let mid = 0;
const evo = (numara, message, { fromMe = false, ornek = "pendik", jid, ek = {} } = {}) => cagir(`/api/evolution?anahtar=${SIR}`, { method: "POST", govde: {
  event: "messages.upsert", instance: ornek,
  data: { key: { remoteJid: jid || numara + "@s.whatsapp.net", fromMe, id: "GELEN" + ++mid, ...ek.key }, pushName: "Ahmet", message, messageType: Object.keys(message)[0], ...ek.data } } });
const yazi = (numara, text, o) => evo(numara, { conversation: text }, o);
const yanitla = (numara, text, stanzaId) => evo(numara, { extendedTextMessage: { text, contextInfo: { stanzaId } } });
const EKIP = "905321112233";
let yon, durum;
const guncel = async () => (durum = (await cagir("/api/durum", { oturum: yon })).j.durum);
const son = (numara) => giden.filter((g) => g.number === numara).at(-1);
const sayi = (numara) => giden.filter((g) => g.number === numara).length;

test("kurulum: Pendik + Tuzla, mesaj asistanı, ekip numarası", async () => {
  const r = await cagir("/api/kurulum", { method: "POST", govde: { magazaAd: "Bizim Telefoncu", subeler: [{ ad: "Pendik" }, { ad: "Tuzla" }], yoneticiAd: "Ömer", pin: "1234", kurulumKodu: "kod-1" } });
  assert.equal(r.status, 200, JSON.stringify(r.j)); yon = r.j.oturum;
  await guncel();
  const [pendik, tuzla] = Object.values(durum.subeler).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "sube.kaydet", veri: { sube: { ...tuzla, adres: "Postane Mah. İstasyon Cad. No:43, Tuzla", saat: "Pzt–Cmt 10:00–20:00", telefon: "05392445532" } } } });
  const a = await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "ayar.kaydet", veri: { ayar: { bot: { panel: "mesaj", ekip: [{ ad: "Furkan", telefon: "0532 111 22 33", subeId: pendik.id }] } } } } });
  assert.equal(a.status, 200, JSON.stringify(a.j));
  const s = await cagir("/api/saglik");
  assert.equal(s.j.kanallar.whatsapp, true); assert.equal(s.j.bot.evolution, true);
});

test("webhook anahtarı olmadan istek reddedilir; grup mesajı yok sayılır", async () => {
  const r = await cagir("/api/evolution?anahtar=yanlis", { method: "POST", govde: { event: "messages.upsert", data: {} } });
  assert.equal(r.status, 401);
  await yazi("905550000001", "merhaba", { jid: "120363000000@g.us" });
  assert.equal(giden.length, 0);
});

test("karşılama: yeni müşteriye Selin tanıtımı, yazıyor gecikmesiyle; tekrar selamda kısa karşılama", async () => {
  await yazi("905550000001", "merhaba");
  const g = son("905550000001");
  assert.equal(g.ornek, "pendik"); assert.equal(g.delay, 1500);
  assert.match(g.text, /^Merhabalar efendim, hoş geldiniz 🌷 Ben Selin, 7\/24 buradayım/);
  await yazi("905550000001", "sa");
  assert.match(son("905550000001").text, /^Aleyküm selam efendim, tekrar hoş geldiniz 🌷/);
});

test("pazarlık: sabit cevap, panele düşmez; teknik servis: Tuzla künyesi", async () => {
  await yazi("905550000002", "son fiyat ne olur");
  assert.equal(son("905550000002").text, "Fiyatlarımız güncel piyasa fiyatlarıdır efendim 🙏 Cihazı mağazamızda yakından görmenizi çok isteriz, ekip arkadaşlarımız sizi ağırlar 🌷 🙂");
  await yazi("905550000002", "ekran değişimi yapıyor musunuz", { ornek: "pendik" });
  const t = son("905550000002").text;
  assert.match(t, /yalnızca Tuzla mağazamızda/); assert.match(t, /İstasyon Cad/); assert.match(t, /çay\/kahve/);
  assert.doesNotMatch(t, /\d+\.\d{3}/, "servis fiyatı verilmemeli");
});

test("şikâyet: 1. teşekkür, 2. ilettim, 3. son bilgi, sonra sessiz; ekibe iletilir", async () => {
  const M = "905550000003";
  await yazi(M, "aldığım telefon çalışmıyor iade istiyorum");
  assert.match(son(M).text, /Anlayışınız için çok teşekkür ederim efendim/);
  assert.match(son(EKIP).text, /#\d+/);
  await yazi(M, "cevap verin artık bozuldu diyorum");
  assert.match(son(M).text, /^Mesajınızı ekip arkadaşıma ilettim efendim/);
  await yazi(M, "rezalet bir durum");
  assert.match(son(M).text, /^Mesajınız ekip arkadaşlarımıza ulaştı efendim/);
  const once = sayi(M);
  await yazi(M, "tüketici hakemine gideceğim");
  assert.equal(sayi(M), once, "4. kez müşteriye mesaj gitmemeli");
  await guncel();
  assert.match(durum.mesajlar.at(-1).neden, /4\. kez/);
});

test("ekipten komut ve Excel: Evolution'dan gelen dosya botun stoğuna yazılır", async () => {
  await yazi(EKIP, "geldi 13 pro 128 mavi 32500");
  assert.match(son(EKIP).text, /13 Pro/);
  assert.equal(son(EKIP).delay, undefined, "ekibe gecikmesiz gider");
  await evo(EKIP, { documentMessage: { fileName: "stok.xlsx", mimetype: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", caption: "" } });
  assert.match(son(EKIP).text, /cihaz|okudum|liste/i);
  await guncel();
  assert.ok(Object.values(durum.vitrin).length >= 2);
});

test("bilinmeyen stok: bekletme + ekibe soru; ekip 'Yanıtla' ile cevaplar, müşteriye iletilir", async () => {
  const M = "905550000004";
  await yazi(M, "14 pro max 256 var mı");
  assert.match(son(M).text, /kontrol edip size dönüyorum/);
  await guncel();
  const m = durum.mesajlar.at(-1);
  assert.equal(m.ekip.kime, 1);
  await yanitla(EKIP, "var 48000 siyah pil 90", m.ekip.mesajIdleri[0]);
  assert.match(son(M).text, /48\.000/);
});

test("botun kendi mesajının telefondaki yankısı botu susturmaz", async () => {
  const M = "905550000005";
  await yazi(M, "merhaba");
  await yazi(M, son(M).text, { fromMe: true });
  await yazi(M, "13 pro 128 var mı");
  assert.match(son(M).text, /32\.500/);
});

test("personel telefondan yazınca bot o sohbette susar, bekleyen mesaj kapanır", async () => {
  const M = "905550000006";
  await yazi(M, "telefonum bozuldu iade");
  await guncel();
  assert.equal(durum.mesajlar.at(-1).durum, "bekliyor");
  await yazi(M, "Merhaba ben Furkan, hemen ilgileniyorum", { fromMe: true });
  await guncel();
  assert.equal(durum.mesajlar.find((x) => x.telefon === M && x.metin.includes("bozuldu")).durum, "cevaplandi");
  const once = sayi(M);
  await yazi(M, "13 pro 128 var mı");
  assert.equal(sayi(M), once, "bot sessiz kalmalı");
  await guncel();
  assert.match(durum.mesajlar.at(-1).neden, /bot sessiz/);
  // Başka müşteri etkilenmez
  await yazi("905550000007", "13 pro 128 var mı");
  assert.match(son("905550000007").text, /32\.500/);
});

test("@lid kimliğiyle gelen mesajda gerçek numara kullanılır", async () => {
  await yazi("", "merhaba", { jid: "123456789012345@lid", ek: { key: { senderPn: "905550000008@s.whatsapp.net" } } });
  assert.match(son("905550000008").text, /hoş geldiniz/);
});

test("yapay zekâ: kural botunun anlamadığını cevaplar; denetimden geçmeyen cevap gönderilmez", async () => {
  process.env.ANTHROPIC_API_KEY = "test-yz";
  const M = "905550000009";
  yz.cevap = JSON.stringify({ tur: "cevap", metin: "Merhabalar efendim 🌷 Kızınız için 📱 iPhone 13 Pro 🔵 Mavi · 128 GB — *32.500 ₺* güzel bir seçenek olur 🙂" });
  await yazi(M, "kızıma doğum günü hediyesi almak istiyorum ne önerirsiniz");
  assert.match(son(M).text, /32\.500/);
  const istek = yz.istekler.at(-1);
  assert.equal(istek.model, "claude-haiku-5-5");
  assert.match(istek.system, /adın Selin/); assert.match(istek.system, /ekip arkadaşlarımız/);
  assert.match(istek.messages[0].content[0].text, /iPhone 13 Pro/);
  assert.doesNotMatch(istek.messages[0].content[0].text, /alış/i);
  // Listede olmayan fiyat: gönderilmez, panele düşer, müşteriye bilgi mesajı gider
  yz.cevap = JSON.stringify({ tur: "cevap", metin: "Efendim size 30.000 TL'ye bırakırız 🙂" });
  await yazi("905550000010", "kızıma doğum günü hediyesi almak istiyorum ne önerirsiniz");
  assert.match(son("905550000010").text, /Anlayışınız için/);
  await guncel();
  assert.match(durum.mesajlar.at(-1).neden, /Listede olmayan tutar/);
  // Yapay zekâ hata verirse kural botu devam eder
  yz.cevap = "bozuk";
  await yazi("905550000011", "kızıma doğum günü hediyesi almak istiyorum ne önerirsiniz");
  assert.match(son("905550000011").text, /Anlayışınız için/);
  delete process.env.ANTHROPIC_API_KEY;
});

test("yapay zekâ önce: stok sorusunu da yapay zekâ cevaplar; bilmediğini ekibe, şikâyeti panele bırakır", async () => {
  process.env.ANTHROPIC_API_KEY = "test-yz";
  yz.cevap = JSON.stringify({ tur: "cevap", metin: "Evet efendim 🌷 📱 iPhone 13 Pro 🔵 Mavi · 128 GB — *32.500 ₺* mevcut 🙂" });
  await yazi("905550000020", "13 pro 128 var mı");
  assert.equal(son("905550000020").text, "Evet efendim 🌷 📱 iPhone 13 Pro 🔵 Mavi · 128 GB — *32.500 ₺* mevcut 🙂");
  assert.match(yz.istekler.at(-1).messages[0].content[0].text, /MÜŞTERİNİN YENİ MESAJI: "13 pro 128 var mı"/);
  // Bilmediği cihaz: "bakıp dönüyorum" + ekibe soru
  yz.cevap = JSON.stringify({ tur: "stok", neden: "Listede yok", model: "iPhone 12 mini 64 GB" });
  await yazi("905550000021", "12 mini 64 lük var mı acaba");
  assert.match(son("905550000021").text, /kontrol edip size dönüyorum/);
  assert.match(son(EKIP).text, /iPhone 12 mini/);
  // Yapay zekâ emin değil: panele + ekibe, müşteriye teşekkür
  yz.cevap = JSON.stringify({ tur: "panel", neden: "Şikâyet" });
  await yazi("905550000022", "telefonda bir tuhaflık var");
  assert.match(son("905550000022").text, /Anlayışınız için/);
  // Yapay zekâ yanlış fiyat yazarsa kural botunun cevabı gider
  yz.cevap = JSON.stringify({ tur: "cevap", metin: "Efendim 13 Pro 128 GB 29.999 ₺ 🙂" });
  await yazi("905550000023", "13 pro 128 var mı");
  assert.match(son("905550000023").text, /32\.500/); assert.doesNotMatch(son("905550000023").text, /29\.999/);
  delete process.env.ANTHROPIC_API_KEY;
});

test("cevap denetimi: tutar, model ve söz kontrolü", () => {
  const o = { fiyatlar: new Set([32500]), modeller: new Set(["iphone 13 pro"]), musteriMetni: "14 pro ile 13 pro farkı ne" };
  assert.deepEqual(tutarlar("32.500 ₺ · 128 GB · pil %89 · 32 bin · 47500"), [32000, 32500, 47500]);
  assert.equal(yzCevapDenetle("Efendim 32.500 ₺", o).tamam, true);
  assert.equal(yzCevapDenetle("Efendim 31.000 ₺", o).tamam, false);
  assert.equal(yzCevapDenetle("Efendim iPhone 14 Pro daha yeni bir model 🙂", o).tamam, true, "müşterinin sorduğu model anılabilir");
  assert.equal(yzCevapDenetle("Efendim iPhone 15 Pro da var", o).tamam, false);
  assert.equal(yzCevapDenetle("Sizin için ayırtabiliriz efendim", o).tamam, false);
  assert.equal(yzCevapDenetle("Kargoyla gönderebiliriz efendim", o).tamam, false);
  assert.equal(yzCevapDenetle("Kargo ve il dışına gönderimimiz yok efendim 🙏", o).tamam, true);
  assert.equal(yzCevapDenetle("tamam", o).metin, "Efendim, tamam");
});
