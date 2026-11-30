import { test } from "node:test";
import assert from "node:assert/strict";
import { depoUreticiAyarla, depolariSifirla, tumOlaylar, geceYedegi, yedekListesi } from "../supabase/functions/_shared/depo.mjs";
import C from "../supabase/functions/_shared/cekirdek.mjs";

// Bellekte Netlify Blobs taklidi (onlyIfNew dahil); her çağrı gerçek ağ gibi biraz bekler
const veri = new Map();
const gecikme = () => new Promise((r) => setTimeout(r, Math.random() * 4));
depoUreticiAyarla((ad) => ({
  async get(k, o) { await gecikme(); const v = veri.get(ad + "|" + k); return v == null ? null : o?.type === "json" ? JSON.parse(v) : v; },
  async setJSON(k, v, o = {}) { await gecikme(); const kk = ad + "|" + k; if (o.onlyIfNew && veri.has(kk)) return { modified: false }; veri.set(kk, JSON.stringify(v)); return { modified: true, etag: "x" }; },
  async delete(k) { await gecikme(); veri.delete(ad + "|" + k); },
  async list({ prefix = "" } = {}) { await gecikme(); return { blobs: [...veri.keys()].filter((k) => k.startsWith(ad + "|" + prefix)).map((k) => ({ key: k.slice(ad.length + 1), etag: "x" })) }; },
}));
process.env.KURULUM_KODU = "kod-123";
const { istekIsle: api } = await import("../supabase/functions/_shared/uygulama.mjs");

async function cagir(yol, { method = "GET", govde, oturum, basliklar = {} } = {}) {
  const r = await api(new Request("https://site.test" + yol, { method, headers: { "content-type": "application/json", ...(oturum ? { authorization: "Bearer " + oturum } : {}), ...basliklar }, body: govde ? JSON.stringify(govde) : undefined }));
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  return { status: r.status, j };
}

let yon, yonId, per, perId;

test("kurulum öncesi sağlık", async () => {
  const r = await cagir("/api/saglik");
  assert.equal(r.status, 200); assert.equal(r.j.ok, true); assert.equal(r.j.kurulum, false); assert.equal(r.j.kurulumKoduGerekli, true);
});

test("kurulum kodu olmadan kurulum yapılamaz", async () => {
  const r = await cagir("/api/kurulum", { method: "POST", govde: { magazaAd: "X", subeler: [{ ad: "Pendik" }], yoneticiAd: "Kötü", pin: "1234", kurulumKodu: "yanlis" } });
  assert.equal(r.status, 403);
});

test("kurulum", async () => {
  const r = await cagir("/api/kurulum", { method: "POST", govde: { magazaAd: "Bizim Telefoncu", subeler: [{ ad: "Pendik" }, { ad: "Tuzla" }], yoneticiAd: "Ömer", pin: "4321", kurulumKodu: "kod-123" } });
  assert.equal(r.status, 200, JSON.stringify(r.j)); yon = r.j.oturum; yonId = r.j.kullanici.id;
  assert.equal(r.j.kullanici.rol, "yonetici");
  const iki = await cagir("/api/kurulum", { method: "POST", govde: { magazaAd: "X", subeler: [{ ad: "A" }], yoneticiAd: "B", pin: "1111", kurulumKodu: "kod-123" } });
  assert.equal(iki.status, 400);
});

test("personel ekleme, PIN sunucuda özetlenir ve sızmaz", async () => {
  const d0 = (await cagir("/api/durum", { oturum: yon })).j.durum;
  const subeId = Object.keys(d0.subeler)[1];
  const r = await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "personel.kaydet", veri: { personel: { id: "p-furkan", ad: "Furkan", rol: "personel", subeId, pin: "1111", pinOzet: "saldirgan" } } } });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.notEqual(r.j.olay.veri.personel.pinOzet, "saldirgan");
  const d = (await cagir("/api/durum", { oturum: yon })).j.durum;
  assert.equal(d.personel["p-furkan"].pinOzet, undefined);
  const s = await cagir("/api/saglik");
  assert.deepEqual(s.j.personel.map((p) => p.ad).sort(), ["Furkan Bey", "Ömer Bey"]);
});

test("giriş, hatalı PIN kilidi", async () => {
  assert.equal((await cagir("/api/giris", { method: "POST", govde: { personelId: "p-furkan", pin: "9999" } })).status, 401);
  const r = await cagir("/api/giris", { method: "POST", govde: { personelId: "p-furkan", pin: "1111" } });
  assert.equal(r.status, 200); per = r.j.oturum; perId = r.j.kullanici.id;
  for (let i = 0; i < 6; i++) await cagir("/api/giris", { method: "POST", govde: { personelId: "p-furkan", pin: "0000" } });
  const k = await cagir("/api/giris", { method: "POST", govde: { personelId: "p-furkan", pin: "1111" } });
  assert.equal(k.status, 429, "6 hatadan sonra doğru PIN de kilitli olmalı");
});

