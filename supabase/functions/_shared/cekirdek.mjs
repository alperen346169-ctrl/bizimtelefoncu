// OTOMATİK ÜRETİLDİ: scripts/cekirdek-cikar.mjs · elle düzenlemeyin, public/index.html'i düzenleyin.
const C = (() => {
// =====================================================================
//  Bizim Telefoncu · ortak iş mantığı (tarayıcı + Netlify sunucusu)
//  Her işlem bir "olay"dır: {id, t, u, tip, veri}. Durum = olayların
//  sırayla uygulanmasıyla oluşur. Aynı kod hem panelde hem sunucuda
//  çalışır; böylece hesaplar her yerde birebir aynı çıkar.
// =====================================================================

const SURUM = 1;

// ---------------------------------------------------------------------
//  Sabit listeler
// ---------------------------------------------------------------------
// Renkler: "halk arasındaki ad|Apple'ın adı" (aynıysa tek ad). Kaynak: Apple Türkiye ürün sayfaları ve basın.
const R = {
  r11: "Siyah|Beyaz|Mor|Yeşil|Sarı|Kırmızı:(PRODUCT)RED",
  r11p: "Yeşil:Gece Yeşili|Gri:Uzay Grisi|Gümüş|Altın",
  rse2: "Siyah|Beyaz|Kırmızı:(PRODUCT)RED",
  rse3: "Siyah:Gece Yarısı|Beyaz:Yıldız Işığı|Kırmızı:(PRODUCT)RED",
  r12: "Siyah|Beyaz|Kırmızı:(PRODUCT)RED|Yeşil|Mavi|Mor",
  r12p: "Siyah:Grafit|Gümüş|Altın|Mavi:Pasifik Mavisi",
  r13: "Siyah:Gece Yarısı|Beyaz:Yıldız Işığı|Mavi|Pembe|Kırmızı:(PRODUCT)RED|Yeşil",
  r13p: "Siyah:Grafit|Gümüş|Altın|Mavi:Sierra Mavisi|Yeşil:Köknar Yeşili",
  r14: "Siyah:Gece Yarısı|Beyaz:Yıldız Işığı|Mavi|Mor|Kırmızı:(PRODUCT)RED|Sarı",
  r14p: "Siyah:Uzay Siyahı|Gümüş|Altın|Mor:Koyu Mor",
  r15: "Siyah|Mavi|Yeşil|Sarı|Pembe",
  r15p: "Gri:Natürel Titanyum|Mavi:Mavi Titanyum|Beyaz:Beyaz Titanyum|Siyah:Siyah Titanyum",
  r16: "Siyah|Beyaz|Pembe|Yeşil:Deniz Mavisi|Lacivert:Laciverttaş",
  r16p: "Altın:Çöl Titanyum|Gri:Natürel Titanyum|Beyaz:Beyaz Titanyum|Siyah:Siyah Titanyum",
  r16e: "Siyah|Beyaz",
  r17: "Siyah|Beyaz|Mavi:Sis Mavisi|Yeşil:Adaçayı|Mor:Lavanta",
  rair: "Siyah:Uzay Siyahı|Beyaz:Bulut Beyazı|Altın:Açık Altın|Mavi:Gök Mavisi",
  r17p: "Turuncu:Kozmik Turuncu|Lacivert:Abis|Gümüş",
  r17e: "Siyah|Beyaz|Pembe:Açık Pembe",
  r18p: "Siyah|Gümüş|Mavi:Buzul|Bordo:Burgonya",
  rduo: "Beyaz|Lacivert:Koyu Mavi",
};
const IPHONE_MODELLERI = [
  ["iPhone 18 Pro Max", "256 GB|512 GB|1 TB|2 TB", R.r18p], ["iPhone 18 Pro", "256 GB|512 GB|1 TB|2 TB", R.r18p], ["iPhone Duo", "256 GB|512 GB|1 TB", R.rduo],
  ["iPhone 17 Pro Max", "256 GB|512 GB|1 TB|2 TB", R.r17p], ["iPhone 17 Pro", "256 GB|512 GB|1 TB", R.r17p], ["iPhone Air", "256 GB|512 GB|1 TB", R.rair],
  ["iPhone 17", "256 GB|512 GB", R.r17], ["iPhone 17e", "256 GB|512 GB", R.r17e],
  ["iPhone 16 Pro Max", "256 GB|512 GB|1 TB", R.r16p], ["iPhone 16 Pro", "128 GB|256 GB|512 GB|1 TB", R.r16p], ["iPhone 16 Plus", "128 GB|256 GB|512 GB", R.r16], ["iPhone 16", "128 GB|256 GB|512 GB", R.r16], ["iPhone 16e", "128 GB|256 GB|512 GB", R.r16e],
  ["iPhone 15 Pro Max", "256 GB|512 GB|1 TB", R.r15p], ["iPhone 15 Pro", "128 GB|256 GB|512 GB|1 TB", R.r15p], ["iPhone 15 Plus", "128 GB|256 GB|512 GB", R.r15], ["iPhone 15", "128 GB|256 GB|512 GB", R.r15],
  ["iPhone 14 Pro Max", "128 GB|256 GB|512 GB|1 TB", R.r14p], ["iPhone 14 Pro", "128 GB|256 GB|512 GB|1 TB", R.r14p], ["iPhone 14 Plus", "128 GB|256 GB|512 GB", R.r14], ["iPhone 14", "128 GB|256 GB|512 GB", R.r14],
  ["iPhone 13 Pro Max", "128 GB|256 GB|512 GB|1 TB", R.r13p], ["iPhone 13 Pro", "128 GB|256 GB|512 GB|1 TB", R.r13p], ["iPhone 13", "128 GB|256 GB|512 GB", R.r13], ["iPhone 13 mini", "128 GB|256 GB|512 GB", R.r13],
  ["iPhone 12 Pro Max", "128 GB|256 GB|512 GB", R.r12p], ["iPhone 12 Pro", "128 GB|256 GB|512 GB", R.r12p], ["iPhone 12", "64 GB|128 GB|256 GB", R.r12], ["iPhone 12 mini", "64 GB|128 GB|256 GB", R.r12],
  ["iPhone SE (3. nesil)", "64 GB|128 GB|256 GB", R.rse3], ["iPhone SE (2. nesil)", "64 GB|128 GB|256 GB", R.rse2],
  ["iPhone 11 Pro Max", "64 GB|256 GB|512 GB", R.r11p], ["iPhone 11 Pro", "64 GB|256 GB|512 GB", R.r11p], ["iPhone 11", "64 GB|128 GB|256 GB", R.r11],
].map(([model, h, r]) => ({ model, hafizalar: h.split("|"), renkler: r.split("|").map((x) => { const [halk, apple] = x.split(":"); return { halk, apple: apple || halk, ad: !apple ? halk : apple.startsWith("(") ? `${halk} ${apple}` : `${halk} (${apple})` }; }) }));
const modelBilgi = (model) => IPHONE_MODELLERI.find((m) => sade(m.model) === sade(model)) || null;

const MARKALAR = ["Apple", "Samsung", "Xiaomi", "Redmi", "Huawei", "Honor", "Oppo", "Realme", "Google", "Diğer"];
const RENKLER = ["Siyah", "Beyaz", "Gümüş", "Altın", "Mavi", "Lacivert", "Yeşil", "Kırmızı", "Mor", "Pembe", "Sarı", "Turuncu", "Grafit", "Uzay Siyahı", "Natürel Titanyum", "Çöl Titanyum", "Beyaz Titanyum", "Siyah Titanyum", "Kozmik Turuncu", "Derin Mavi"];
const CIHAZ_TURLERI = { telefon: "Telefon", tablet: "Tablet", saat: "Akıllı saat", kulaklik: "Kulaklık", diger: "Diğer" };
const DURUMLAR = { sifir: "Sıfır", ikinciel: "İkinci el", yenilenmis: "Yenilenmiş" };
// Müşteri mesaj kanalları (tek gelen kutusu)
const KANALLAR = {
  whatsapp: { ad: "WhatsApp", renk: "#25d366" },
  instagram: { ad: "Instagram", renk: "#d6249f" },
  messenger: { ad: "Messenger", renk: "#0a7cff" },
  sms: { ad: "SMS", renk: "#475569" },
  telegram: { ad: "Telegram", renk: "#229ed9" },
  eposta: { ad: "E-posta", renk: "#f59e0b" },
  web: { ad: "Web sitesi", renk: "#7c3aed" },
};
// Kanalın kendi uygulamasında cevaplama bağlantısı (panelden API ile gönderilemezse)
function cevapLinki(m, metin = "") {
  const k = m.kullanici ? encodeURIComponent(String(m.kullanici).replace(/^@/, "")) : "";
  switch (m.kanal || "whatsapp") {
    case "whatsapp": return m.telefon ? waLink(m.telefon, metin) : "";
    case "sms": return m.telefon ? `sms:+${telefonDuzenle(m.telefon)}${metin ? "?body=" + encodeURIComponent(metin) : ""}` : "";
    case "instagram": return k ? `https://ig.me/m/${k}` : "https://www.instagram.com/direct/inbox/";
    case "messenger": return k ? `https://m.me/${k}` : "https://business.facebook.com/latest/inbox/messenger";
    case "telegram": return k ? `https://t.me/${k}` : "";
    case "eposta": return m.eposta ? `mailto:${encodeURIComponent(m.eposta)}?subject=${encodeURIComponent("Bizim Telefoncu")}&body=${encodeURIComponent(metin)}` : "";
    case "web": return m.telefon ? waLink(m.telefon, metin) : m.eposta ? `mailto:${encodeURIComponent(m.eposta)}?body=${encodeURIComponent(metin)}` : "";
  }
  return "";
}

// Kozmetik 10 üzerinden puanlanır (7 = en kötü, çizikli). Müşteriye sözlü karşılığı söylenir.
const KOZMETIK_SIRA = [10, 9.5, 9, 8.5, 8, 7.5, 7];
const KOZMETIK = {
  10: "Kusursuz", 9.5: "Mükemmel", 9: "Çok temiz", 8.5: "Temiz",
  8: "Hafif izli", 7.5: "Kullanım izli", 7: "Çizikli",
};
const KOZMETIK_SOZ = {
  10: "kusursuz", 9.5: "mükemmel durumda", 9: "çok temiz", 8.5: "temiz",
  8: "temiz, hafif kullanım izleri var", 7.5: "kullanım izleri var", 7: "üzerinde çizikler var",
};
const ESKI_KOZMETIK = { "A+": 10, A: 9, B: 8, C: 7 };
function kozmetikPuan(v) {
  if (v === "" || v == null) return null;
  if (ESKI_KOZMETIK[v]) return ESKI_KOZMETIK[v];
  const n = Number(String(v).replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(10, Math.max(7, Math.round(n * 2) / 2));
}
const puanYaz = (n) => String(n).replace(".", ",");
const kozmetikYaz = (v) => { const n = kozmetikPuan(v); return n ? `${puanYaz(n)}/10 · ${KOZMETIK[n]}` : ""; };
const kozmetikKisa = (v) => { const n = kozmetikPuan(v); return n ? `${puanYaz(n)}/10` : ""; };
const kozmetikSoz = (v) => KOZMETIK_SOZ[kozmetikPuan(v)] || "temiz";
const KAYIT = { tr: "TR kayıtlı", pasaport: "Yurt dışı · pasaport kayıtlı", kayitsiz: "Kayıtsız (120 gün)" };
const GARANTI = { yok: "Garantisi yok", apple: "Apple garantili", distributor: "Distribütör garantili", dukkan: "Dükkan garantili" };
const PARCALAR = ["Ekran", "Batarya", "Arka kamera", "Ön kamera", "Arka kapak", "Kasa", "Şarj soketi", "Hoparlör", "Face ID", "Anakart"];
const STOK_DURUMU = { stokta: "Stokta", rezerve: "Rezerve", serviste: "Serviste", satildi: "Satıldı", cikti: "Stoktan çıktı" };

// İkinci el alımda kontrol edilecekler (Apple'ın ve esnafın kontrol listelerinden derlendi)
const EKSPERTIZ = [
  ["icloud", "iCloud / Bul kapalı, aktivasyon kilidi yok"],
  ["imei", "IMEI e-Devlet'te sorgulandı (kayıp/çalıntı değil)"],
  ["ekran", "Ekran: dokunmatik, ölü piksel, leke, True Tone"],
  ["faceid", "Face ID / Touch ID çalışıyor"],
  ["kamera", "Kameralar: odak, leke, portre, flaş"],
  ["ses", "Hoparlör, ahize, mikrofonlar"],
  ["sarj", "Şarj girişi, kablosuz/MagSafe şarj"],
  ["tus", "Tuşlar, sessiz/aksiyon tuşu, titreşim"],
  ["baglanti", "Şebeke, Wi-Fi, Bluetooth, GPS"],
  ["sensor", "Yakınlık ve ışık sensörü, jiroskop"],
  ["parca", "Ayarlar › Genel › Hakkında › Parça ve servis geçmişi"],
  ["sifirlama", "Kişisel veriler silindi / cihaz sıfırlandı"],
];

const ODEME = { nakit: "Nakit", kart: "Kredi kartı", havale: "Havale/EFT", veresiye: "Veresiye (cari)" };
const SERVIS_DURUM = {
  alindi: "Teslim alındı",
  inceleniyor: "İnceleniyor",
  onay: "Müşteri onayı bekliyor",
  tamirde: "Tamirde",
  hazir: "Hazır",
  teslim: "Teslim edildi",
  iade: "Tamirsiz iade",
};
const GIDER_KATEGORI = ["Kira", "Elektrik/Su/İnternet", "Maaş/Avans", "Yemek", "Kargo/Kurye", "Vergi/SGK", "Reklam", "Yedek parça/Malzeme", "Muhasebe", "Diğer gider"];
const TRANSFER_KATEGORI = ["Bankaya yatırıldı", "Bankadan çekildi", "Sahip çekti", "Sermaye girişi", "Kasa sayım farkı"];
const GELIR_KATEGORI = ["Diğer gelir"];
const URUN_KATEGORI = ["Kılıf", "Ekran koruyucu", "Şarj aleti", "Kablo", "Kulaklık", "Powerbank", "Akıllı saat", "Hafıza kartı", "Yedek parça", "Diğer"];

const VARSAYILAN_AYAR = {
  magaza: { ad: "Bizim Telefoncu", unvan: "", vergiDairesi: "", vergiNo: "", adres: "", telefon: "", instagram: "", iban: "" },
  stokOnek: "BT",
  garantiGun: 30,
  kdvGenel: 20,
  kdvYenilenmis: 1,
  pos: { tek: 2.5, t2: 4.5, t3: 5.5, t6: 8.5, t9: 11.5, t12: 14.5 },
  personelAlisGorur: false,
  personelIptal: false,
  telefonTaksit: true,
  taksitMetni: "Evet efendim, kredi kartına 3, 6 ve 12 taksit imkânımız mevcut 💳 Nakit ve havale/EFT ile de ödeme alıyoruz.",
  belgeNotu: "Cihaz, satış anında müşteriye gösterilerek ve test edilerek teslim edilmiştir. Garanti; düşme, sıvı teması, yetkisiz müdahale ve kullanıcı hatalarını kapsamaz.",
  api: { anahtar: "", aktif: false, fiyatGoster: true, rezervedeGoster: false },
};

// ---------------------------------------------------------------------
//  Yardımcılar
// ---------------------------------------------------------------------
class IslemHatasi extends Error {
  constructor(mesaj) { super(mesaj); this.name = "IslemHatasi"; }
}
const hata = (m) => { throw new IslemHatasi(m); };

const sayi = (n) => { const x = Number(String(n ?? "").toString().replace(/\s/g, "").replace(",", ".")); return Number.isFinite(x) ? x : 0; };
const kurus = (n) => Math.round(sayi(n) * 100) / 100;
const tamSayi = (n) => Math.trunc(sayi(n));

function tl(n, { kisa = false } = {}) {
  const x = kurus(n);
  const s = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: Number.isInteger(x) ? 0 : 2, maximumFractionDigits: 2 }).format(x);
  return kisa ? s : s + " ₺";
}

function yeniId(on = "") {
  const r = (typeof crypto !== "undefined" && crypto.getRandomValues)
    ? Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join("")
    : Math.random().toString(36).slice(2, 10);
  return on + Date.now().toString(36).slice(-5) + r;
}

function olayAnahtari(zaman = Date.now()) {
  // sözlük sırası = zaman sırası
  return zaman.toString(36).padStart(10, "0") + "-" + yeniId().slice(-8);
}

function imeiGecerli(imei) {
  const s = String(imei || "").replace(/\s/g, "");
  if (!/^\d{15}$/.test(s)) return false;
  let top = 0;
  for (let i = 0; i < 15; i++) {
    let d = Number(s[i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    top += d;
  }
  return top % 10 === 0;
}

function tcknGecerli(t) {
  const s = String(t || "").trim();
  if (!/^[1-9]\d{10}$/.test(s)) return false;
  const d = s.split("").map(Number);
  const tek = d[0] + d[2] + d[4] + d[6] + d[8];
  const cift = d[1] + d[3] + d[5] + d[7];
  if ((((tek * 7 - cift) % 10) + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

function telefonDuzenle(t) {
  let s = String(t || "").replace(/\D/g, "");
  if (!s) return "";
  if (s.startsWith("0090")) s = s.slice(2);
  if (s.length === 10 && s.startsWith("5")) s = "90" + s;
  else if (s.length === 11 && s.startsWith("0")) s = "9" + s;
  return s;
}
function telefonGoster(t) {
  const s = telefonDuzenle(t);
  if (s.length === 12 && s.startsWith("90")) return `0${s.slice(2, 5)} ${s.slice(5, 8)} ${s.slice(8, 10)} ${s.slice(10)}`;
  return t || "";
}
function waLink(telefon, metin) {
  const n = telefonDuzenle(telefon);
  return `https://wa.me/${n}?text=${encodeURIComponent(metin || "")}`;
}

const sade = (s) => String(s ?? "").toLocaleLowerCase("tr")
  .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");

function gunAnahtari(iso) {
  // Türkiye saatine göre gün (UTC+3, yaz saati yok)
  const d = new Date(new Date(iso).getTime() + 3 * 3600e3);
  return d.toISOString().slice(0, 10);
}
function tarihYaz(iso, saatli = false) {
  if (!iso) return "";
  const d = new Date(iso);
  const s = d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric" });
  return saatli ? s + " " + d.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }) : s;
}
const gunFarki = (a, b = new Date().toISOString()) => Math.max(0, Math.floor((new Date(b) - new Date(a)) / 86400e3));
const klon = (x) => (typeof structuredClone === "function" ? structuredClone(x) : JSON.parse(JSON.stringify(x)));

function cihazAdi(c) {
  return [c.marka && c.marka !== "Apple" ? c.marka : "", c.model, c.hafiza, c.renk].filter(Boolean).join(" · ");
}

function birlestir(hedef, kaynak) {
  for (const [k, v] of Object.entries(kaynak || {})) {
    if (v && typeof v === "object" && !Array.isArray(v) && hedef[k] && typeof hedef[k] === "object") birlestir(hedef[k], v);
    else hedef[k] = v;
  }
  return hedef;
}

// Şifre (PIN) özeti: PBKDF2-SHA256 · tarayıcı ve Node 18+ ortak
async function pinOzeti(pin, tuz) {
  const enc = new TextEncoder();
  const anahtar = await crypto.subtle.importKey("raw", enc.encode(String(pin)), "PBKDF2", false, ["deriveBits"]);
  const bit = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(tuz), iterations: 60000, hash: "SHA-256" }, anahtar, 256);
  return Array.from(new Uint8Array(bit), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------------------------------------------------------------------
//  Durum
// ---------------------------------------------------------------------
function bosDurum() {
  return {
    surum: SURUM,
    v: 0, sonAnahtar: "",
    kurulum: false,
    ayar: klon(VARSAYILAN_AYAR),
    subeler: {}, personel: {}, kisiler: {},
    cihazlar: {}, urunler: {},
    alimlar: {}, satislar: {}, servisler: {},
    kasa: [], cari: [], gunSonu: [], mesajlar: [],
    sayac: { stok: 1000, satis: 0, alim: 0, servis: 0 },
    log: [], hatalar: [],
  };
}

const AKTIF_STOK = ["stokta", "rezerve", "serviste"];
const aktifMi = (c) => AKTIF_STOK.includes(c.stok);

// Kimin hangi işlemi yapabileceği
const YONETICI_ISLEMLERI = new Set(["ayar.kaydet", "sube.kaydet", "personel.kaydet", "api.anahtar", "alim.iptal", "cihaz.cikis"]);
// "Ömer Bey", "Ayşe Hanım"; hitap boşsa yalnız ad
const adHitap = (p) => (p ? `${p.ad}${(p.hitap ?? "Bey") ? " " + (p.hitap ?? "Bey") : ""}` : "");
function izinVar(kullanici, tip, durum) {
  if (!kullanici) return tip === "kurulum" || tip === "wa.mesaj" || tip === "mesaj.gelen";
  if (kullanici.rol === "yonetici") return true;
  if (YONETICI_ISLEMLERI.has(tip)) return false;
  if (tip === "satis.iptal") return !!durum?.ayar?.personelIptal;
  return tip !== "kurulum";
}

function sube(d, id) { const s = d.subeler[id]; if (!s) hata("Şube bulunamadı."); return s; }
function kisiHazirla(d, veri, tur, olay) {
  // veri.kisiId (mevcut) veya veri.kisi (yeni/güncel) — kişiyi döndürür
  if (veri.kisi && veri.kisi.ad) {
    const k = veri.kisi;
    const id = k.id || veri.kisiId || "k-" + olay.id;
    const eski = d.kisiler[id];
    const yeni = {
      id, tur: k.tur || eski?.tur || tur,
      ad: String(k.ad).trim(), telefon: telefonDuzenle(k.telefon ?? eski?.telefon),
      kimlikTur: k.kimlikTur || eski?.kimlikTur || "tckn", kimlikNo: String(k.kimlikNo ?? eski?.kimlikNo ?? "").trim(),
      adres: k.adres ?? eski?.adres ?? "", not: k.not ?? eski?.not ?? "", iys: !!(k.iys ?? eski?.iys),
      dogum: k.dogum ?? eski?.dogum ?? "",
      bakiye: eski?.bakiye || 0, t: eski?.t || olay.t,
    };
    if (yeni.kimlikTur === "tckn" && yeni.kimlikNo && !tcknGecerli(yeni.kimlikNo)) hata("T.C. kimlik numarası hatalı.");
    return yeni;
  }
  if (veri.kisiId) { const k = d.kisiler[veri.kisiId]; if (!k) hata("Kişi bulunamadı."); return k; }
  return null;
}
function kasaEkle(d, olay, { subeId, tur, yontem, tutar, kategori, aciklama, ref }) {
  const t = kurus(tutar);
  if (!t) return;
  d.kasa.push({ id: olay.id + "-" + d.kasa.length, t: olay.t, u: olay.u, subeId, tur, yontem, tutar: Math.abs(t), kategori, aciklama: aciklama || "", ref: ref || null });
}
function cariEkle(d, olay, kisi, tutar, aciklama, ref) {
  // tutar > 0: kişi bize borçlanır (alacağımız artar) · tutar < 0: biz borçlanırız
  kisi.bakiye = kurus((kisi.bakiye || 0) + tutar);
  d.cari.push({ id: olay.id + "-" + d.cari.length, t: olay.t, u: olay.u, kisiId: kisi.id, tutar: kurus(tutar), aciklama, ref: ref || null, bakiye: kisi.bakiye });
}
function komisyonOrani(ayar, taksit) {
  const p = ayar.pos || {};
  if (!taksit || taksit <= 1) return sayi(p.tek);
  const k = [2, 3, 6, 9, 12].find((n) => taksit <= n) || 12;
  return sayi(p["t" + k]);
}
function cihazNormalize(c, d, olay, eski) {
  const x = { ...(eski || {}), ...c };
  x.tur = CIHAZ_TURLERI[x.tur] ? x.tur : "telefon";
  x.marka = x.marka || "Apple";
  x.model = String(x.model || "").trim();
  x.hafiza = String(x.hafiza || "").trim();
  x.renk = String(x.renk || "").trim();
  x.durum = DURUMLAR[x.durum] ? x.durum : "ikinciel";
  x.kozmetik = x.durum === "sifir" ? "" : (kozmetikPuan(x.kozmetik) || 9);
  x.pil = x.pil === "" || x.pil == null ? null : Math.max(0, Math.min(100, tamSayi(x.pil)));
  x.degisen = Array.isArray(x.degisen) ? x.degisen.filter((p) => PARCALAR.includes(p)) : [];
  x.kayit = KAYIT[x.kayit] ? x.kayit : "tr";
  x.garanti = GARANTI[x.garanti] ? x.garanti : "yok";
  x.garantiBitis = x.garantiBitis || "";
  x.kutu = !!x.kutu; x.faturaVar = !!x.faturaVar;
  x.imei = String(x.imei || "").replace(/\s/g, ""); x.imei2 = String(x.imei2 || "").replace(/\s/g, "");
  x.seri = String(x.seri || "").trim().toUpperCase();
  x.ekspertiz = x.ekspertiz && typeof x.ekspertiz === "object" ? x.ekspertiz : {};
  x.alis = kurus(x.alis); x.etiket = kurus(x.etiket);
  x.aciklama = x.aciklama || ""; x.icNot = x.icNot || "";
  if (!x.model) hata("Cihaz modeli boş olamaz.");
  if (x.imei && !imeiGecerli(x.imei)) hata(`IMEI hatalı görünüyor: ${x.imei} (15 hane ve kontrol hanesi tutmalı).`);
  if (x.imei2 && !imeiGecerli(x.imei2)) hata(`2. IMEI hatalı: ${x.imei2}`);
  if (x.tur === "telefon" && !x.imei) hata(`${x.model} için IMEI zorunlu.`);
  if (x.alis < 0 || x.etiket < 0) hata("Fiyat negatif olamaz.");
  return x;
}
function imeiCakisiyor(d, imei, haricId) {
  if (!imei) return null;
  return Object.values(d.cihazlar).find((c) => c.id !== haricId && aktifMi(c) && (c.imei === imei || c.imei2 === imei)) || null;
}
function logEkle(d, olay, ozet) {
  d.log.push({ id: olay.id, t: olay.t, u: olay.u, tip: olay.tip, ozet });
  if (d.log.length > 3000) d.log.splice(0, d.log.length - 3000);
}
function gecmisEkle(c, olay, ne) { (c.gecmis ||= []).push({ t: olay.t, u: olay.u, ne }); }
const personelAdi = (d, id) => (d.personel[id] ? adHitap(d.personel[id]) : "—");

// ---------------------------------------------------------------------
//  Olay uygulayıcı (önce doğrular, sonra değiştirir)
// ---------------------------------------------------------------------
function uygula(d, olay) {
  const v = olay.veri || {};
  const f = ISLEYICILER[olay.tip];
  if (!f) hata("Bilinmeyen işlem: " + olay.tip);
  if (olay.tip !== "kurulum" && !d.kurulum) hata("Önce kurulum yapılmalı.");
  f(d, v, olay);
  d.v += 1;
  d.sonAnahtar = olay.id;
  return d;
}

function yenidenKur(olaylar, baslangic) {
  const d = baslangic ? klon(baslangic) : bosDurum();
  for (const o of olaylar) {
    try { uygula(d, o); }
    catch (e) { d.hatalar.push({ id: o.id, tip: o.tip, mesaj: e.message }); d.v += 1; d.sonAnahtar = o.id; }
  }
  return d;
}

const ISLEYICILER = {
  kurulum(d, v, olay) {
    if (d.kurulum) hata("Kurulum zaten yapılmış.");
    const subeler = (v.subeler || []).filter((s) => s && s.ad);
    if (!subeler.length) hata("En az bir şube girin.");
    const y = v.yonetici || {};
    if (!y.ad || !y.pinOzet) hata("Yönetici adı ve PIN gerekli.");
    const yid = y.id || "p-" + olay.id;
    d.kurulum = true;
    birlestir(d.ayar, v.ayar || {});
    if (v.magazaAd) d.ayar.magaza.ad = v.magazaAd;
    for (const [i, s] of subeler.entries()) { const id = s.id || `s-${olay.id}-${i}`; d.subeler[id] = { id, ad: s.ad, adres: s.adres || "", telefon: s.telefon || "", aktif: true }; }
    const ilkSube = Object.keys(d.subeler)[0];
    d.personel[yid] = { id: yid, ad: y.ad, rol: "yonetici", subeId: ilkSube, prim: 0, aktif: true, pinOzet: y.pinOzet, pinTuz: y.pinTuz };
    logEkle(d, olay, `Kurulum yapıldı: ${d.ayar.magaza.ad}`);
  },

  "ayar.kaydet"(d, v, olay) {
    const a = v.ayar || {};
    if (a.api) delete a.api.anahtar;
    if (a.magaza && "logo" in a.magaza && a.magaza.logo && !String(a.magaza.logo).startsWith("data:image/")) delete a.magaza.logo;
    for (const k of ["garantiGun", "kdvGenel", "kdvYenilenmis"]) if (k in a && (sayi(a[k]) < 0 || sayi(a[k]) > 3650)) hata("Geçersiz değer: " + k);
    birlestir(d.ayar, a);
    d.ayar.garantiGun = tamSayi(d.ayar.garantiGun);
    for (const k of Object.keys(d.ayar.pos)) d.ayar.pos[k] = sayi(d.ayar.pos[k]);
    logEkle(d, olay, "Ayarlar güncellendi");
  },

  "api.anahtar"(d, v, olay) {
    d.ayar.api.anahtar = String(v.anahtar || "");
    d.ayar.api.aktif = !!v.anahtar;
    logEkle(d, olay, v.anahtar ? "WhatsApp/API anahtarı oluşturuldu" : "API anahtarı kapatıldı");
  },

  "sube.kaydet"(d, v, olay) {
    const s = v.sube || {};
    if (!s.ad) hata("Şube adı boş olamaz.");
    const id = s.id || "s-" + olay.id;
    const eski = d.subeler[id];
    if (eski && s.aktif === false && Object.values(d.subeler).filter((x) => x.aktif).length <= 1) hata("Son aktif şube kapatılamaz.");
    const foto = s.foto === "" ? "" : (typeof s.foto === "string" && s.foto.startsWith("data:image/") ? s.foto : eski?.foto || "");
    const al = (k) => s[k] ?? eski?.[k] ?? "";
    d.subeler[id] = { ...(eski || {}), id, ad: s.ad, adres: al("adres"), telefon: al("telefon"), saat: al("saat"), harita: al("harita"), tarif: al("tarif"), aktif: s.aktif !== false, foto };
    logEkle(d, olay, `${eski ? "Şube güncellendi" : "Şube eklendi"}: ${s.ad}`);
  },

  "personel.kaydet"(d, v, olay) {
    const p = v.personel || {};
    if (!p.ad) hata("Personel adı boş olamaz.");
    const id = p.id || "p-" + olay.id;
    const eski = d.personel[id];
    if (!eski && !p.pinOzet) hata("Yeni personel için PIN gerekli.");
    const rol = p.rol === "yonetici" ? "yonetici" : "personel";
    const aktif = p.aktif !== false;
    if (eski?.rol === "yonetici" && (rol !== "yonetici" || !aktif)) {
      const digerYonetici = Object.values(d.personel).filter((x) => x.id !== id && x.rol === "yonetici" && x.aktif).length;
      if (!digerYonetici) hata("En az bir aktif yönetici kalmalı.");
    }
    if (p.subeId && !d.subeler[p.subeId]) hata("Şube bulunamadı.");
    d.personel[id] = {
      ...(eski || {}), id, ad: p.ad, rol, aktif,
      subeId: p.subeId || eski?.subeId || Object.keys(d.subeler)[0],
      prim: Math.max(0, Math.min(100, sayi(p.prim ?? eski?.prim))),
      genelPrim: Math.max(0, Math.min(100, sayi(p.genelPrim ?? eski?.genelPrim))),
      unvan: p.unvan ?? eski?.unvan ?? "",
      hitap: ["Bey", "Hanım", ""].includes(p.hitap) ? p.hitap : eski?.hitap ?? "Bey",
      telefon: p.telefon ?? eski?.telefon ?? "",
      pinOzet: p.pinOzet || eski?.pinOzet, pinTuz: p.pinTuz || eski?.pinTuz,
    };
    logEkle(d, olay, `${eski ? "Personel güncellendi" : "Personel eklendi"}: ${p.ad}`);
  },

  "kisi.kaydet"(d, v, olay) {
    const k = kisiHazirla(d, v, v.kisi?.tur || "musteri", olay);
    if (!k) hata("Ad soyad gerekli.");
    if (k.kimlikTur === "tckn" && k.kimlikNo && !tcknGecerli(k.kimlikNo)) hata("T.C. kimlik numarası hatalı.");
    d.kisiler[k.id] = k;
    logEkle(d, olay, `Kişi kaydedildi: ${k.ad}`);
  },

  // ---- Alım: müşteriden, toptancıdan veya açılış stoğu ----
  "alim.kaydet"(d, v, olay) {
    const a = v.alim || {};
    const tur = ["musteri", "toptan", "acilis"].includes(a.tur) ? a.tur : "musteri";
    sube(d, a.subeId);
    const liste = Array.isArray(v.cihazlar) ? v.cihazlar : [];
    if (!liste.length) hata("En az bir cihaz girin.");
    const kisi = kisiHazirla(d, { kisiId: a.kisiId, kisi: a.kisi }, tur === "toptan" ? "tedarikci" : "musteri", olay);
    if (tur === "musteri") {
      if (!kisi) hata("Satıcının ad soyadı gerekli.");
      if (!kisi.kimlikNo) hata("Satıcının kimlik numarası gerekli (İkinci El Alım-Satım Belgesi).");
      if (kisi.kimlikTur === "tckn" && !tcknGecerli(kisi.kimlikNo)) hata("T.C. kimlik numarası hatalı.");
      if (!a.beyan?.kimlik || !a.beyan?.yas18) hata("Kimlik kontrolü ve 18 yaş onayı işaretlenmeli.");
    }
    const odeme = a.odeme?.yontem || (tur === "acilis" ? "yok" : "nakit");
    if (!["nakit", "kart", "havale", "veresiye", "yok"].includes(odeme)) hata("Ödeme şekli geçersiz.");
    if (odeme === "veresiye" && !kisi) hata("Veresiye alım için tedarikçi seçin.");
    const hazir = liste.map((c) => cihazNormalize(c, d, olay));
    const gorulen = new Set();
    for (const c of hazir) {
      for (const no of [c.imei, c.imei2].filter(Boolean)) {
        if (gorulen.has(no)) hata(`Aynı IMEI iki kez girilmiş: ${no}`);
        gorulen.add(no);
        const var_ = imeiCakisiyor(d, no);
        if (var_) hata(`Bu IMEI zaten stokta: ${no} (${var_.kod})`);
      }
    }
    const id = a.id || "a-" + olay.id;
    if (d.alimlar[id]) hata("Bu alım zaten kayıtlı.");
    // --- değişiklikler ---
    if (kisi) d.kisiler[kisi.id] = kisi;
    d.sayac.alim += 1;
    const ids = [];
    let toplam = 0;
    for (const [i, c] of hazir.entries()) {
      const cid = c.id && !d.cihazlar[c.id] ? c.id : `c-${olay.id}-${i}`;
      d.sayac.stok += 1;
      const yeni = { ...c, id: cid, kod: `${d.ayar.stokOnek || "BT"}-${d.sayac.stok}`, subeId: a.subeId, stok: "stokta", alimId: id, alimT: olay.t, kaynak: tur, gecmis: [] };
      if (c.ekspertiz?.imei === "ok") yeni.imeiKontrol = { t: olay.t, u: olay.u, sonuc: "temiz" };
      gecmisEkle(yeni, olay, tur === "musteri" ? `Müşteriden alındı (${tl(yeni.alis)})` : tur === "toptan" ? `Toptan alındı (${tl(yeni.alis)})` : "Açılış stoğuna eklendi");
      d.cihazlar[cid] = yeni; ids.push(cid); toplam += yeni.alis;
    }
    toplam = kurus(toplam);
    d.alimlar[id] = {
      id, no: d.sayac.alim, t: olay.t, u: olay.u, tur, subeId: a.subeId, kisiId: kisi?.id || null,
      cihazlar: ids, toplam, odeme, belgeNo: a.belgeNo || "", faturaNo: a.faturaNo || "", not: a.not || "",
      beyan: a.beyan || null, iptal: null,
    };
    if (["nakit", "kart", "havale"].includes(odeme)) kasaEkle(d, olay, { subeId: a.subeId, tur: "cikis", yontem: odeme, tutar: toplam, kategori: "Cihaz alımı", aciklama: `Alım #${d.sayac.alim}${kisi ? " · " + kisi.ad : ""}`, ref: { tip: "alim", id } });
    if (odeme === "veresiye") cariEkle(d, olay, kisi, -toplam, `Alım #${d.sayac.alim} (${ids.length} cihaz)`, { tip: "alim", id });
    logEkle(d, olay, `${tur === "acilis" ? "Stoğa eklendi" : "Alım"}: ${ids.length} cihaz · ${tl(toplam)}${kisi ? " · " + kisi.ad : ""}`);
  },

  "alim.iptal"(d, v, olay) {
    const a = d.alimlar[v.id];
    if (!a) hata("Alım bulunamadı."); if (a.iptal) hata("Bu alım zaten iptal edilmiş.");
    if (a.tur === "takas") hata("Takas alımı, satış iptal edilerek geri alınır.");
    const satilan = a.cihazlar.map((id) => d.cihazlar[id]).find((c) => c && !aktifMi(c));
    if (satilan) hata(`${satilan.kod} satılmış/çıkmış; önce o işlemi geri alın.`);
    for (const id of a.cihazlar) { const c = d.cihazlar[id]; if (c) { c.stok = "cikti"; c.cikis = { neden: "Alım iptali", t: olay.t }; gecmisEkle(c, olay, "Alım iptal edildi"); } }
    a.iptal = { t: olay.t, u: olay.u, neden: v.neden || "" };
    if (["nakit", "kart", "havale"].includes(a.odeme)) kasaEkle(d, olay, { subeId: a.subeId, tur: "giris", yontem: a.odeme, tutar: a.toplam, kategori: "Alım iptali", aciklama: `Alım #${a.no} iptal`, ref: { tip: "alim", id: a.id } });
    if (a.odeme === "veresiye" && d.kisiler[a.kisiId]) cariEkle(d, olay, d.kisiler[a.kisiId], a.toplam, `Alım #${a.no} iptal`, { tip: "alim", id: a.id });
    logEkle(d, olay, `Alım #${a.no} iptal edildi${v.neden ? ": " + v.neden : ""}`);
  },

  // ---- Cihaz işlemleri ----
  "cihaz.guncelle"(d, v, olay) {
    const c = d.cihazlar[v.id];
    if (!c) hata("Cihaz bulunamadı.");
    const izinli = ["tur", "marka", "model", "hafiza", "renk", "durum", "kozmetik", "pil", "degisen", "kayit", "garanti", "garantiBitis", "kutu", "faturaVar", "imei", "imei2", "seri", "ekspertiz", "ekspertizNot", "aciklama", "icNot", "etiket", "alis"];
    const alanlar = {};
    for (const k of izinli) if (v.alanlar && k in v.alanlar) alanlar[k] = v.alanlar[k];
    if ("alis" in alanlar && !v._alisIzni) delete alanlar.alis;
    const yeni = cihazNormalize(alanlar, d, olay, c);
    for (const no of [yeni.imei, yeni.imei2].filter(Boolean)) {
      const var_ = aktifMi(c) ? imeiCakisiyor(d, no, c.id) : null;
      if (var_) hata(`Bu IMEI başka bir cihazda: ${no} (${var_.kod})`);
    }
    const eskiEtiket = c.etiket;
    Object.assign(c, yeni);
    gecmisEkle(c, olay, eskiEtiket !== c.etiket ? `Fiyat ${tl(eskiEtiket)} → ${tl(c.etiket)}` : "Bilgiler güncellendi");
    logEkle(d, olay, `${c.kod} güncellendi`);
  },

  "cihaz.imei"(d, v, olay) {
    const c = d.cihazlar[v.id]; if (!c) hata("Cihaz bulunamadı.");
    const sonuc = v.sonuc === "sorunlu" ? "sorunlu" : "temiz";
    c.imeiKontrol = { t: olay.t, u: olay.u, sonuc, not: v.not || "" };
    c.ekspertiz = { ...(c.ekspertiz || {}), imei: sonuc === "temiz" ? "ok" : "sorun" };
    gecmisEkle(c, olay, `IMEI sorgusu: ${sonuc === "temiz" ? "temiz" : "SORUNLU"}${v.not ? " · " + v.not : ""}`);
    logEkle(d, olay, `${c.kod} IMEI sorgusu: ${sonuc}`);
  },

  "cihaz.durum"(d, v, olay) {
    const c = d.cihazlar[v.id]; if (!c) hata("Cihaz bulunamadı.");
    if (!aktifMi(c)) hata("Bu cihaz stokta değil.");
    if (!["stokta", "rezerve", "serviste"].includes(v.stok)) hata("Geçersiz durum.");
    if (v.stok === "rezerve" && !v.rezerve?.ad) hata("Rezerve için müşteri adı girin.");
    c.stok = v.stok;
    c.rezerve = v.stok === "rezerve" ? { ad: v.rezerve.ad, telefon: telefonDuzenle(v.rezerve.telefon), not: v.rezerve.not || "", t: olay.t } : null;
    gecmisEkle(c, olay, v.stok === "rezerve" ? `Rezerve: ${v.rezerve.ad}` : STOK_DURUMU[v.stok]);
    logEkle(d, olay, `${c.kod} → ${STOK_DURUMU[v.stok]}`);
  },

  "cihaz.transfer"(d, v, olay) {
    const c = d.cihazlar[v.id]; if (!c) hata("Cihaz bulunamadı.");
    if (!aktifMi(c)) hata("Bu cihaz stokta değil.");
    const s = sube(d, v.subeId);
    if (c.subeId === v.subeId) hata("Cihaz zaten bu şubede.");
    const eski = d.subeler[c.subeId]?.ad || "?";
    c.subeId = v.subeId;
    gecmisEkle(c, olay, `Transfer: ${eski} → ${s.ad}`);
    logEkle(d, olay, `${c.kod} transfer: ${eski} → ${s.ad}`);
  },

  "cihaz.cikis"(d, v, olay) {
    const c = d.cihazlar[v.id]; if (!c) hata("Cihaz bulunamadı.");
    if (!aktifMi(c)) hata("Bu cihaz stokta değil.");
    if (!v.neden) hata("Çıkış nedeni seçin.");
    const tutar = kurus(v.tutar);
    c.stok = "cikti";
    c.cikis = { t: olay.t, u: olay.u, neden: v.neden, aciklama: v.aciklama || "", tutar };
    if (tutar > 0) kasaEkle(d, olay, { subeId: c.subeId, tur: "giris", yontem: v.yontem || "nakit", tutar, kategori: "Cihaz iadesi", aciklama: `${c.kod} · ${v.neden}`, ref: { tip: "cihaz", id: c.id } });
    gecmisEkle(c, olay, `Stoktan çıktı: ${v.neden}`);
    logEkle(d, olay, `${c.kod} stoktan çıktı: ${v.neden}`);
  },

  // ---- Aksesuar / adetli ürünler ----
  "urun.kaydet"(d, v, olay) {
    const u = v.urun || {};
    if (!u.ad) hata("Ürün adı boş olamaz.");
    const id = u.id || "u-" + olay.id;
    const eski = d.urunler[id];
    d.urunler[id] = {
      ...(eski || { stok: {} }), id, ad: String(u.ad).trim(), kategori: u.kategori || "Diğer", barkod: u.barkod || "",
      alis: "alis" in u && (v._alisIzni || !eski) ? kurus(u.alis) : (eski?.alis || 0), satis: kurus(u.satis), kritik: Math.max(0, tamSayi(u.kritik)), aktif: u.aktif !== false,
    };
    logEkle(d, olay, `${eski ? "Ürün güncellendi" : "Ürün eklendi"}: ${u.ad}`);
  },

  "urun.stok"(d, v, olay) {
    const u = d.urunler[v.id]; if (!u) hata("Ürün bulunamadı.");
    sube(d, v.subeId);
    const mevcut = u.stok[v.subeId] || 0;
    const adet = tamSayi(v.adet);
    let yeni;
    if (v.tur === "sayim") { if (adet < 0) hata("Sayım negatif olamaz."); yeni = adet; }
    else if (v.tur === "giris") { if (adet <= 0) hata("Adet 0'dan büyük olmalı."); yeni = mevcut + adet; }
    else if (v.tur === "cikis") { if (adet <= 0) hata("Adet 0'dan büyük olmalı."); if (adet > mevcut) hata("Stoktan fazla çıkış yapılamaz."); yeni = mevcut - adet; }
    else hata("Geçersiz stok işlemi.");
    const odeme = v.odeme || "yok";
    if (v.tur === "giris" && sayi(v.birimAlis) > 0) {
      // ağırlıklı ortalama maliyet
      const eskiDeger = mevcutToplam(u) * (u.alis || 0);
      const top = mevcutToplam(u) + adet;
      u.alis = kurus((eskiDeger + adet * sayi(v.birimAlis)) / top);
      if (["nakit", "kart", "havale"].includes(odeme)) kasaEkle(d, olay, { subeId: v.subeId, tur: "cikis", yontem: odeme, tutar: adet * sayi(v.birimAlis), kategori: "Aksesuar alımı", aciklama: `${u.ad} × ${adet}`, ref: { tip: "urun", id: u.id } });
    }
    u.stok[v.subeId] = yeni;
    logEkle(d, olay, `${u.ad}: ${v.tur === "sayim" ? "sayım" : v.tur === "giris" ? "+" + adet : "-" + adet} (${d.subeler[v.subeId].ad}: ${mevcut} → ${yeni})${v.aciklama ? " · " + v.aciklama : ""}`);
  },

  // ---- Satış (takaslı, parçalı ödemeli) ----
  "satis.kaydet"(d, v, olay) {
    const s = v.satis || {};
    sube(d, s.subeId);
    const personelId = s.personelId && d.personel[s.personelId] ? s.personelId : olay.u;
    const kalemler = Array.isArray(s.kalemler) ? s.kalemler : [];
    if (!kalemler.length) hata("Sepet boş.");
    const kisi = kisiHazirla(d, { kisiId: s.kisiId, kisi: s.kisi }, "musteri", olay);
    const takasListe = Array.isArray(s.takas) ? s.takas : [];
    const gorulen = new Set();
    let toplam = 0, maliyet = 0, kdv = 0;
    const kdvG = sayi(d.ayar.kdvGenel), kdvY = sayi(d.ayar.kdvYenilenmis);
    const hazirKalem = kalemler.map((k) => {
      const fiyat = kurus(k.fiyat);
      if (fiyat < 0) hata("Fiyat negatif olamaz.");
      if (k.tip === "cihaz") {
        const c = d.cihazlar[k.cihazId];
        if (!c) hata("Cihaz bulunamadı.");
        if (!["stokta", "rezerve"].includes(c.stok)) hata(`${c.kod} satılamaz (${STOK_DURUMU[c.stok]}).`);
        if (gorulen.has(c.id)) hata("Aynı cihaz iki kez eklenmiş."); gorulen.add(c.id);
        const oran = c.durum === "yenilenmis" ? kdvY : kdvG;
        return { tip: "cihaz", cihazId: c.id, ad: cihazAdi(c), model: c.model, hafiza: c.hafiza, kod: c.kod, imei: c.imei, fiyat, maliyet: c.alis || 0, kdvOran: oran, durum: c.durum, cTur: c.tur };
      }
      if (k.tip === "urun") {
        const u = d.urunler[k.urunId]; if (!u) hata("Ürün bulunamadı.");
        const adet = tamSayi(k.adet) || 1;
        if (adet < 1) hata("Adet en az 1 olmalı.");
        const stok = u.stok[s.subeId] || 0;
        if (adet > stok) hata(`${u.ad}: şubede yeterli stok yok (${stok}).`);
        return { tip: "urun", urunId: u.id, ad: u.ad, adet, fiyat, maliyet: kurus((u.alis || 0) * adet), kdvOran: kdvG };
      }
      return hata("Geçersiz satış kalemi.");
    });
    for (const k of hazirKalem) { toplam += k.fiyat; maliyet += k.maliyet; if (s.fatura?.kesildi) kdv += k.fiyat * k.kdvOran / (100 + k.kdvOran); }
    toplam = kurus(toplam);
    // takas cihazları
    const takasHazir = takasListe.map((t) => { const c = cihazNormalize(t, d, olay); c.deger = kurus(t.deger ?? t.alis); c.alis = c.deger; if (c.deger <= 0) hata("Takas değeri girin."); return c; });
    for (const c of takasHazir) for (const no of [c.imei, c.imei2].filter(Boolean)) { const x = imeiCakisiyor(d, no); if (x) hata(`Takas cihazının IMEI'si zaten stokta: ${no}`); }
    if (takasHazir.length) {
      if (!kisi) hata("Takas için müşterinin ad soyadı gerekli.");
      if (!kisi.kimlikNo) hata("Takas alımı için müşterinin kimlik numarası gerekli.");
      if (kisi.kimlikTur === "tckn" && !tcknGecerli(kisi.kimlikNo)) hata("T.C. kimlik numarası hatalı.");
    }
    const takasToplam = kurus(takasHazir.reduce((a, c) => a + c.deger, 0));
    const odenecek = kurus(toplam - takasToplam);
    const odemeler = (Array.isArray(s.odemeler) ? s.odemeler : []).map((o) => ({ yontem: o.yontem, tutar: kurus(o.tutar), taksit: Math.max(1, Math.min(12, tamSayi(o.taksit) || 1)) })).filter((o) => o.tutar !== 0);
    for (const o of odemeler) {
      if (!ODEME[o.yontem]) hata("Ödeme şekli geçersiz.");
      if (o.tutar < 0) hata("Ödeme tutarı negatif olamaz.");
      if (o.yontem === "veresiye" && !kisi) hata("Veresiye için müşteri seçin.");
      if (o.yontem === "kart" && o.taksit > 1 && !d.ayar.telefonTaksit) {
        const yasakli = hazirKalem.find((k) => k.tip === "cihaz" && k.cTur === "telefon" && k.durum !== "yenilenmis");
        if (yasakli) hata("Sıfır ve ikinci el cep telefonlarında kredi kartına taksit yapılamaz (BDDK). Tek çekim seçin; taksit yalnızca yetkili yenilenmiş cihazlarda 12 aya kadar.");
      }
      if (o.yontem !== "kart") o.taksit = 1;
    }
    const odenen = kurus(odemeler.reduce((a, o) => a + o.tutar, 0));
    if (odenecek < 0) {
      // takas değeri sepetten fazla → fark müşteriye ödenir
      if (odemeler.length) hata("Takas değeri sepetten fazla; fark müşteriye ödenecek, ayrıca ödeme girmeyin.");
    } else if (Math.abs(odenen - odenecek) > 0.009) hata(`Ödemeler toplamı (${tl(odenen)}) ödenecek tutara (${tl(odenecek)}) eşit olmalı.`);
    const id = s.id || "st-" + olay.id;
    if (d.satislar[id]) hata("Bu satış zaten kayıtlı.");
    // --- değişiklikler ---
    if (kisi) d.kisiler[kisi.id] = kisi;
    d.sayac.satis += 1;
    const no = d.sayac.satis;
    let komisyon = 0;
    for (const o of odemeler) if (o.yontem === "kart") { o.oran = komisyonOrani(d.ayar, o.taksit); o.komisyon = kurus(o.tutar * o.oran / 100); komisyon += o.komisyon; }
    komisyon = kurus(komisyon);
    // takas alımı
    const takasIds = [];
    if (takasHazir.length) {
      const aid = "a-" + olay.id;
      d.sayac.alim += 1;
      for (const [i, c] of takasHazir.entries()) {
        const cid = `c-${olay.id}-t${i}`; d.sayac.stok += 1;
        const yeni = { ...c, id: cid, kod: `${d.ayar.stokOnek || "BT"}-${d.sayac.stok}`, subeId: s.subeId, stok: "stokta", alimId: aid, alimT: olay.t, kaynak: "takas", gecmis: [] };
        delete yeni.deger;
        gecmisEkle(yeni, olay, `Takasla alındı (Satış #${no}, ${tl(c.deger)})`);
        d.cihazlar[cid] = yeni; takasIds.push(cid);
      }
      d.alimlar[aid] = { id: aid, no: d.sayac.alim, t: olay.t, u: olay.u, tur: "takas", subeId: s.subeId, kisiId: kisi.id, cihazlar: takasIds, toplam: takasToplam, odeme: "takas", belgeNo: "", faturaNo: "", not: `Satış #${no} takası`, beyan: s.beyan || null, iptal: null, satisId: id };
    }
    for (const k of hazirKalem) {
      if (k.tip === "cihaz") { const c = d.cihazlar[k.cihazId]; c.stok = "satildi"; c.rezerve = null; c.satisId = id; c.satisT = olay.t; c.satisFiyat = k.fiyat; gecmisEkle(c, olay, `Satıldı (Satış #${no}, ${tl(k.fiyat)})`); }
      else { const u = d.urunler[k.urunId]; u.stok[s.subeId] = (u.stok[s.subeId] || 0) - k.adet; }
    }
    for (const o of odemeler) {
      if (o.yontem === "veresiye") cariEkle(d, olay, kisi, o.tutar, `Satış #${no} (veresiye)`, { tip: "satis", id });
      else kasaEkle(d, olay, { subeId: s.subeId, tur: "giris", yontem: o.yontem, tutar: o.tutar, kategori: "Satış", aciklama: `Satış #${no}${o.taksit > 1 ? ` · ${o.taksit} taksit` : ""}`, ref: { tip: "satis", id } });
    }
    if (odenecek < 0) kasaEkle(d, olay, { subeId: s.subeId, tur: "cikis", yontem: s.takasFarkYontem || "nakit", tutar: -odenecek, kategori: "Takas farkı ödendi", aciklama: `Satış #${no}`, ref: { tip: "satis", id } });
    maliyet = kurus(maliyet);
    const p = d.personel[personelId];
    d.satislar[id] = {
      id, no, t: olay.t, u: olay.u, subeId: s.subeId, personelId, kisiId: kisi?.id || null,
      kalemler: hazirKalem, takas: takasIds, takasToplam, odemeler, toplam, odenecek, maliyet, komisyon,
      kar: kurus(toplam - maliyet - komisyon), kdv: kurus(kdv), primOran: p?.prim || 0,
      garantiGun: Math.max(0, tamSayi(s.garantiGun ?? d.ayar.garantiGun)), fatura: { kesildi: !!s.fatura?.kesildi, no: s.fatura?.no || "" },
      not: s.not || "", iptal: null,
    };
    logEkle(d, olay, `Satış #${no}: ${hazirKalem.map((k) => k.tip === "cihaz" ? k.kod : k.ad + (k.adet > 1 ? " ×" + k.adet : "")).join(", ")} · ${tl(toplam)}${kisi ? " · " + kisi.ad : ""}`);
  },

  "satis.iptal"(d, v, olay) {
    const s = d.satislar[v.id];
    if (!s) hata("Satış bulunamadı."); if (s.iptal) hata("Bu satış zaten iptal edilmiş.");
    const takasSatilmis = s.takas.map((id) => d.cihazlar[id]).find((c) => c && !aktifMi(c));
    if (takasSatilmis) hata(`Takas cihazı ${takasSatilmis.kod} satılmış/çıkmış; önce o işlemi geri alın.`);
    for (const k of s.kalemler) {
      if (k.tip === "cihaz") { const c = d.cihazlar[k.cihazId]; if (c) { c.stok = "stokta"; c.satisId = null; c.satisT = null; c.satisFiyat = null; gecmisEkle(c, olay, `Satış #${s.no} iptal, stoğa döndü`); } }
      else { const u = d.urunler[k.urunId]; if (u) u.stok[s.subeId] = (u.stok[s.subeId] || 0) + k.adet; }
    }
    for (const id of s.takas) { const c = d.cihazlar[id]; if (c) { c.stok = "cikti"; c.cikis = { t: olay.t, neden: "Takas iadesi (satış iptali)" }; gecmisEkle(c, olay, "Satış iptal: takas cihazı müşteriye iade"); } }
    const takasAlim = Object.values(d.alimlar).find((a) => a.satisId === s.id);
    if (takasAlim) takasAlim.iptal = { t: olay.t, u: olay.u, neden: "Satış iptali" };
    for (const o of s.odemeler) {
      if (o.yontem === "veresiye") { const k = d.kisiler[s.kisiId]; if (k) cariEkle(d, olay, k, -o.tutar, `Satış #${s.no} iptal`, { tip: "satis", id: s.id }); }
      else kasaEkle(d, olay, { subeId: s.subeId, tur: "cikis", yontem: o.yontem, tutar: o.tutar, kategori: "Satış iadesi", aciklama: `Satış #${s.no} iptal`, ref: { tip: "satis", id: s.id } });
    }
    if (s.odenecek < 0) kasaEkle(d, olay, { subeId: s.subeId, tur: "giris", yontem: "nakit", tutar: -s.odenecek, kategori: "Satış iadesi", aciklama: `Satış #${s.no} iptal · takas farkı geri`, ref: { tip: "satis", id: s.id } });
    s.iptal = { t: olay.t, u: olay.u, neden: v.neden || "" };
    logEkle(d, olay, `Satış #${s.no} iptal edildi${v.neden ? ": " + v.neden : ""}`);
  },

  // ---- Teknik servis ----
  "servis.kaydet"(d, v, olay) {
    const s = v.servis || {};
    const eski = s.id ? d.servisler[s.id] : null;
    if (eski && ["teslim", "iade"].includes(eski.durum)) hata("Kapanmış servis kaydı düzenlenemez.");
    sube(d, s.subeId || eski?.subeId);
    const kisi = kisiHazirla(d, { kisiId: s.kisiId, kisi: s.kisi }, "musteri", olay);
    if (!kisi) hata("Müşteri adı gerekli.");
    if (!kisi.telefon) hata("Müşteri telefonu gerekli (hazır olunca haber vermek için).");
    const cihaz = { model: String(s.cihaz?.model || "").trim(), imei: String(s.cihaz?.imei || "").replace(/\s/g, ""), renk: s.cihaz?.renk || "", seri: s.cihaz?.seri || "" };
    if (!cihaz.model) hata("Cihaz modeli gerekli.");
    if (!String(s.sikayet || "").trim()) hata("Arıza / şikâyet yazın.");
    const kapora = eski ? eski.kapora : kurus(s.kapora);
    if (kapora < 0) hata("Kapora negatif olamaz.");
    d.kisiler[kisi.id] = kisi;
    if (eski) {
      Object.assign(eski, { kisiId: kisi.id, cihaz, sikayet: s.sikayet, onInceleme: s.onInceleme || "", teslimAlinanlar: s.teslimAlinanlar || "", tahminiUcret: kurus(s.tahminiUcret), tahminiTeslim: s.tahminiTeslim || "", teknisyenId: s.teknisyenId || eski.teknisyenId || null, garantili: !!s.garantili });
      eski.gecmis.push({ t: olay.t, u: olay.u, ne: "Kayıt güncellendi" });
      logEkle(d, olay, `Servis #${eski.no} güncellendi`);
      return;
    }
    const id = s.id || "sv-" + olay.id;
    d.sayac.servis += 1;
    d.servisler[id] = {
      id, no: d.sayac.servis, t: olay.t, u: olay.u, subeId: s.subeId, kisiId: kisi.id, cihaz,
      sikayet: s.sikayet, onInceleme: s.onInceleme || "", teslimAlinanlar: s.teslimAlinanlar || "",
      tahminiUcret: kurus(s.tahminiUcret), kapora, kaporaYontem: s.kaporaYontem || "nakit", tahminiTeslim: s.tahminiTeslim || "",
      teknisyenId: s.teknisyenId || null, garantili: !!s.garantili, satisId: s.satisId || null,
      durum: "alindi", gecmis: [{ t: olay.t, u: olay.u, ne: "Teslim alındı" }], teslim: null,
    };
    if (kapora > 0) kasaEkle(d, olay, { subeId: s.subeId, tur: "giris", yontem: s.kaporaYontem || "nakit", tutar: kapora, kategori: "Servis kaporası", aciklama: `Servis #${d.sayac.servis} · ${kisi.ad}`, ref: { tip: "servis", id } });
    logEkle(d, olay, `Servis #${d.sayac.servis} açıldı: ${cihaz.model} · ${kisi.ad}`);
  },

  // Sade servis: yapılan iş ve alınan para tek kayıtta
  "servis.hizli"(d, v, olay) {
    sube(d, v.subeId);
    const kisi = kisiHazirla(d, { kisiId: v.kisiId, kisi: v.kisi }, "musteri", olay);
    if (!String(v.model || "").trim()) hata("Cihaz modeli gerekli.");
    if (!String(v.islem || "").trim()) hata("Yapılan işlemi yazın.");
    const ucret = kurus(v.ucret), parca = kurus(v.parcaMaliyet);
    if (ucret < 0 || parca < 0) hata("Tutar negatif olamaz.");
    const yontem = v.yontem || "nakit";
    if (!ODEME[yontem]) hata("Ödeme şekli geçersiz.");
    if (yontem === "veresiye" && !kisi) hata("Veresiye için müşteri adı girin.");
    const id = v.id || "sv-" + olay.id;
    if (d.servisler[id]) hata("Bu kayıt zaten var.");
    if (kisi) d.kisiler[kisi.id] = kisi;
    d.sayac.servis += 1;
    const komisyon = yontem === "kart" ? kurus(ucret * komisyonOrani(d.ayar, 1) / 100) : 0;
    d.servisler[id] = { id, no: d.sayac.servis, t: olay.t, u: olay.u, subeId: v.subeId, kisiId: kisi?.id || null, cihaz: { model: v.model, imei: "", renk: "" }, sikayet: v.islem, onInceleme: "", teslimAlinanlar: "", tahminiUcret: ucret, kapora: 0, kaporaYontem: "nakit", tahminiTeslim: "", teknisyenId: olay.u, garantili: false, satisId: null, durum: "teslim",
      gecmis: [{ t: olay.t, u: olay.u, ne: `${v.islem} · ${tl(ucret)}` }], teslim: { t: olay.t, u: olay.u, ucret, parcaMaliyet: parca, odemeler: ucret ? [{ yontem, tutar: ucret, taksit: 1 }] : [], komisyon, kar: kurus(ucret - parca - komisyon), not: "" } };
    if (ucret > 0) {
      if (yontem === "veresiye") cariEkle(d, olay, kisi, ucret, `Servis #${d.sayac.servis}`, { tip: "servis", id });
      else kasaEkle(d, olay, { subeId: v.subeId, tur: "giris", yontem, tutar: ucret, kategori: "Servis", aciklama: `${v.model} · ${v.islem}`, ref: { tip: "servis", id } });
    }
    logEkle(d, olay, `Servis #${d.sayac.servis}: ${v.model} · ${v.islem} · ${tl(ucret)}`);
  },

  // Botun cevaplamadığı, personele bıraktığı mesaj (her kanal: WhatsApp, Instagram, SMS…)
  "mesaj.gelen"(d, v, olay) {
    const kanal = KANALLAR[v.kanal] ? v.kanal : "whatsapp";
    const metin = String(v.metin || "").trim();
    const telefon = v.telefon ? telefonDuzenle(v.telefon) : "";
    const hedef = String(v.hedef || "").slice(0, 120), kullanici = String(v.kullanici || "").replace(/^@/, "").slice(0, 60);
    const eposta = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.eposta || "") ? String(v.eposta).slice(0, 120) : "";
    if (!metin || !(telefon || hedef || kullanici || eposta)) hata("Eksik mesaj.");
    (d.mesajlar ||= []).push({ id: olay.id, t: olay.t, kanal, telefon, hedef, kullanici, eposta, ad: String(v.ad || "").slice(0, 80), metin: metin.slice(0, 1000), subeId: d.subeler[v.subeId] ? v.subeId : "", neden: String(v.neden || "").slice(0, 120), oneri: String(v.oneri || "").slice(0, 1500), hesap: String(v.hesap || "").slice(0, 80), durum: "bekliyor" });
    if (d.mesajlar.length > 500) d.mesajlar.splice(0, d.mesajlar.length - 500);
  },
  // eski ad (WhatsApp webhook'u ve eski kayıtlar için)
  "wa.mesaj"(d, v, olay) { return ISLEYICILER["mesaj.gelen"](d, { ...v, kanal: v.kanal || "whatsapp" }, olay); },
  "mesaj.cevap"(d, v, olay) {
    const m = (d.mesajlar || []).find((x) => x.id === v.id);
    if (!m) hata("Mesaj bulunamadı.");
    m.durum = "cevaplandi"; m.kapatan = olay.u; m.kapatT = olay.t;
    if (v.metin) m.yanit = { metin: String(v.metin).slice(0, 1000), yontem: v.yontem === "api" ? "api" : "uygulama" };
  },
  "wa.kapat"(d, v, olay) { return ISLEYICILER["mesaj.cevap"](d, { id: v.id }, olay); },

  "servis.durum"(d, v, olay) {
    const s = d.servisler[v.id]; if (!s) hata("Servis kaydı bulunamadı.");
    if (["teslim", "iade"].includes(s.durum)) hata("Bu servis kaydı kapanmış.");
    if (!SERVIS_DURUM[v.durum] || v.durum === "teslim") hata("Geçersiz durum.");
    if (v.durum === "iade" && s.kapora > 0) kasaEkle(d, olay, { subeId: s.subeId, tur: "cikis", yontem: s.kaporaYontem || "nakit", tutar: s.kapora, kategori: "Kapora iadesi", aciklama: `Servis #${s.no} tamirsiz iade`, ref: { tip: "servis", id: s.id } });
    s.durum = v.durum;
    if (v.tahminiUcret != null && v.tahminiUcret !== "") s.tahminiUcret = kurus(v.tahminiUcret);
    s.gecmis.push({ t: olay.t, u: olay.u, ne: SERVIS_DURUM[v.durum] + (v.not ? ` · ${v.not}` : "") });
    if (v.durum === "iade") s.teslim = { t: olay.t, u: olay.u, ucret: 0, parcaMaliyet: 0, odemeler: [], komisyon: 0, kar: 0 };
    logEkle(d, olay, `Servis #${s.no} → ${SERVIS_DURUM[v.durum]}`);
  },

  "servis.teslim"(d, v, olay) {
    const s = d.servisler[v.id]; if (!s) hata("Servis kaydı bulunamadı.");
    if (["teslim", "iade"].includes(s.durum)) hata("Bu servis kaydı kapanmış.");
    const ucret = kurus(v.ucret), parca = kurus(v.parcaMaliyet);
    if (ucret < 0 || parca < 0) hata("Tutarlar negatif olamaz.");
    const kalan = kurus(ucret - s.kapora);
    const odemeler = (v.odemeler || []).map((o) => ({ yontem: o.yontem, tutar: kurus(o.tutar), taksit: 1 })).filter((o) => o.tutar > 0);
    for (const o of odemeler) if (!ODEME[o.yontem]) hata("Ödeme şekli geçersiz.");
    const kisi = d.kisiler[s.kisiId];
    if (odemeler.some((o) => o.yontem === "veresiye") && !kisi) hata("Veresiye için müşteri gerekli.");
    const odenen = kurus(odemeler.reduce((a, o) => a + o.tutar, 0));
    if (kalan > 0 && Math.abs(odenen - kalan) > 0.009) hata(`Ödemeler (${tl(odenen)}) kalan tutara (${tl(kalan)}) eşit olmalı.`);
    if (kalan <= 0 && odenen > 0) hata("Kapora ücreti karşılıyor; ek ödeme girmeyin.");
    let komisyon = 0;
    for (const o of odemeler) {
      if (o.yontem === "kart") { o.oran = komisyonOrani(d.ayar, 1); o.komisyon = kurus(o.tutar * o.oran / 100); komisyon += o.komisyon; }
      if (o.yontem === "veresiye") cariEkle(d, olay, kisi, o.tutar, `Servis #${s.no} (veresiye)`, { tip: "servis", id: s.id });
      else kasaEkle(d, olay, { subeId: s.subeId, tur: "giris", yontem: o.yontem, tutar: o.tutar, kategori: "Servis", aciklama: `Servis #${s.no}`, ref: { tip: "servis", id: s.id } });
    }
    if (kalan < 0) kasaEkle(d, olay, { subeId: s.subeId, tur: "cikis", yontem: s.kaporaYontem || "nakit", tutar: -kalan, kategori: "Kapora iadesi", aciklama: `Servis #${s.no} kapora farkı`, ref: { tip: "servis", id: s.id } });
    s.durum = "teslim";
    s.teslim = { t: olay.t, u: olay.u, ucret, parcaMaliyet: parca, odemeler, komisyon: kurus(komisyon), kar: kurus(ucret - parca - komisyon), not: v.not || "", garantiGun: tamSayi(v.garantiGun) };
    s.gecmis.push({ t: olay.t, u: olay.u, ne: `Teslim edildi · ${tl(ucret)}` });
    logEkle(d, olay, `Servis #${s.no} teslim edildi · ${tl(ucret)}`);
  },

  // ---- Kasa ve cari ----
  "kasa.hareket"(d, v, olay) {
    sube(d, v.subeId);
    const tutar = kurus(v.tutar);
    if (tutar <= 0) hata("Tutar 0'dan büyük olmalı.");
    if (!["giris", "cikis"].includes(v.tur)) hata("Giriş mi çıkış mı seçin.");
    if (!["nakit", "kart", "havale"].includes(v.yontem)) hata("Yöntem geçersiz.");
    if (!v.kategori) hata("Kategori seçin.");
    kasaEkle(d, olay, { subeId: v.subeId, tur: v.tur, yontem: v.yontem, tutar, kategori: v.kategori, aciklama: v.aciklama || "" });
    logEkle(d, olay, `Kasa ${v.tur === "giris" ? "girişi" : "çıkışı"}: ${v.kategori} · ${tl(tutar)}${v.aciklama ? " · " + v.aciklama : ""}`);
  },

  "kasa.gunsonu"(d, v, olay) {
    sube(d, v.subeId);
    const sayilan = kurus(v.sayilan);
    if (sayilan < 0) hata("Sayılan tutar negatif olamaz.");
    const beklenen = nakitBakiye(d, v.subeId);
    const fark = kurus(sayilan - beklenen);
    d.gunSonu.push({ id: olay.id, t: olay.t, u: olay.u, subeId: v.subeId, gun: gunAnahtari(olay.t), beklenen, sayilan, fark, not: v.not || "" });
    if (fark !== 0) kasaEkle(d, olay, { subeId: v.subeId, tur: fark > 0 ? "giris" : "cikis", yontem: "nakit", tutar: Math.abs(fark), kategori: "Kasa sayım farkı", aciklama: "Gün sonu sayımı" });
    logEkle(d, olay, `Gün sonu (${d.subeler[v.subeId].ad}): beklenen ${tl(beklenen)}, sayılan ${tl(sayilan)}${fark ? ", fark " + tl(fark) : ""}`);
  },

  "cari.hareket"(d, v, olay) {
    const k = d.kisiler[v.kisiId]; if (!k) hata("Kişi bulunamadı.");
    const tutar = kurus(v.tutar);
    if (tutar <= 0) hata("Tutar 0'dan büyük olmalı.");
    const tur = v.tur;
    if (!["tahsilat", "odeme", "borc", "alacak"].includes(tur)) hata("İşlem türü geçersiz.");
    const kasali = tur === "tahsilat" || tur === "odeme";
    if (kasali) { sube(d, v.subeId); if (!["nakit", "kart", "havale"].includes(v.yontem)) hata("Yöntem geçersiz."); }
    const yon = { tahsilat: -tutar, odeme: tutar, borc: -tutar, alacak: tutar }[tur];
    const etiket = { tahsilat: "Tahsilat", odeme: "Ödeme", borc: "Borç kaydı", alacak: "Alacak kaydı" }[tur];
    cariEkle(d, olay, k, yon, `${etiket}${v.aciklama ? " · " + v.aciklama : ""}`, { tip: "cari", id: olay.id });
    if (kasali) kasaEkle(d, olay, { subeId: v.subeId, tur: tur === "tahsilat" ? "giris" : "cikis", yontem: v.yontem, tutar, kategori: tur === "tahsilat" ? "Cari tahsilat" : "Cari ödeme", aciklama: k.ad });
    logEkle(d, olay, `${etiket}: ${k.ad} · ${tl(tutar)}`);
  },
};

function mevcutToplam(u) { return Object.values(u.stok || {}).reduce((a, b) => a + (b || 0), 0); }
const urunToplamStok = mevcutToplam;

// ---------------------------------------------------------------------
//  Hesaplamalar
// ---------------------------------------------------------------------
function nakitBakiye(d, subeId) {
  let b = 0;
  for (const k of d.kasa) if (k.yontem === "nakit" && (!subeId || k.subeId === subeId)) b += k.tur === "giris" ? k.tutar : -k.tutar;
  return kurus(b);
}

function giderMi(k) { return k.tur === "cikis" && GIDER_KATEGORI.includes(k.kategori); }

function aralik(ad, bugun = new Date()) {
  const g = gunAnahtari(bugun.toISOString());
  const [y, m, gg] = g.split("-").map(Number);
  const tarih = (yy, mm, dd) => new Date(Date.UTC(yy, mm - 1, dd)).toISOString().slice(0, 10);
  const haftaGun = (new Date(Date.UTC(y, m - 1, gg)).getUTCDay() + 6) % 7;
  switch (ad) {
    case "bugun": return { bas: g, bit: g };
    case "dun": { const t = tarih(y, m, gg - 1); return { bas: t, bit: t }; }
    case "hafta": return { bas: tarih(y, m, gg - haftaGun), bit: g };
    case "ay": return { bas: tarih(y, m, 1), bit: g };
    case "gecenay": return { bas: tarih(y, m - 1, 1), bit: tarih(y, m, 0) };
    case "yil": return { bas: tarih(y, 1, 1), bit: g };
    default: return { bas: "2000-01-01", bit: g };
  }
}

function rapor(d, { bas, bit, subeId } = {}) {
  const icinde = (t) => { const g = gunAnahtari(t); return (!bas || g >= bas) && (!bit || g <= bit); };
  const sb = (x) => !subeId || x.subeId === subeId;
  const r = {
    satisAdet: 0, cihazAdet: 0, urunAdet: 0, ciro: 0, maliyet: 0, komisyon: 0, brutKar: 0, kdv: 0,
    takasAdet: 0, takasToplam: 0, alimAdet: 0, alimToplam: 0,
    servisAdet: 0, servisCiro: 0, servisKar: 0, gider: 0, net: 0,
    odeme: { nakit: 0, kart: 0, havale: 0, veresiye: 0 },
    personel: {}, sube: {}, model: {}, gunluk: {}, giderKalem: {},
  };
  for (const s of Object.values(d.satislar)) {
    if (s.iptal || !sb(s) || !icinde(s.t)) continue;
    r.satisAdet++; r.ciro += s.toplam; r.maliyet += s.maliyet; r.komisyon += s.komisyon; r.brutKar += s.kar; r.kdv += s.kdv || 0;
    r.takasAdet += s.takas.length; r.takasToplam += s.takasToplam;
    for (const o of s.odemeler) r.odeme[o.yontem] = (r.odeme[o.yontem] || 0) + o.tutar;
    for (const k of s.kalemler) {
      if (k.tip === "cihaz") {
        r.cihazAdet++;
        const m = (r.model[k.model || k.ad] ||= { adet: 0, ciro: 0, kar: 0 });
        m.adet++; m.ciro += k.fiyat; m.kar += k.fiyat - k.maliyet;
      } else r.urunAdet += k.adet;
    }
    const p = (r.personel[s.personelId] ||= { adet: 0, ciro: 0, kar: 0, prim: 0 });
    p.adet++; p.ciro += s.toplam; p.kar += s.kar; p.prim += Math.max(0, s.kar) * (s.primOran || 0) / 100;
    const ss = (r.sube[s.subeId] ||= { adet: 0, ciro: 0, kar: 0 });
    ss.adet++; ss.ciro += s.toplam; ss.kar += s.kar;
    const g = (r.gunluk[gunAnahtari(s.t)] ||= { ciro: 0, kar: 0, adet: 0 }); g.ciro += s.toplam; g.kar += s.kar; g.adet++;
  }
  for (const a of Object.values(d.alimlar)) {
    if (a.iptal || !sb(a) || !icinde(a.t) || a.tur === "acilis") continue;
    r.alimAdet += a.cihazlar.length; r.alimToplam += a.toplam;
  }
  for (const s of Object.values(d.servisler)) {
    if (s.durum !== "teslim" || !s.teslim || !sb(s) || !icinde(s.teslim.t)) continue;
    r.servisAdet++; r.servisCiro += s.teslim.ucret; r.servisKar += s.teslim.kar;
    const g = (r.gunluk[gunAnahtari(s.teslim.t)] ||= { ciro: 0, kar: 0, adet: 0 }); g.kar += s.teslim.kar;
  }
  for (const k of d.kasa) {
    if (!giderMi(k) || !sb(k) || !icinde(k.t)) continue;
    r.gider += k.tutar; r.giderKalem[k.kategori] = (r.giderKalem[k.kategori] || 0) + k.tutar;
  }
  // Genel prim: işletmecinin tüm satışların brüt kârından aldığı pay
  for (const p of Object.values(d.personel)) {
    if (!p.genelPrim || !p.aktif) continue;
    const x = (r.personel[p.id] ||= { adet: 0, ciro: 0, kar: 0, prim: 0 });
    x.genelPrim = Math.max(0, r.brutKar) * p.genelPrim / 100;
    x.kendiPrim = x.prim;
    x.prim += x.genelPrim;
  }
  r.net = r.brutKar + r.servisKar - r.gider;
  for (const k of ["ciro", "maliyet", "komisyon", "brutKar", "kdv", "takasToplam", "alimToplam", "servisCiro", "servisKar", "gider", "net"]) r[k] = kurus(r[k]);
  r.ortalamaKar = r.satisAdet ? kurus(r.brutKar / r.satisAdet) : 0;
  return r;
}

function stokOzeti(d, subeId) {
  const cihazlar = Object.values(d.cihazlar).filter((c) => aktifMi(c) && (!subeId || c.subeId === subeId));
  const yas = { "0-15": 0, "16-30": 0, "31-60": 0, "60+": 0 };
  let alis = 0, etiket = 0;
  for (const c of cihazlar) {
    alis += c.alis || 0; etiket += c.etiket || 0;
    const g = gunFarki(c.alimT);
    yas[g <= 15 ? "0-15" : g <= 30 ? "16-30" : g <= 60 ? "31-60" : "60+"]++;
  }
  const urunler = Object.values(d.urunler).filter((u) => u.aktif !== false);
  let urunAdet = 0, urunDeger = 0;
  const kritik = [];
  for (const u of urunler) {
    const adet = subeId ? (u.stok[subeId] || 0) : mevcutToplam(u);
    urunAdet += adet; urunDeger += adet * (u.alis || 0);
    if (u.kritik && adet <= u.kritik) kritik.push({ id: u.id, ad: u.ad, adet });
  }
  return {
    cihazAdet: cihazlar.length, alis: kurus(alis), etiket: kurus(etiket), yas,
    sifir: cihazlar.filter((c) => c.durum === "sifir").length,
    ikinciel: cihazlar.filter((c) => c.durum === "ikinciel").length,
    yenilenmis: cihazlar.filter((c) => c.durum === "yenilenmis").length,
    rezerve: cihazlar.filter((c) => c.stok === "rezerve").length,
    imeiBekleyen: cihazlar.filter((c) => c.tur === "telefon" && !c.imeiKontrol).length,
    urunAdet, urunDeger: kurus(urunDeger), kritik,
  };
}

function cihazAra(d, metin, { subeId, durum, stok = "aktif", tur } = {}) {
  const parcalar = sade(metin).split(/\s+/).filter(Boolean);
  return Object.values(d.cihazlar).filter((c) => {
    if (stok === "aktif" ? !aktifMi(c) : stok !== "hepsi" && c.stok !== stok) return false;
    if (subeId && c.subeId !== subeId) return false;
    if (durum && c.durum !== durum) return false;
    if (tur && c.tur !== tur) return false;
    if (!parcalar.length) return true;
    const samanlik = sade([c.kod, c.marka, c.model, c.hafiza, c.renk, c.imei, c.imei2, c.seri, DURUMLAR[c.durum], c.kozmetik, c.aciklama].join(" "));
    return parcalar.every((p) => samanlik.includes(p));
  });
}

// ---------------------------------------------------------------------
//  Paylaşım: WhatsApp stok metni ve dış API (müşteriye görünür alanlar)
// ---------------------------------------------------------------------
function cihazOzellik(c) {
  const parca = [DURUMLAR[c.durum]];
  if (c.durum !== "sifir" && c.kozmetik) parca.push("kozmetik " + kozmetikSoz(c.kozmetik));
  if (c.pil != null && c.durum !== "sifir") parca.push(`pil %${c.pil}`);
  parca.push(c.degisen?.length ? "değişen: " + c.degisen.join(", ") : (c.durum === "sifir" ? "" : "değişen yok"));
  parca.push(KAYIT[c.kayit]);
  if (c.garanti !== "yok") parca.push(GARANTI[c.garanti] + (c.garantiBitis ? ` (${tarihYaz(c.garantiBitis)}'e kadar)` : ""));
  if (c.kutu) parca.push("kutulu");
  return parca.filter(Boolean).join(" · ");
}

function apiCihaz(d, c, fiyatGoster = true) {
  return {
    kod: c.kod, tur: CIHAZ_TURLERI[c.tur], marka: c.marka, model: c.model, hafiza: c.hafiza, renk: c.renk,
    durum: DURUMLAR[c.durum], kozmetik: c.durum === "sifir" ? null : kozmetikPuan(c.kozmetik), kozmetikDurum: c.durum === "sifir" ? null : kozmetikSoz(c.kozmetik), pil: c.durum === "sifir" ? 100 : c.pil,
    degisenParcalar: c.degisen || [], kayit: KAYIT[c.kayit], garanti: GARANTI[c.garanti], garantiBitis: c.garantiBitis || null,
    kutu: !!c.kutu, fatura: !!c.faturaVar, fiyat: fiyatGoster ? c.etiket || null : null,
    sube: d.subeler[c.subeId]?.ad || "", rezerve: c.stok === "rezerve", aciklama: c.aciklama || "",
    ozet: `${cihazAdi(c)} — ${cihazOzellik(c)}`,
  };
}

function apiStok(d, sorgu = {}) {
  const ayar = d.ayar.api || {};
  const subeId = sorgu.sube ? Object.values(d.subeler).find((s) => sade(s.ad) === sade(sorgu.sube))?.id || "__yok" : undefined;
  const durum = sorgu.durum ? Object.keys(DURUMLAR).find((k) => sade(DURUMLAR[k]).replace(/\s/g, "") === sade(sorgu.durum).replace(/[\s-]/g, "") || k === sorgu.durum) || "__yok" : undefined;
  let liste = cihazAra(d, sorgu.ara || sorgu.model || "", { subeId, durum });
  liste = liste.filter((c) => c.stok === "stokta" || (ayar.rezervedeGoster && c.stok === "rezerve"));
  const max = sayi(sorgu.enFazla || sorgu.maxFiyat), min = sayi(sorgu.enAz || sorgu.minFiyat);
  if (max) liste = liste.filter((c) => c.etiket && c.etiket <= max);
  if (min) liste = liste.filter((c) => c.etiket >= min);
  liste.sort((a, b) => a.model.localeCompare(b.model, "tr") || (a.etiket || 0) - (b.etiket || 0));
  const cihazlar = liste.slice(0, Math.max(1, Math.min(200, tamSayi(sorgu.limit) || 100))).map((c) => apiCihaz(d, c, ayar.fiyatGoster !== false));
  const urunler = Object.values(d.urunler).filter((u) => u.aktif !== false && mevcutToplam(u) > 0 && (!sorgu.ara || sade(u.ad + " " + u.kategori).includes(sade(sorgu.ara))))
    .slice(0, 100).map((u) => ({ ad: u.ad, kategori: u.kategori, fiyat: ayar.fiyatGoster !== false ? u.satis || null : null, stokVar: true }));
  return {
    magaza: d.ayar.magaza.ad, telefon: d.ayar.magaza.telefon || "",
    subeler: Object.values(d.subeler).filter((s) => s.aktif).map((s) => ({ ad: s.ad, adres: s.adres, telefon: s.telefon })),
    guncelleme: new Date().toISOString(), adet: cihazlar.length, cihazlar, urunler,
    not: "Fiyatlar ve stok anlık değişebilir; kesin bilgi için mağazayı arayın.",
  };
}

function stokMetni(d, liste, { baslik = true, fiyat = true } = {}) {
  const satirlar = [];
  if (baslik) satirlar.push(`*${d.ayar.magaza.ad} · Güncel stok* (${tarihYaz(new Date().toISOString())})`, "");
  const gruplar = {};
  for (const c of liste) (gruplar[c.model] ||= []).push(c);
  for (const model of Object.keys(gruplar).sort((a, b) => a.localeCompare(b, "tr"))) {
    satirlar.push(`*${model}*`);
    for (const c of gruplar[model].sort((a, b) => (a.etiket || 0) - (b.etiket || 0))) {
      const p = [c.hafiza, c.renk, DURUMLAR[c.durum]];
      if (c.durum !== "sifir") { if (c.kozmetik) p.push(kozmetikSoz(c.kozmetik)); if (c.pil != null) p.push(`pil %${c.pil}`); if (c.degisen?.length) p.push("değişen: " + c.degisen.join("/")); }
      if (c.kayit !== "tr") p.push(KAYIT[c.kayit]);
      if (c.garanti !== "yok") p.push(GARANTI[c.garanti]);
      satirlar.push(`• ${p.filter(Boolean).join(" · ")}${fiyat && c.etiket ? " — " + tl(c.etiket) : ""}${Object.keys(d.subeler).length > 1 ? ` (${d.subeler[c.subeId]?.ad || ""})` : ""}`);
    }
    satirlar.push("");
  }
  if (!liste.length) satirlar.push("Şu an stokta uygun cihaz yok.");
  if (d.ayar.magaza.telefon) satirlar.push(`Bilgi ve rezervasyon: ${telefonGoster(d.ayar.magaza.telefon)}`);
  return satirlar.join("\n").trim();
}

function apiMetin(d, sonuc) {
  // yapay zekâ / WhatsApp botu için düz metin özet
  const s = [`${sonuc.magaza} stok listesi (${tarihYaz(sonuc.guncelleme, true)}). ${sonuc.adet} cihaz.`];
  for (const c of sonuc.cihazlar) s.push(`- [${c.kod}] ${c.ozet}${c.fiyat ? " — " + tl(c.fiyat) : ""} — ${c.sube}${c.rezerve ? " (rezerve)" : ""}`);
  if (sonuc.urunler.length) s.push("Aksesuarlar: " + sonuc.urunler.map((u) => u.ad + (u.fiyat ? ` (${tl(u.fiyat)})` : "")).join("; "));
  s.push(sonuc.not);
  return s.join("\n");
}

// ---------------------------------------------------------------------
//  Rol filtresi: personel alış fiyatı/kârı görmesin (ayar kapalıysa)
// ---------------------------------------------------------------------
function alisGorur(d, kullanici) {
  return kullanici?.rol === "yonetici" || !!d.ayar.personelAlisGorur;
}

function durumFiltrele(d, kullanici) {
  // PIN özetleri hiçbir zaman, API anahtarı yönetici dışında kimseye gönderilmez.
  // Alış fiyatı/kâr gizleme ekran düzeyindedir (bkz. alisGorur).
  const x = klon(d);
  for (const p of Object.values(x.personel)) { delete p.pinOzet; delete p.pinTuz; }
  if (kullanici?.rol !== "yonetici") x.ayar.api = { ...x.ayar.api, anahtar: x.ayar.api.anahtar ? "••••" : "" };
  return x;
}

function olayFiltrele(olay, d, kullanici) {
  // PIN özeti yerine yer tutucu: istemcideki doğrulama geçsin ama özet sızmasın
  const o = klon(olay);
  for (const p of [o.veri?.personel, o.veri?.yonetici]) if (p) { if (p.pinOzet) p.pinOzet = "gizli"; delete p.pinTuz; }
  if (o.tip === "api.anahtar" && kullanici?.rol !== "yonetici") o.veri.anahtar = o.veri.anahtar ? "••••" : "";
  return o;
}

// ---------------------------------------------------------------------
//  WhatsApp: müşterinin yazdığı soruyu anlayıp stoktan sıcak bir cevap yaz
//  Örn. "iPhone 13 var mı beyaz 128 ikinci el" → model, renk, hafıza, durum
// ---------------------------------------------------------------------
function soruCoz(metin) {
  const t = " " + sade(metin).replace(/['’`]/g, "").replace(/iphone|ipone|ayfon|aypon/g, " iphone ").replace(/(\d)([a-z])/g, "$1 $2").replace(/([a-z])(\d)/g, "$1 $2").replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ") + " ";
  let model = null;
  for (const m of [...IPHONE_MODELLERI].sort((a, b) => b.model.length - a.model.length)) {
    const anahtar = sade(m.model).replace("iphone ", "").replace(/[()\.]/g, "").replace(/\s+/g, " ").trim();
    const kisa = anahtar.replace(" pro max", " promax");
    if (t.includes(" " + anahtar + " ") || t.includes(" " + kisa + " ") || t.includes(" " + anahtar.replace(/ /g, "") + " ")) { model = m; break; }
  }
  const hm = t.match(/ (64|128|256|512|1|2) ?(gb|tb|g)? /);
  let hafiza = null;
  if (hm) hafiza = ["1", "2"].includes(hm[1]) ? (hm[2] === "tb" ? hm[1] + " TB" : null) : hm[1] + " GB";
  let renk = null;
  const renkler = model ? model.renkler : IPHONE_MODELLERI.flatMap((m) => m.renkler);
  const ilk = (x) => sade(x).replace(/[()]/g, "").split(" ")[0];
  for (const r of renkler) if (t.includes(" " + sade(r.halk) + " ") || t.includes(" " + sade(r.apple) + " ") || (ilk(r.apple).length >= 5 && t.includes(" " + ilk(r.apple) + " "))) { renk = r; break; }
  const durum = / ikinci ?el | 2 ?el | 2\.el | kullanilmis /.test(t) ? "ikinciel" : / sifir | yeni | kapali kutu /.test(t) ? "sifir" : / yenilenmis /.test(t) ? "yenilenmis" : null;
  return { model: model?.model || null, hafiza, renk, durum };
}


function cihazSatiri(c) {
  const p = [c.hafiza, DURUMLAR[c.durum].toLocaleLowerCase("tr")];
  if (c.durum !== "sifir") {
    p.push(kozmetikSoz(c.kozmetik));
    if (c.pil != null) p.push(`pil %${c.pil}`);
    p.push(c.degisen?.length ? `değişen: ${c.degisen.join(", ").toLocaleLowerCase("tr")}` : "değişen parça yok");
    if (c.kutu) p.push("kutulu");
  } else p.push(c.garanti === "apple" ? "Apple garantili" : "garantili");
  if (c.kayit !== "tr") p.push(KAYIT[c.kayit].toLocaleLowerCase("tr"));
  return `📱 ${c.model}${c.renk ? " " + c.renk : ""} · ${p.join(" · ")}${c.etiket ? ` — *${tl(c.etiket)}*` : ""}`;
}
function subeKunyesi(s) {
  if (!s) return "";
  return [`📍 *${s.ad} mağazamız:* ${s.adres || ""}`, s.tarif ? `🧭 ${s.tarif}` : "", s.saat ? `🕙 ${s.saat}` : "", s.harita ? `🗺️ ${s.harita}` : "", s.telefon ? `📞 ${telefonGoster(s.telefon)}` : ""].filter(Boolean).join("\n");
}
const RE = {
  pazarlik: /son fiyat|en son|indirim|pazarlik|dusermisiniz|dusun|dusersiniz|kirarsiniz|olur mu .*bin|ne kadar olur en|yuvarla/,
  sikayet: /iade|sikayet|bozuldu|arizali|calismiyor|sorun var|problem|dolandir|rezalet|kandir|magdur|tuketici|avukat|sahte/,
  servis: /tamir|ekran degis|batarya degis|pil degis|kirildi|kirik|servis|yazilim|cam degis/,
  takas: /takas|satmak|satacag|satiyorum|satsam|kaca alir|alir misiniz|alirmisiniz|bozdur|elimdeki|benim telefon|telefonumu/,
  kargo: /kargo|gonderir|gonderim|baska il|il disi|sehir disi|adrese|teslimat|kurye|eve getir|ankara|izmir|bursa|antalya|kocaeli|gebze/,
  konum: /nerede|neresi|nerdesiniz|adres|konum|nasil gel|yol tarif|hangi cadde|lokasyon/,
  saat: /saat kac|kaca kadar|kacta|acik mi|acikmi|kapali mi|kapanis|pazar gunu|calisma saat|aciliyor|kapaniyor|bugun acik/,
  garanti: /garanti/,
  odeme: /taksit|kredi kart|kart gecer|kartla|havale|eft|nakit|odeme/,
  aksesuar: /airpods|airpod|kulaklik|kilif|ekran koruyucu|temperli| cam |sarj|adaptor|kablo|magsafe/,
  android: /samsung|galaxy|xiaomi|redmi|huawei|oppo|honor|realme|android/,
};

// WhatsApp cevap motoru · subeId: mesajın geldiği numaranın şubesi
function musteriCevabi(d, metin, { subeId, fiyat = true } = {}) {
  const t = " " + sade(metin).replace(/['’`]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ") + " ";
  const subeler = Object.values(d.subeler).filter((s) => s.aktif);
  const bu = d.subeler[subeId] || subeler[0];
  const diger = subeler.filter((s) => s.id !== bu?.id);
  const devret = (neden) => ({ tur: "devret", anlasildi: false, neden, metin: "", cihazlar: [] });
  const cevap = (govde, cihazlar = []) => ({ tur: "cevap", anlasildi: true, metin: govde, cihazlar });
  if (RE.pazarlik.test(t)) return devret("Pazarlık / son fiyat");
  if (RE.sikayet.test(t)) return devret("Şikâyet, iade veya arıza");
  if (RE.servis.test(t)) return devret("Servis / tamir sorusu");
  const parcalar = [];
  let bilgi = false;
  // Takas / cihaz satmak: kendi telefonundan bahsediyor, stok listeleme
  if (RE.takas.test(t)) return cevap(`Merhabalar efendim 😊 Takas ve cihaz alımında değerlendirmeyi cihazı görerek yapıyoruz 🤝 ${bu?.ad || ""} mağazamıza uğrarsanız ustalarımız hemen fiyat verir.\n\n${subeKunyesi(bu)}`);
  if (RE.kargo.test(t)) { parcalar.push("Kargo ve il dışına gönderimimiz yok efendim 🙏 Yalnızca İstanbul içinde elden teslim yapıyoruz."); bilgi = true; }
  const konumIste = RE.konum.test(t);
  if (!konumIste && RE.saat.test(t)) { parcalar.push(`Çalışma saatlerimiz efendim 🕙\n${subeler.map((s) => `*${s.ad}:* ${s.saat || "—"}`).join("\n")}`); bilgi = true; }
  if (konumIste) bilgi = true;
  if (RE.garanti.test(t) && !parcalar.length) { parcalar.push("İkinci el cihazlarımızda 1 ay dükkân garantimiz var efendim ✅ Sıfır cihazlar Apple Türkiye garantilidir."); bilgi = true; }
  if (RE.odeme.test(t)) { parcalar.push(d.ayar.taksitMetni || "Nakit, kredi kartı ve havale/EFT ile ödeme alıyoruz efendim 💳"); bilgi = true; }

  const stokta = Object.values(d.cihazlar).filter((c) => c.stok === "stokta");
  const listele = (dizi) => dizi.sort((a, b) => (a.etiket || 0) - (b.etiket || 0)).slice(0, 4).map(cihazSatiri).join("\n");
  const subeyeGore = (dizi, baslikBu, baslikDiger) => {
    const burada = dizi.filter((c) => c.subeId === bu?.id);
    if (burada.length) return `${baslikBu}\n${listele(burada)}`;
    const orada = diger.map((s) => [s, dizi.filter((c) => c.subeId === s.id)]).find(([, x]) => x.length);
    if (orada) return `${baslikDiger(orada[0])}\n${listele(orada[1])}\n\n${subeKunyesi(orada[0])}`;
    return null;
  };

  const s = soruCoz(metin);
  if (s.model) {
    const ayni = stokta.filter((c) => sade(c.model) === sade(s.model));
    const tam = ayni.filter((c) => (!s.hafiza || c.hafiza === s.hafiza) && (!s.durum || c.durum === s.durum) && (!s.renk || sade(c.renk).includes(sade(s.renk.halk)) || sade(c.renk).includes(sade(s.renk.apple))));
    const istenen = [s.model, s.renk?.ad, s.hafiza, s.durum ? DURUMLAR[s.durum].toLocaleLowerCase("tr") : ""].filter(Boolean).join(" ");
    let govde = subeyeGore(tam, `Merhabalar efendim 😊 Evet, ${bu?.ad} mağazamızda ${istenen} mevcut:`, (o) => `Merhabalar efendim, ${bu?.ad} mağazamızda şu an yok ama ✨ *${o.ad} mağazamızda mevcut:*`);
    if (!govde && ayni.length) govde = subeyeGore(ayni, `Merhabalar efendim, ${istenen} şu an yok 🙏 ${bu?.ad} mağazamızdaki diğer ${s.model} seçenekleri:`, (o) => `Merhabalar efendim, ${istenen} şu an yok 🙏 ✨ *${o.ad} mağazamızda* şu ${s.model} seçenekleri var:`);
    if (!govde) govde = `Merhabalar efendim, ${s.model} şu an iki mağazamızda da kalmadı 🙏 Benzer bir model isterseniz yazabilirsiniz.`;
    parcalar.unshift(govde);
    if (konumIste && !govde.includes("📍")) parcalar.push(subeKunyesi(bu));
    return cevap(parcalar.join("\n\n"), tam.length ? tam : ayni);
  }
  if (RE.android.test(t)) {
    const marka = ["samsung", "xiaomi", "redmi", "huawei", "oppo", "honor", "realme"].find((m) => t.includes(m) || (m === "samsung" && t.includes("galaxy")));
    const liste = stokta.filter((c) => c.marka !== "Apple" && (!marka || sade(c.marka) === marka));
    parcalar.unshift(subeyeGore(liste, `Merhabalar efendim 😊 ${bu?.ad} mağazamızda mevcut olanlar:`, (o) => `Merhabalar efendim, ${bu?.ad} mağazamızda yok ama ✨ *${o.ad} mağazamızda var:*`) || "Merhabalar efendim, şu an bu markada stoğumuz yok 🙏 Ağırlıklı olarak iPhone çalışıyoruz.");
    return cevap(parcalar.join("\n\n"), liste);
  }
  if (RE.aksesuar.test(t)) {
    const puan = (u) => sade(u.ad + " " + u.kategori).replace(/[()]/g, "").split(" ").filter((w) => w.length > 1 && t.includes(" " + w.replace(/s$/, ""))).length;
    const adaylar = Object.values(d.urunler).filter((u) => u.aktif !== false && puan(u) > 0);
    const enIyi = Math.max(0, ...adaylar.map(puan));
    const urunler = adaylar.filter((u) => puan(u) === enIyi);
    if (urunler.length) {
      const satir = (u) => { const b = u.stok[bu?.id] || 0; const o = diger.find((x) => (u.stok[x.id] || 0) > 0); return `🎧 ${u.ad} — *${tl(u.satis)}* ${b > 0 ? `(${bu.ad} mağazamızda var)` : o ? `(✨ ${o.ad} mağazamızda var)` : "(şu an yok)"}`; };
      parcalar.unshift(`Merhabalar efendim 😊\n${urunler.slice(0, 6).map(satir).join("\n")}`);
      return cevap(parcalar.join("\n\n"));
    }
  }
  // Selam / kısa karşılama: cevapla
  if (!bilgi && !konumIste && /^ ?(sa|sa as|selam|selamlar|slm|selamun aleykum|selamin aleykum|s a|merhaba|merhabalar|mrb|mrb lar|iyi gunler|iyi aksamlar|gunaydin|hayirli isler|kolay gelsin|hey|alo)( (abi|abla|hocam|kardes|efendim|usta))? ?$/.test(t)) {
    const sa = /^ ?(sa|s a|sa as|selamun|selamin)/.test(t);
    return cevap(`${sa ? "Aleyküm selam" : "Merhabalar"} efendim, hoş geldiniz 😊 Hangi model ve kaç GB'lık bir iPhone'a bakıyorsunuz? Sıfır mı ikinci el mi tercih edersiniz?`);
  }
  if (konumIste) parcalar.push(`Merhabalar efendim 😊\n\n${subeKunyesi(bu)}${diger.length ? `\n\nDiğer mağazamız:\n${diger.map(subeKunyesi).join("\n\n")}` : ""}`);
  if (bilgi) return cevap(parcalar.join("\n\n"));
  return devret("Bot anlayamadı");
}

return { SURUM, IPHONE_MODELLERI, modelBilgi, MARKALAR, RENKLER, CIHAZ_TURLERI, DURUMLAR, KANALLAR, cevapLinki, KOZMETIK_SIRA, KOZMETIK, KOZMETIK_SOZ, kozmetikPuan, kozmetikYaz, kozmetikKisa, kozmetikSoz, KAYIT, GARANTI, PARCALAR, STOK_DURUMU, EKSPERTIZ, ODEME, SERVIS_DURUM, GIDER_KATEGORI, TRANSFER_KATEGORI, GELIR_KATEGORI, URUN_KATEGORI, VARSAYILAN_AYAR, IslemHatasi, sayi, kurus, tamSayi, tl, yeniId, olayAnahtari, imeiGecerli, tcknGecerli, telefonDuzenle, telefonGoster, waLink, sade, gunAnahtari, tarihYaz, gunFarki, klon, cihazAdi, pinOzeti, bosDurum, aktifMi, adHitap, izinVar, uygula, yenidenKur, urunToplamStok, nakitBakiye, giderMi, aralik, rapor, stokOzeti, cihazAra, cihazOzellik, apiCihaz, apiStok, stokMetni, apiMetin, alisGorur, durumFiltrele, olayFiltrele, soruCoz, subeKunyesi, musteriCevabi };
})();
export default C;
