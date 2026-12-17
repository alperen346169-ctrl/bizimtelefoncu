// =====================================================================
//  Kalıcı kayıt katmanı (anahtar-değer deposu: Supabase Postgres ya da Netlify Blobs)
//
//  Veri kaybolmasın diye tasarım:
//   1. Her işlem "olaylar" deposunda AYRI ve DEĞİŞMEZ bir kayıttır:
//      o/0000000001, o/0000000002, ... Kayıtlar yalnızca "onlyIfNew"
//      (yoksa oluştur) ile yazılır; hiçbir kayıt üzerine yazılmaz, silinmez.
//      Aynı anda iki kişi işlem yaparsa biri o sırayı alır, diğeri
//      güncel durumla yeniden dener; hiçbir işlem kaybolmaz ya da ezilmez.
//   2. "durum/anlik" yalnızca hız için tutulan bir özettir; bozulsa ya da
//      silinse bile tüm durum olaylardan baştan kurulur.
//   3. Gece yedeği (yedek-gece) her gün özetin bir kopyasını "yedekler"
//      deposuna tarih adıyla koyar ve eski yedekleri silmez.
// =====================================================================
import C from "./cekirdek.mjs";

// Platform depoyu başlangıçta tanıtır (depo-supabase.mjs ya da Netlify Blobs; testlerde bellek).
let depoUret = () => { throw new Error("Depo tanımlanmadı: depoUreticiAyarla çağrılmalı."); };
export function depoUreticiAyarla(f) { depoUret = f; onbellek = null; }
const depolar = {};
const depo = (ad) => (depolar[ad] ||= depoUret(ad));
export function depolariSifirla() { for (const k of Object.keys(depolar)) delete depolar[k]; onbellek = null; }

export const olayKey = (n) => "o/" + String(n).padStart(10, "0");

// Fonksiyon sıcakken durumu bellekte tutar; her istekte yalnızca yeni olaylara bakılır.
let onbellek = null; // { d }

function olayUygula(d, o) {
  try { C.uygula(d, o); }
  catch (e) { d.hatalar.push({ id: o.id, tip: o.tip, mesaj: e.message }); d.v += 1; d.sonAnahtar = o.id; }
}

async function anlikOku() {
  try {
    const a = await depo("durum").get("anlik", { type: "json" });
    if (a && a.durum && Number.isInteger(a.durum.v)) {
      // Özetin gerçekten olay kaydıyla uyuştuğunu doğrula
      if (a.durum.v === 0) return a.durum;
      const son = await depo("olaylar").get(olayKey(a.durum.v), { type: "json" });
      if (son && son.id === a.durum.sonAnahtar) return a.durum;
    }
  } catch (e) { console.error("Özet okunamadı, olaylardan kurulacak:", e); }
  return null;
}

export async function tumOlaylar() {
  const { blobs } = await depo("olaylar").list({ prefix: "o/" });
  const anahtarlar = blobs.map((b) => b.key).sort();
  const sonuc = new Array(anahtarlar.length);
  for (let i = 0; i < anahtarlar.length; i += 40) {
    const parca = anahtarlar.slice(i, i + 40);
    const okunan = await Promise.all(parca.map((k) => depo("olaylar").get(k, { type: "json" })));
    okunan.forEach((o, j) => { sonuc[i + j] = o; });
  }
  // Sıra boşluksuz olmalı: o/1 … o/N
  sonuc.forEach((o, i) => { if (!o || anahtarlar[i] !== olayKey(i + 1)) throw new Error(`Olay kaydında boşluk: ${anahtarlar[i]}`); });
  return sonuc;
}

async function sifirdanKur() {
  return C.yenidenKur(await tumOlaylar());
}

async function anlikYaz(d) {
  try { await depo("durum").setJSON("anlik", { yazildi: new Date().toISOString(), durum: d }); }
  catch (e) { console.error("Özet yazılamadı (veri güvende, yalnızca hız etkilenir):", e); }
}

// Aynı süreçte eşzamanlı istekler bellekteki durumu aynı anda değiştirmesin
let kilit = Promise.resolve();
function sirayla(f) { const p = kilit.then(f, f); kilit = p.catch(() => {}); return p; }