test("oturumsuz ve yetkisiz işlemler reddedilir", async () => {
  assert.equal((await cagir("/api/durum")).status, 401);
  assert.equal((await cagir("/api/durum", { oturum: "a".repeat(64) })).status, 401);
  const r = await cagir("/api/olay", { method: "POST", oturum: per, govde: { tip: "ayar.kaydet", veri: { ayar: { garantiGun: 5 } } } });
  assert.equal(r.status, 400); assert.match(r.j.hata, /yetki/i);
  assert.equal((await cagir("/api/yedek", { oturum: per })).status, 403);
});

test("aynı anda 40 işlem: hiçbiri kaybolmaz, sıra boşluksuz", async () => {
  const d0 = (await cagir("/api/durum", { oturum: yon })).j.durum;
  const once = d0.v;
  const subeId = Object.keys(d0.subeler)[0];
  const sonuc = await Promise.all(Array.from({ length: 40 }, (_, i) => cagir("/api/olay", { method: "POST", oturum: i % 2 ? yon : per, govde: { tip: "kasa.hareket", veri: { subeId, tur: "cikis", yontem: "nakit", tutar: 10 + i, kategori: "Yemek", aciklama: "test " + i } } })));
  for (const r of sonuc) assert.equal(r.status, 200, JSON.stringify(r.j));
  const olaylar = await tumOlaylar();
  assert.equal(olaylar.length, once + 40);
  const d = (await cagir("/api/durum", { oturum: yon })).j.durum;
  const aciklamalar = new Set(d.kasa.filter((k) => k.aciklama.startsWith("test ")).map((k) => k.aciklama));
  assert.equal(aciklamalar.size, 40);
  assert.equal(d.hatalar.length, 0);
});

test("artımlı eşitleme yalnızca yeni olayları verir", async () => {
  const d = (await cagir("/api/durum", { oturum: per })).j.durum;
  const subeId = Object.keys(d.subeler)[0];
  await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "kasa.hareket", veri: { subeId, tur: "cikis", yontem: "nakit", tutar: 5, kategori: "Yemek", aciklama: "çay" } } });
  const r = await cagir(`/api/durum?v=${d.v}&k=${encodeURIComponent(d.sonAnahtar)}`, { oturum: per });
  assert.equal(r.j.tam, undefined); assert.equal(r.j.olaylar.length, 1);
  const istemci = C.klon(d); for (const o of r.j.olaylar) C.uygula(istemci, o);
  const sunucu = (await cagir("/api/durum", { oturum: per })).j.durum;
  assert.deepEqual(istemci.kasa, sunucu.kasa);
  const yanlis = await cagir(`/api/durum?v=${d.v}&k=bozuk`, { oturum: per });
  assert.equal(yanlis.j.tam, true);
});

test("özet silinse bile durum olaylardan aynen kurulur", async () => {
  const once = (await cagir("/api/durum", { oturum: yon })).j.durum;
  for (const k of [...veri.keys()]) if (k.startsWith("durum|")) veri.delete(k);
  depolariSifirla();
  const sonra = (await cagir("/api/durum", { oturum: yon })).j.durum;
  assert.deepEqual(sonra, once);
});

test("yedek indir ve boş siteye geri yükle", async () => {
  const y = await cagir("/api/yedek", { oturum: yon });
  assert.equal(y.status, 200); assert.ok(y.j.olaylar.length > 40);
  const once = (await cagir("/api/durum", { oturum: yon })).j.durum;
  assert.equal((await cagir("/api/geri-yukle", { method: "POST", govde: { olaylar: y.j.olaylar }, basliklar: { "x-kurulum-kodu": "kod-123" } })).status, 400, "dolu siteye yüklenmemeli");
  const yedekKopya = new Map(veri); veri.clear(); depolariSifirla();
  const r = await cagir("/api/geri-yukle", { method: "POST", govde: { olaylar: y.j.olaylar }, basliklar: { "x-kurulum-kodu": "kod-123" } });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  for (const [k, v] of yedekKopya) if (k.startsWith("oturumlar|")) veri.set(k, v);
  const sonra = (await cagir("/api/durum", { oturum: yon })).j.durum;
  assert.deepEqual(sonra.kasa, once.kasa); assert.equal(sonra.v, once.v);
});

test("gece yedeği", async () => {
  const r = await geceYedegi();
  assert.ok(r.v > 40);
  assert.equal((await yedekListesi()).length, 1);
});