// Güncel durumu getirir (bellekteki kopyaya, yoksa özete, yoksa tüm olaylara dayanarak).
export function durumGetir() {
  return sirayla(async () => {
    let d = onbellek?.d;
    if (!d) d = (await anlikOku()) || (await sifirdanKur());
    const ilkV = d.v;
    for (;;) {
      const o = await depo("olaylar").get(olayKey(d.v + 1), { type: "json" });
      if (!o) break;
      olayUygula(d, o);
    }
    onbellek = { d };
    if (d.v - ilkV > 0 && d.v % 25 === 0) await anlikYaz(d);
    return C.klon(d);
  });
}

export async function olaylarArasi(bas, bit) {
  // bas < n <= bit
  const ks = []; for (let n = bas + 1; n <= bit; n++) ks.push(olayKey(n));
  const sonuc = [];
  for (let i = 0; i < ks.length; i += 40) sonuc.push(...(await Promise.all(ks.slice(i, i + 40).map((k) => depo("olaylar").get(k, { type: "json" })))));
  return sonuc;
}
export const olayOku = (n) => depo("olaylar").get(olayKey(n), { type: "json" });

// Yeni işlemi doğrular ve kalıcı olarak ekler. hazirla(d) veriyi güncel duruma göre hazırlar.
export async function olayEkle(tip, veriHazirla, u) {
  for (let deneme = 0; deneme < 12; deneme++) {
    const d = await durumGetir();
    const veri = await veriHazirla(d);
    const onceki = parseInt(String(d.sonAnahtar || "").slice(0, 10), 36) || 0;
    const zaman = Math.max(Date.now(), onceki + 1);
    const olay = { id: C.olayAnahtari(zaman), t: new Date(zaman).toISOString(), u: u ?? null, tip, veri };
    const yeni = C.klon(d);
    C.uygula(yeni, olay); // hatalıysa IslemHatasi fırlatır, hiçbir şey yazılmaz
    // Güvenlik: bir önceki kayıt gerçekten var olmalı; yoksa sırada boşluk oluşurdu
    if (yeni.v > 1 && !(await depo("olaylar").get(olayKey(yeni.v - 1), { type: "json" }))) { onbellek = null; continue; }
    const r = await depo("olaylar").setJSON(olayKey(yeni.v), olay, { onlyIfNew: true });
    if (r && r.modified === false) { await bekle(30 + Math.random() * 120); continue; }
    await sirayla(async () => { if (!onbellek || onbellek.d.v < yeni.v) onbellek = { d: C.klon(yeni) }; });
    if (yeni.v % 25 === 0 || yeni.v < 3) await anlikYaz(yeni);
    return { olay, durum: yeni };
  }
  throw new Error("Sistem çok yoğun, işlem kaydedilemedi. Lütfen tekrar deneyin.");
}
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

// Yedekten geri yükleme: yalnızca hiç kayıt yokken, olayları aynen (aynı kimlik ve sırayla) yazar.
export async function olaylariGeriYukle(olaylar) {
  const d = await durumGetir();
  if (d.v !== 0) throw new C.IslemHatasi("Bu sitede zaten kayıt var; geri yükleme yalnızca boş sitede yapılır.");
  const deneme = C.yenidenKur(olaylar);
  if (deneme.hatalar.length) throw new C.IslemHatasi(`Yedekte ${deneme.hatalar.length} hatalı işlem var; yüklenmedi.`);
  for (const [i, o] of olaylar.entries()) {
    const r = await depo("olaylar").setJSON(olayKey(i + 1), o, { onlyIfNew: true });
    if (r && r.modified === false) throw new Error("Geri yükleme sırasında başka bir işlem yapıldı; durduruldu.");
  }
  onbellek = null;
  const son = await durumGetir();
  await anlikYaz(son);
  return son;
}

// ---------------- Oturumlar ve PIN denemeleri ----------------
const OTURUM_GUN = 30;
async function ozet(metin) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(metin));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
}
export async function oturumAc(personelId) {
  const anahtar = Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) => x.toString(16).padStart(2, "0")).join("");
  await depo("oturumlar").setJSON(await ozet(anahtar), { personelId, acildi: new Date().toISOString(), bitis: Date.now() + OTURUM_GUN * 86400e3 });
  return anahtar;
}
export async function oturumBul(anahtar) {
  if (!anahtar || !/^[0-9a-f]{64}$/.test(anahtar)) return null;
  const k = await ozet(anahtar);
  const o = await depo("oturumlar").get(k, { type: "json" });
  if (!o) return null;
  if (o.bitis < Date.now()) { await depo("oturumlar").delete(k); return null; }
  return o;
}
export async function oturumKapat(anahtar) {
  if (anahtar && /^[0-9a-f]{64}$/.test(anahtar)) await depo("oturumlar").delete(await ozet(anahtar));
}

const KILIT_DENEME = 6, KILIT_DK = 15;
export async function pinKilitli(personelId) {
  const x = await depo("denemeler").get(personelId, { type: "json" });
  return x && x.kilit && x.kilit > Date.now() ? Math.ceil((x.kilit - Date.now()) / 60000) : 0;
}
export async function pinHatali(personelId) {
  const x = (await depo("denemeler").get(personelId, { type: "json" })) || { sayi: 0 };
  x.sayi = (x.kilit && x.kilit < Date.now() ? 0 : x.sayi) + 1;
  x.kilit = x.sayi >= KILIT_DENEME ? Date.now() + KILIT_DK * 60000 : 0;
  await depo("denemeler").setJSON(personelId, x);
  return x.kilit ? KILIT_DK : 0;
}
export async function pinDogru(personelId) { await depo("denemeler").delete(personelId); }

// Aynı webhook mesajını iki kez işlememek için
export async function ilkKezMi(anahtar) {
  const r = await depo("islenen").setJSON(String(anahtar).slice(0, 500), { t: Date.now() }, { onlyIfNew: true });
  return !(r && r.modified === false);
}

// Meta'nın "teslim edilemedi" bildirimleri: neden gitmediği sonradan görülebilsin
export async function teslimHatasiKaydet(id, veri) {
  await depo("teslim").setJSON(`hata/${anahtarTemiz(id)}`, { t: Date.now(), ...veri });
}

// ---------------- WhatsApp sohbet durumu (Evolution) ----------------
// Personel dükkânın telefonundan bir müşteriye yazınca bot o sohbette bir süre susar.
const anahtarTemiz = (k) => String(k).replace(/[^0-9a-zA-Z@._:-]/g, "").slice(0, 200);
export async function sohbetSustur(kisi, dakika) {
  await depo("sohbet").setJSON(`sessiz/${anahtarTemiz(kisi)}`, { bitis: Date.now() + dakika * 60e3 });
}
export async function sohbetSessizMi(kisi) {
  const x = await depo("sohbet").get(`sessiz/${anahtarTemiz(kisi)}`, { type: "json" }).catch(() => null);
  return !!(x && x.bitis > Date.now());
}
// Botun kendi gönderdiği mesajlar: telefondan gelen "benden giden" bildirimleri personelinkinden ayırmak için
export async function gidenKaydet(anahtar) {
  await depo("sohbet").setJSON(`giden/${anahtarTemiz(anahtar)}`, { t: Date.now() });
}
export async function gidenMi(anahtar, dakika = 15) {
  const x = await depo("sohbet").get(`giden/${anahtarTemiz(anahtar)}`, { type: "json" }).catch(() => null);
  return !!(x && Date.now() - x.t < dakika * 60e3);
}

// ---------------- Gece yedeği ----------------
export async function geceYedegi() {
  onbellek = null;
  const d = await durumGetir();
  const gun = C.gunAnahtari(new Date().toISOString());
  await depo("yedekler").setJSON(`gunluk/${gun}.json`, { alinma: new Date().toISOString(), v: d.v, sonAnahtar: d.sonAnahtar, durum: d });
  await anlikYaz(d);
  return { gun, v: d.v };
}
export async function yedekListesi() {
  const { blobs } = await depo("yedekler").list({ prefix: "gunluk/" });
  return blobs.map((b) => b.key).sort();
}