test("stok API ve mesaj botu", async () => {
  await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "api.anahtar", veri: {} } });
  const d = (await cagir("/api/durum", { oturum: yon })).j.durum;
  const anahtar = d.ayar.api.anahtar; assert.match(anahtar, /^bt_/);
  const pd = (await cagir("/api/durum", { oturum: per })).j.durum;
  assert.equal(pd.ayar.api.anahtar, "••••", "personel anahtarı görmemeli");
  assert.equal((await cagir("/api/stok")).status, 401);
  const s = await cagir("/api/stok?ara=13", { basliklar: { "x-api-anahtar": anahtar } });
  assert.equal(s.status, 200); assert.equal(s.j.magaza, "Bizim Telefoncu");
  const p = await cagir("/api/mesaj-gelen", { method: "POST", govde: { kanal: "web", telefon: "05321234567", metin: "son fiyat ne olur abi", sube: "Pendik" }, basliklar: { "x-api-anahtar": anahtar } });
  assert.equal(p.j.tur, "cevap"); assert.match(p.j.cevap, /güncel piyasa fiyatlarıdır efendim/);
  const m = await cagir("/api/mesaj-gelen", { method: "POST", govde: { kanal: "web", telefon: "05321234567", metin: "telefon çalışmıyor iade istiyorum", sube: "Pendik" }, basliklar: { "x-api-anahtar": anahtar } });
  assert.equal(m.status, 200); assert.equal(m.j.tur, "devret"); assert.match(m.j.cevap, /Anlayışınız için/);
  const dd = (await cagir("/api/durum", { oturum: yon })).j.durum;
  assert.equal(dd.mesajlar.at(-1).durum, "bekliyor");
});

test("akıllı asistan: talep kaydı, iade, yapay zekâ anahtarsız", async () => {
  const durum = async () => (await cagir("/api/durum", { oturum: yon })).j.durum;
  let d = await durum();
  const anahtar = d.ayar.api.anahtar;
  await cagir("/api/mesaj-gelen", { method: "POST", govde: { kanal: "instagram", kullanici: "deneme", metin: "iphone 15 pro max 256 var mı", sube: "Pendik" }, basliklar: { "x-api-anahtar": anahtar } });
  d = await durum();
  assert.ok(d.talepler.some((t) => t.model === "iPhone 15 Pro Max" && t.kanal === "instagram" && t.vardi === false), "talep kaydı");
  // alım → satış → kısmi iade
  const pen = Object.values(d.subeler).find((s) => s.ad === "Pendik").id;
  const a = await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "alim.kaydet", veri: { alim: { tur: "acilis", subeId: pen }, cihazlar: [{ id: "c-iade", model: "iPhone 13", hafiza: "128 GB", renk: "Siyah (Gece Yarısı)", durum: "ikinciel", kozmetik: 9, imei: "353456141120128", alis: 20000, etiket: 25000 }] } } });
  assert.equal(a.status, 200, JSON.stringify(a.j));
  const st = await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "satis.kaydet", veri: { satis: { id: "s-iade", subeId: pen, kalemler: [{ tip: "cihaz", cihazId: "c-iade", fiyat: 25000 }], odemeler: [{ yontem: "nakit", tutar: 25000 }] } } } });
  assert.equal(st.status, 200, JSON.stringify(st.j));
  const iade = await cagir("/api/olay", { method: "POST", oturum: yon, govde: { tip: "satis.iade", veri: { id: "s-iade", kalemler: [{ i: 0 }], yontem: "nakit", neden: "test" } } });
  assert.equal(iade.status, 200, JSON.stringify(iade.j));
  d = await durum();
  assert.equal(d.cihazlar["c-iade"].stok, "stokta");
  const s = await cagir("/api/saglik"); assert.equal(s.j.yz, false);
  const yz = await cagir("/api/yz/asistan", { method: "POST", oturum: yon, govde: { soru: "selam" } });
  assert.equal(yz.status, 400, "anahtar yoksa yapay zekâ reddedilir");
});

test("Supabase yolu, CORS ve otomatik yedek anahtarı", async () => {
  process.env.IZINLI_KOKEN = "https://kullanici.github.io";
  process.env.YEDEK_ANAHTARI = "y".repeat(32);
  const on = await api(new Request("https://x.supabase.co/functions/v1/api/saglik", { method: "OPTIONS", headers: { origin: "https://kullanici.github.io" } }));
  assert.equal(on.status, 204); assert.equal(on.headers.get("access-control-allow-origin"), "https://kullanici.github.io");
  const yabanci = await api(new Request("https://x.supabase.co/api/saglik", { headers: { origin: "https://kotu.example" } }));
  assert.equal(yabanci.headers.get("access-control-allow-origin"), null);
  const s = await api(new Request("https://x.supabase.co/api/saglik", { headers: { origin: "https://kullanici.github.io" } }));
  assert.equal(s.status, 200); assert.equal((await s.json()).ok, true);
  assert.equal((await cagir("/api/yedek", { basliklar: { "x-yedek-anahtari": "yanlis".padEnd(32, "x") } })).status, 401);
  const y = await cagir("/api/yedek", { basliklar: { "x-yedek-anahtari": "y".repeat(32) } });
  assert.equal(y.status, 200); assert.ok(y.j.olaylar.length > 40);
  assert.equal((await cagir("/api/gece-yedegi", { method: "POST", basliklar: { "x-yedek-anahtari": "y".repeat(32) } })).status, 200);
});
