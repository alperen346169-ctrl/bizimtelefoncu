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
const OPERATORLER = ["Turkcell", "Vodafone", "Türk Telekom", "Diğer"];
const HAT_ISLEM = { yeni: "Yeni hat", tasima: "Numara taşıma", faturali: "Faturalıya geçiş", cihaz: "Cihaz kampanyası", diger: "Diğer" };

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
  taksitMetni: "Evet efendim, kredi kartına 3, 6 ve 12 taksit yapabiliyoruz 💳 Nakit ve havale/EFT ile de ödeme alıyoruz.",
  // Kredi kartı taksiti: aylık vade farkı (%), banka fark etmez; taksit tutarı = fiyat × (1 + oran × taksit sayısı)
  taksit: { oran: 3.89, secenekler: [3, 6, 12] },
  belgeNotu: "Cihaz, satış anında müşteriye gösterilerek ve test edilerek teslim edilmiştir. Garanti; düşme, sıvı teması, yetkisiz müdahale ve kullanıcı hatalarını kapsamaz.",
  api: { anahtar: "", aktif: false, fiyatGoster: true, rezervedeGoster: false },
  // Akıllı asistan: fiyat önerisi, müşteri takibi, gün sonu özeti
  yz: { hedefMarj: 12, minKar: 1500, yorumLinki: "", sahipTelefon: "", takip: true },
  // Mesaj asistanı: dükkân başka program kullanıyorsa stoğu ekipten öğrenir
  bot: {
    panel: "tam",            // "tam" = bütün panel · "mesaj" = yalnızca mesaj asistanı (stok başka programda)
    ekip: [],                // [{ ad, telefon, subeId }] botun soru soracağı ve komut alacağı WhatsApp numaraları
    ekibeSor: true,          // bilmediği stok sorusunu ekibe WhatsApp'tan sorar
    devretEkibe: true,       // pazarlık, şikâyet gibi cevaplayamadığı mesajları da ekibe iletir
    ogrenmeSaat: 24,         // ekibin cevabı kaç saat boyunca geçerli
    listeTam: false,         // stok listesi eksiksiz: listede olmayan model sorulunca "yok" der
    instagram: false,        // Instagram gönderilerinden stok öğren
    yzDuzelt: true,          // ekibin serbest cevabını (yapay zekâ bağlıysa) nazik bir mesaja çevir
    bekletmeMetni: "Merhabalar efendim 😊 Hemen kontrol edip size dönüyorum 🙏",
    asistanAdi: "Selin",     // karşılamada kendini bu adla tanıtır (boşsa adsız)
    servisSube: "Tuzla",     // teknik servis bu şubede: servis sorusuna fiyat vermeden o şubenin künyesi gider (şube yoksa panele düşer)
    yzCevap: true,           // müşteri mesajlarını önce yapay zekâ cevaplasın, kural botu yedek (sunucuda ANTHROPIC_API_KEY varsa)
    kurallar: "",            // yapay zekânın kuralları (dükkânın skill metni); boşsa varsayılan kurallar (SKILL_KURALLARI)
  },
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
    cihazlar: {}, urunler: {}, vitrin: {},
    alimlar: {}, satislar: {}, servisler: {},
    kasa: [], cari: [], gunSonu: [], mesajlar: [],
    duyurular: [], hatlar: {}, talepler: [],
    sayac: { stok: 1000, satis: 0, alim: 0, servis: 0, iade: 0, hat: 0 },
    log: [], hatalar: [],
  };
}

const AKTIF_STOK = ["stokta", "rezerve", "serviste"];
const aktifMi = (c) => AKTIF_STOK.includes(c.stok);

// Kimin hangi işlemi yapabileceği
const YONETICI_ISLEMLERI = new Set(["ayar.kaydet", "sube.kaydet", "personel.kaydet", "api.anahtar", "alim.iptal", "cihaz.cikis", "duyuru.kaydet", "duyuru.sil", "hedef.kaydet"]);
// Kişiye özel yetkiler (boş bırakılırsa genel ayar geçerli)
const IZINLER = {
  alisGor: "Alış fiyatı ve kârı görebilir",
  iptal: "Satış iptal edebilir",
  iade: "Satış iadesi alabilir",
  kasa: "Kasaya gider/hareket girebilir",
  rapor: "Raporları görebilir",
};
function kisiIzni(d, kullaniciId, izin) {
  const p = d?.personel?.[kullaniciId];
  if (!p) return false;
  if (p.rol === "yonetici") return true;
  const ozel = p.izin?.[izin];
  if (ozel === true || ozel === false) return ozel;
  const a = d.ayar || {};
  return { alisGor: !!a.personelAlisGorur, iptal: !!a.personelIptal, iade: !!a.personelIptal, kasa: true, rapor: true }[izin] ?? false;
}
// "Ömer Bey", "Ayşe Hanım"; hitap boşsa yalnız ad
const adHitap = (p) => (p ? `${p.ad}${(p.hitap ?? "Bey") ? " " + (p.hitap ?? "Bey") : ""}` : "");
function izinVar(kullanici, tip, durum) {
  if (!kullanici) return tip === "kurulum" || tip === "wa.mesaj" || tip === "mesaj.gelen" || tip === "talep.kayit";
  if (kullanici.rol === "yonetici") return true;
  if (YONETICI_ISLEMLERI.has(tip)) return false;
  if (tip === "satis.iptal") return durum ? kisiIzni(durum, kullanici.id, "iptal") : false;
  if (tip === "satis.iade") return durum ? kisiIzni(durum, kullanici.id, "iade") : false;
  if (tip === "kasa.hareket") return durum ? kisiIzni(durum, kullanici.id, "kasa") : true;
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
    if (a.taksit && "oran" in a.taksit) { const o = sayi(String(a.taksit.oran).replace(",", ".")); if (!(o >= 0 && o <= 20)) hata("Vade farkı oranı %0 ile %20 arasında olmalı."); a.taksit.oran = Math.round(o * 100) / 100; }
    if (a.bot && "kurallar" in a.bot) { a.bot.kurallar = skillTemizle(a.bot.kurallar); if (a.bot.kurallar.length > 40000) hata("Kurallar metni çok uzun (en fazla 40.000 karakter)."); }
    if (a.taksit && "secenekler" in a.taksit) a.taksit.secenekler = [...new Set((a.taksit.secenekler || []).map((x) => tamSayi(x)).filter((x) => x >= 2 && x <= 36))].sort((x, y) => x - y);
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
      hedef: { adet: Math.max(0, tamSayi(p.hedef?.adet ?? eski?.hedef?.adet)), ciro: Math.max(0, kurus(p.hedef?.ciro ?? eski?.hedef?.ciro)) },
      izin: Object.fromEntries(Object.keys(IZINLER).map((k) => { const x = (p.izin || eski?.izin || {})[k]; return [k, x === true || x === false ? x : null]; })),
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

  // Satış iadesi: seçilen kalemler geri alınır (kısmi ya da tam). Cihaz stoğa döner, para iade edilir.
  "satis.iade"(d, v, olay) {
    const s = d.satislar[v.id];
    if (!s) hata("Satış bulunamadı."); if (s.iptal) hata("İptal edilmiş satışa iade yapılamaz.");
    const secim = Array.isArray(v.kalemler) ? v.kalemler : [];
    if (!secim.length) hata("İade edilecek ürünü seçin.");
    let deger = 0, maliyet = 0;
    const hazir = secim.map((x) => {
      const k = s.kalemler[x.i]; if (!k) hata("Kalem bulunamadı.");
      if (k.tip === "cihaz") {
        if (k.iadeAdet) hata(`${k.kod} zaten iade alınmış.`);
        const c = d.cihazlar[k.cihazId]; if (!c) hata("Cihaz bulunamadı.");
        if (c.stok !== "satildi" || c.satisId !== s.id) hata(`${k.kod} bu satışa ait görünmüyor.`);
        deger += k.fiyat; maliyet += k.maliyet;
        return { i: x.i, adet: 1 };
      }
      const adet = tamSayi(x.adet) || 1, kalan = k.adet - (k.iadeAdet || 0);
      if (adet < 1 || adet > kalan) hata(`${k.ad}: en fazla ${kalan} adet iade alınabilir.`);
      deger += k.fiyat * adet / k.adet; maliyet += k.maliyet * adet / k.adet;
      return { i: x.i, adet };
    });
    const oncekiIade = (s.iadeler || []).reduce((a, x) => a + x.tutar, 0);
    const tutar = kurus(v.tutar ?? deger);
    if (tutar < 0) hata("İade tutarı negatif olamaz.");
    if (tutar > kurus(s.toplam - oncekiIade) + 0.009) hata(`İade tutarı satış tutarını aşamaz (en fazla ${tl(s.toplam - oncekiIade)}).`);
    const yontem = ["nakit", "kart", "havale", "cari"].includes(v.yontem) ? v.yontem : "nakit";
    const kisi = d.kisiler[s.kisiId];
    if (yontem === "cari" && !kisi) hata("Cariye iade için satışta müşteri kayıtlı olmalı.");
    // --- değişiklikler ---
    d.sayac.iade = (d.sayac.iade || 0) + 1;
    for (const x of hazir) {
      const k = s.kalemler[x.i];
      k.iadeAdet = (k.iadeAdet || 0) + x.adet;
      if (k.tip === "cihaz") { const c = d.cihazlar[k.cihazId]; c.stok = "stokta"; c.satisId = null; c.satisT = null; c.satisFiyat = null; gecmisEkle(c, olay, `Satış #${s.no} iade alındı, stoğa döndü`); }
      else { const u = d.urunler[k.urunId]; if (u) u.stok[s.subeId] = (u.stok[s.subeId] || 0) + x.adet; }
    }
    if (yontem === "cari") cariEkle(d, olay, kisi, -tutar, `Satış #${s.no} iadesi`, { tip: "satis", id: s.id });
    else kasaEkle(d, olay, { subeId: s.subeId, tur: "cikis", yontem, tutar, kategori: "Satış iadesi", aciklama: `Satış #${s.no} iadesi${v.neden ? " · " + v.neden : ""}`, ref: { tip: "satis", id: s.id } });
    (s.iadeler ||= []).push({ no: d.sayac.iade, t: olay.t, u: olay.u, kalemler: hazir, tutar, maliyet: kurus(maliyet), yontem, neden: String(v.neden || "").slice(0, 200) });
    logEkle(d, olay, `Satış #${s.no} iade: ${hazir.map((x) => { const k = s.kalemler[x.i]; return k.tip === "cihaz" ? k.kod : k.ad + (x.adet > 1 ? " ×" + x.adet : ""); }).join(", ")} · ${tl(tutar)}`);
  },

  // ---- Talep radarı: botun anladığı her cihaz sorusu (kişisel veri yok) ----
  "talep.kayit"(d, v, olay) {
    if (!v.model) hata("Model yok.");
    (d.talepler ||= []).push({ t: olay.t, model: String(v.model).slice(0, 60), hafiza: String(v.hafiza || "").slice(0, 10), renk: String(v.renk || "").slice(0, 40),
      durum: DURUMLAR[v.durum] ? v.durum : "", subeId: d.subeler[v.subeId] ? v.subeId : "", kanal: KANALLAR[v.kanal] ? v.kanal : "whatsapp", vardi: !!v.vardi, digerde: !!v.digerde });
    if (d.talepler.length > 4000) d.talepler.splice(0, d.talepler.length - 4000);
  },
  // ---- Müşteri takibi: gönderildi / atlandı ----
  "takip.gonderildi"(d, v, olay) {
    const s = d.satislar[v.satisId]; if (!s) hata("Satış bulunamadı.");
    if (!TAKIP_TURLERI[v.tur]) hata("Takip türü hatalı.");
    (s.takip ||= {})[v.tur] = { t: olay.t, u: olay.u, atlandi: !!v.atla };
  },

  // ---- Duyurular (yönetici → personel) ----
  "duyuru.kaydet"(d, v, olay) {
    const metin = String(v.metin || "").trim();
    if (!metin) hata("Duyuru boş olamaz.");
    if (v.subeId) sube(d, v.subeId);
    (d.duyurular ||= []).push({ id: olay.id, t: olay.t, u: olay.u, metin: metin.slice(0, 1000), subeId: v.subeId || "", onemli: !!v.onemli, okuyan: [] });
    if (d.duyurular.length > 50) d.duyurular.splice(0, d.duyurular.length - 50);
    logEkle(d, olay, `Duyuru: ${metin.slice(0, 60)}`);
  },
  "duyuru.okundu"(d, v, olay) {
    const x = (d.duyurular || []).find((y) => y.id === v.id); if (!x) hata("Duyuru bulunamadı.");
    if (!x.okuyan.includes(olay.u)) x.okuyan.push(olay.u);
  },
  "duyuru.sil"(d, v) {
    d.duyurular = (d.duyurular || []).filter((y) => y.id !== v.id);
  },

  // ---- Aksesuar şubeler arası transfer ----
  "urun.transfer"(d, v, olay) {
    const u = d.urunler[v.id]; if (!u) hata("Ürün bulunamadı.");
    const a = sube(d, v.kaynak), b = sube(d, v.hedef);
    if (v.kaynak === v.hedef) hata("Kaynak ve hedef şube aynı.");
    const adet = tamSayi(v.adet);
    if (adet < 1) hata("Adet en az 1 olmalı.");
    if ((u.stok[v.kaynak] || 0) < adet) hata(`${a.ad} şubesinde yeterli stok yok (${u.stok[v.kaynak] || 0}).`);
    u.stok[v.kaynak] -= adet; u.stok[v.hedef] = (u.stok[v.hedef] || 0) + adet;
    logEkle(d, olay, `${u.ad} ×${adet} transfer: ${a.ad} → ${b.ad}`);
  },

  // ---- Hat / aktivasyon ve operatör alacağı (prim, temlik) ----
  "hat.kaydet"(d, v, olay) {
    const h = v.hat || {};
    sube(d, h.subeId);
    if (!OPERATORLER.includes(h.operator)) hata("Operatör seçin.");
    const hatNo = telefonDuzenle(h.hatNo || "");
    if (hatNo.length < 12) hata("Hat numarasını girin.");
    const kisi = kisiHazirla(d, { kisiId: h.kisiId, kisi: h.kisi }, "musteri", olay);
    const id = h.id || "h-" + olay.id;
    const eski = d.hatlar?.[id];
    if (!eski) d.sayac.hat = (d.sayac.hat || 0) + 1;
    if (kisi) d.kisiler[kisi.id] = kisi;
    (d.hatlar ||= {})[id] = {
      ...(eski || { tahsil: null, no: d.sayac.hat, t: olay.t, u: olay.u }), id,
      subeId: h.subeId, operator: h.operator, hatNo, islem: HAT_ISLEM[h.islem] ? h.islem : "yeni", tarife: String(h.tarife || "").slice(0, 80),
      taahhutAy: Math.max(0, tamSayi(h.taahhutAy)), kisiId: kisi?.id || eski?.kisiId || null,
      personelId: h.personelId && d.personel[h.personelId] ? h.personelId : eski?.personelId || olay.u,
      alacak: Math.max(0, kurus(h.alacak)), cihazId: h.cihazId || eski?.cihazId || "", not: String(h.not || "").slice(0, 300),
    };
    logEkle(d, olay, `${eski ? "Hat güncellendi" : "Hat aktivasyonu"}: ${h.operator} ${hatNo.slice(-4)}`);
  },
  "hat.tahsil"(d, v, olay) {
    const h = d.hatlar?.[v.id]; if (!h) hata("Kayıt bulunamadı.");
    if (h.tahsil) hata("Bu alacak zaten tahsil edilmiş.");
    const tutar = kurus(v.tutar ?? h.alacak);
    if (tutar <= 0) hata("Tahsil tutarı girin.");
    h.tahsil = { t: olay.t, u: olay.u, tutar, yontem: v.yontem === "nakit" ? "nakit" : "havale" };
    kasaEkle(d, olay, { subeId: h.subeId, tur: "giris", yontem: h.tahsil.yontem, tutar, kategori: "Operatör ödemesi", aciklama: `${h.operator} · hat ${h.hatNo.slice(-4)}`, ref: { tip: "hat", id: h.id } });
    logEkle(d, olay, `Operatör alacağı tahsil: ${h.operator} · ${tl(tutar)}`);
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
    const kayit = { id: olay.id, t: olay.t, kanal, telefon, hedef, kullanici, eposta, ad: String(v.ad || "").slice(0, 80), metin: metin.slice(0, 1000), subeId: d.subeler[v.subeId] ? v.subeId : "", neden: String(v.neden || "").slice(0, 120), oneri: String(v.oneri || "").slice(0, 1500), hesap: String(v.hesap || "").slice(0, 80), durum: "bekliyor" };
    if (v.ekip && typeof v.ekip === "object") {
      // Ekibe WhatsApp'tan sorulacak: kısa numara (#12) ile eşleşir
      d.sayac.soru = (d.sayac.soru || 0) + 1;
      const q = v.ekip.soru && v.ekip.soru.model ? v.ekip.soru : null;
      kayit.ekip = { no: d.sayac.soru, tur: v.ekip.tur === "stok" ? "stok" : "devret", neden: String(v.ekip.neden || "").slice(0, 80), mesajIdleri: [], soruldu: null, kime: 0,
        soru: q ? { model: String(q.model).slice(0, 60), hafiza: String(q.hafiza || "").slice(0, 10), renk: String(q.renk?.ad || q.renk || "").slice(0, 40), durum: DURUMLAR[q.durum] ? q.durum : "" } : null };
    }
    (d.mesajlar ||= []).push(kayit);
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
  // Soru ekibin WhatsApp'ına gönderildi (yanıt eşleştirmesi için giden mesaj kimlikleri)
  "mesaj.ekibe"(d, v, olay) {
    const m = (d.mesajlar || []).find((x) => x.id === v.id);
    if (!m?.ekip) hata("Ekip sorusu bulunamadı.");
    m.ekip.mesajIdleri = [...new Set([...(m.ekip.mesajIdleri || []), ...(v.mesajIdleri || []).map(String)])].slice(0, 12);
    m.ekip.soruldu = m.ekip.soruldu || olay.t;
    m.ekip.kime = Math.max(m.ekip.kime || 0, tamSayi(v.kime));
    if (v.hata) m.ekip.hata = String(v.hata).slice(0, 200);
  },
  // Ekipten biri cevapladı: cevap müşteriye gitti, bilgi botun stoğuna öğrenildi
  "mesaj.ekipCevap"(d, v, olay) {
    const m = (d.mesajlar || []).find((x) => x.id === v.id);
    if (!m) hata("Mesaj bulunamadı.");
    if (m.durum !== "bekliyor") hata("Bu soru zaten cevaplandı.");
    const metin = String(v.metin || "").trim(); if (!metin) hata("Cevap boş.");
    m.durum = "cevaplandi"; m.kapatan = olay.u; m.kapatT = olay.t;
    m.yanit = { metin: metin.slice(0, 1500), yontem: "ekip", ham: String(v.ham || "").slice(0, 500), kim: String(v.kim || "").slice(0, 60) };
    for (const k of (Array.isArray(v.ogren) ? v.ogren : v.ogren ? [v.ogren] : []).slice(0, 6)) vitrinEkle(d, { ...k, kaynak: "ekip", kim: v.kim }, olay);
  },

  // ---- Botun stoğu (vitrin): ekipten, listeden ya da Instagram'dan öğrenilen cihazlar ----
  "vitrin.kaydet"(d, v, olay) {
    vitrinTemizle(d, olay.t);
    const k = v.kayit || {};
    if (k.id && d.vitrin[k.id]) {
      const eski = d.vitrin[k.id];
      const yeni = vitrinHazirla(d, { ...eski, ...k, kaynak: eski.kaynak }, olay);
      d.vitrin[k.id] = { ...yeni, id: k.id, eklendi: eski.eklendi, guncellendi: olay.t };
      return;
    }
    vitrinEkle(d, k, olay);
  },
  "vitrin.liste"(d, v, olay) {
    vitrinTemizle(d, olay.t);
    const kaynak = ["instagram", "komut"].includes(v.kaynak) ? v.kaynak : "liste";
    const hazir = [];
    for (const k of (v.kayitlar || []).slice(0, 400)) { try { hazir.push(vitrinHazirla(d, { ...k, kaynak, kim: k.kim || v.kim }, olay)); } catch {} }
    if (!hazir.length && !v.degistir) hata("Listede tanınan cihaz yok.");
    const sonParti = Object.values(d.vitrin).filter((x) => x.kaynak === "liste").sort((a, b) => (a.eklendi < b.eklendi ? 1 : -1))[0]?.parti;
    const parti = kaynak === "liste" ? (v.degistir || !sonParti ? olay.id : sonParti) : "";
    if (kaynak === "instagram") { for (const [id, x] of Object.entries(d.vitrin)) if (x.kaynak === "instagram") delete d.vitrin[id]; }
    else if (kaynak === "liste" && v.degistir) {
      // yeni tam liste: eski liste, ekip mesajları ve ekibin "var" cevapları yerini yeni listeye bırakır
      const modeller = new Set(hazir.map((x) => sade(x.model)));
      for (const [id, x] of Object.entries(d.vitrin)) if (["liste", "komut", "ekip"].includes(x.kaynak) && (x.var !== false || modeller.has(sade(x.model)))) delete d.vitrin[id];
    }
    const yukleme = olay.id;
    for (const x of hazir) {
      if (x.var !== false) yokBilgisiniSil(d, x);
      // Aynı cihaz iki şubede varsa ayrı satır kalır (şube şube adet doğru görünsün)
      const es = Object.values(d.vitrin).find((y) => y.kaynak === kaynak && y.var !== false && (y.subeId || "") === (x.subeId || "") && vitrinAnahtar(y) === vitrinAnahtar(x) && y.fiyat === x.fiyat && (y.pil ?? null) === (x.pil ?? null) && (kaynak !== "liste" || y.parti === parti));
      if (es && kaynak === "liste" && es.yukleme !== yukleme) continue; // üst üste binen ekran görüntüsü: aynı satır
      if (es) { es.adet = Math.min(999, (es.adet || 1) + (x.adet || 1)); es.guncellendi = olay.t; continue; }
      const id = `v-${olay.id}-${Object.keys(d.vitrin).length}`;
      d.vitrin[id] = { ...x, id, parti, yukleme, eklendi: olay.t, guncellendi: olay.t };
    }
    vitrinSinirla(d);
    // Programdan (WinGSM) otomatik okumada aynı liste tekrar yazılmasın diye son listenin imzası
    if (v.imza) d.vitrinImza = { imza: String(v.imza).slice(0, 80), t: olay.t, kaynak: String(v.program || "").slice(0, 30), adet: hazir.length };
    logEkle(d, olay, `Botun stoğu: ${hazir.length} cihaz (${v.program ? v.program + " · otomatik" : VITRIN_KAYNAK[kaynak]})${v.degistir ? " · eski liste değişti" : ""}`);
  },
  "vitrin.sil"(d, v, olay) {
    d.vitrin ||= {};
    if (v.hepsi) { for (const [id, x] of Object.entries(d.vitrin)) if (!v.kaynak || x.kaynak === v.kaynak) delete d.vitrin[id]; logEkle(d, olay, "Botun stoğu temizlendi"); return; }
    const ids = (Array.isArray(v.ids) ? v.ids : [v.id]).filter((id) => d.vitrin[id]);
    if (!ids.length) hata("Kayıt bulunamadı.");
    for (const id of ids) delete d.vitrin[id];
  },
  "vitrin.dus"(d, v, olay) {
    const x = d.vitrin?.[v.id]; if (!x) hata("Kayıt bulunamadı.");
    const n = Math.max(1, tamSayi(v.adet) || 1);
    x.adet = (x.adet || 1) - n; x.guncellendi = olay.t;
    if (x.adet <= 0) delete d.vitrin[v.id];
  },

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
    takasAdet: 0, takasToplam: 0, alimAdet: 0, alimToplam: 0, iadeAdet: 0, iadeToplam: 0,
    hatAdet: 0, hatAlacak: 0, hatTahsil: 0, cihazlar: [],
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
        r.cihazlar.push({ t: s.t, satisId: s.id, no: s.no, cihazId: k.cihazId, kod: k.kod, ad: k.ad, imei: k.imei, alis: k.maliyet, satis: k.fiyat, kar: kurus(k.fiyat - k.maliyet), personelId: s.personelId, subeId: s.subeId, iade: !!k.iadeAdet });
      } else r.urunAdet += k.adet;
    }
    const p = (r.personel[s.personelId] ||= { adet: 0, ciro: 0, kar: 0, prim: 0 });
    p.adet++; p.ciro += s.toplam; p.kar += s.kar; p.prim += Math.max(0, s.kar) * (s.primOran || 0) / 100;
    const ss = (r.sube[s.subeId] ||= { adet: 0, ciro: 0, kar: 0 });
    ss.adet++; ss.ciro += s.toplam; ss.kar += s.kar;
    const g = (r.gunluk[gunAnahtari(s.t)] ||= { ciro: 0, kar: 0, adet: 0 }); g.ciro += s.toplam; g.kar += s.kar; g.adet++;
  }
  // İadeler iade tarihinde ciro ve kârdan düşülür
  for (const s of Object.values(d.satislar)) {
    if (s.iptal || !sb(s) || !s.iadeler?.length) continue;
    for (const x of s.iadeler) {
      if (!icinde(x.t)) continue;
      const kar = x.tutar - x.maliyet;
      r.iadeAdet++; r.iadeToplam += x.tutar; r.ciro -= x.tutar; r.maliyet -= x.maliyet; r.brutKar -= kar;
      const p = (r.personel[s.personelId] ||= { adet: 0, ciro: 0, kar: 0, prim: 0 });
      p.ciro -= x.tutar; p.kar -= kar; p.prim -= Math.max(0, kar) * (s.primOran || 0) / 100;
      const ss = (r.sube[s.subeId] ||= { adet: 0, ciro: 0, kar: 0 }); ss.ciro -= x.tutar; ss.kar -= kar;
      const g = (r.gunluk[gunAnahtari(x.t)] ||= { ciro: 0, kar: 0, adet: 0 }); g.ciro -= x.tutar; g.kar -= kar;
    }
  }
  for (const h of Object.values(d.hatlar || {})) {
    if (!sb(h)) continue;
    if (icinde(h.t)) { r.hatAdet++; r.hatAlacak += h.alacak || 0; }
    if (h.tahsil && icinde(h.tahsil.t)) r.hatTahsil += h.tahsil.tutar;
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
  r.net = r.brutKar + r.servisKar + r.hatTahsil - r.gider;
  for (const k of ["ciro", "maliyet", "komisyon", "brutKar", "kdv", "takasToplam", "alimToplam", "iadeToplam", "hatAlacak", "hatTahsil", "servisCiro", "servisKar", "gider", "net"]) r[k] = kurus(r[k]);
  r.cihazlar.sort((a, b) => b.t.localeCompare(a.t));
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
      if (c.durum !== "sifir") { if (c.kozmetik) p.push(kozmetikSoz(c.kozmetik)); if (c.pil != null) p.push(`pil %${c.pil}`); p.push(c.degisen?.length ? "değişen: " + c.degisen.join("/") : "değişen parça yok"); }
      if (c.kayit !== "tr") p.push(KAYIT[c.kayit]);
      if (c.garanti !== "yok") p.push(GARANTI[c.garanti]);
      satirlar.push(`• ${p.filter(Boolean).join(" · ")}${fiyat && c.etiket ? " — " + tl(c.etiket) : ""}${Object.keys(d.subeler).length > 1 ? ` (${d.subeler[c.subeId]?.ad || ""})` : ""}`);
    }
    satirlar.push("");
  }
  if (!liste.length) satirlar.push("Şu an stokta uygun cihaz yok.");
  if (d.ayar.magaza.telefon) satirlar.push(`Bilgi için: ${telefonGoster(d.ayar.magaza.telefon)}`);
  return satirlar.join("\n").trim();
}

// Panel içi ayrıntılı liste (IMEI, puan, isteğe bağlı alış fiyatı)
function stokDetayMetni(d, liste, { alis = false, baslik = "" } = {}) {
  const s = [];
  const top = liste.reduce((a, c) => a + (c.etiket || 0), 0), topAlis = liste.reduce((a, c) => a + (c.alis || 0), 0);
  s.push(`${baslik || "Stok listesi"} · ${liste.length} cihaz · ${tarihYaz(new Date().toISOString(), true)}`);
  s.push(`Etiket toplamı ${tl(top)}${alis ? ` · alış toplamı ${tl(topAlis)}` : ""}`, "");
  for (const c of liste.slice().sort((a, b) => a.model.localeCompare(b.model, "tr") || String(a.hafiza).localeCompare(String(b.hafiza), "tr", { numeric: true }) || (a.etiket || 0) - (b.etiket || 0))) {
    const p = [`${c.marka && c.marka !== "Apple" ? c.marka + " " : ""}${c.model} ${c.hafiza}`, c.renk, DURUMLAR[c.durum]];
    if (c.durum !== "sifir") { if (c.kozmetik) p.push(kozmetikYaz(c.kozmetik)); if (c.pil != null) p.push(`pil %${c.pil}`); p.push(c.degisen?.length ? "değişen: " + c.degisen.join("/") : "değişen yok"); }
    if (c.kayit !== "tr") p.push(KAYIT[c.kayit]);
    if (c.imei) p.push("IMEI " + c.imei);
    p.push("etiket " + (c.etiket ? tl(c.etiket) : "—"));
    if (alis) p.push("alış " + tl(c.alis || 0));
    if (Object.keys(d.subeler).length > 1) p.push(d.subeler[c.subeId]?.ad || "");
    if (c.stok !== "stokta") p.push(({ rezerve: "rezerve", serviste: "serviste", satildi: "satıldı", cikti: "çıktı" })[c.stok] || c.stok);
    s.push(`• [${c.kod}] ${p.filter(Boolean).join(" · ")}`);
  }
  if (!liste.length) s.push("Bu filtreye uyan cihaz yok.");
  return s.join("\n").trim();
}

// Toptancıya: IMEI, fiyat ve mağaza yok; aynı özellikteki cihazlar adetle birleşir
function stokToptanMetni(d, liste, { baslik = "" } = {}) {
  const gruplar = new Map();
  for (const c of liste) {
    const p = [`${c.marka && c.marka !== "Apple" ? c.marka + " " : ""}${c.model} ${c.hafiza}`, c.renk, DURUMLAR[c.durum]];
    if (c.durum !== "sifir") { if (c.kozmetik) p.push(kozmetikYaz(c.kozmetik)); if (c.pil != null) p.push(`pil %${c.pil}`); p.push(c.degisen?.length ? "değişen: " + c.degisen.join("/") : "değişen yok"); }
    if (c.kayit !== "tr") p.push(KAYIT[c.kayit]);
    const satir = p.filter(Boolean).join(" · ");
    gruplar.set(satir, (gruplar.get(satir) || 0) + 1);
  }
  const s = [`${baslik ? baslik + " · " : ""}${liste.length} adet`, ""];
  for (const [satir, n] of [...gruplar].sort((a, b) => a[0].localeCompare(b[0], "tr", { numeric: true }))) s.push(`• ${satir}${n > 1 ? ` — ${n} adet` : ""}`);
  return s.join("\n").trim();
}
// Model + hafıza bazında adet özeti
function stokAdetMetni(d, liste, { baslik = "" } = {}) {
  const say = new Map();
  for (const c of liste) { const k = `${c.marka && c.marka !== "Apple" ? c.marka + " " : ""}${c.model} ${c.hafiza}`; say.set(k, (say.get(k) || 0) + 1); }
  return [`${baslik ? baslik + " · " : ""}${liste.length} adet`, "", ...[...say].sort((a, b) => a[0].localeCompare(b[0], "tr", { numeric: true })).map(([k, n]) => `${k} — ${n} adet`)].join("\n");
}
// Sadece IMEI'ler (alt alta)
const stokImeiMetni = (d, liste) => liste.map((c) => c.imei || `(${c.kod} · IMEI yok)`).join("\n");

// ---------------------------------------------------------------------
//  Excel / CSV: dışa aktarım ve içe aktarım (başka programdan geçiş)
// ---------------------------------------------------------------------
// Türkçe Excel için ; ayraçlı, UTF-8 BOM'lu CSV
function csvYap(satirlar) {
  const hucre = (x) => { const t = x == null ? "" : typeof x === "number" ? String(x).replace(".", ",") : String(x); return /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  return "\ufeff" + satirlar.map((r) => r.map(hucre).join(";")).join("\r\n");
}
// Excel'den kopyalanan (sekme ayraçlı) ya da CSV metni → satırlar
function tabloCoz(metin) {
  const t = String(metin || "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").trim();
  if (!t) return [];
  const ilk = t.split("\n")[0];
  const ayrac = ilk.includes("\t") ? "\t" : (ilk.split(";").length >= ilk.split(",").length ? ";" : ",");
  const satirlar = []; let satir = [], hucre = "", tirnak = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (tirnak) { if (ch === '"' && t[i + 1] === '"') { hucre += '"'; i++; } else if (ch === '"') tirnak = false; else hucre += ch; continue; }
    if (ch === '"' && hucre === "") tirnak = true;
    else if (ch === ayrac) { satir.push(hucre.trim()); hucre = ""; }
    else if (ch === "\n") { satir.push(hucre.trim()); satirlar.push(satir); satir = []; hucre = ""; }
    else hucre += ch;
  }
  satir.push(hucre.trim()); satirlar.push(satir);
  return satirlar.filter((r) => r.some((x) => x !== ""));
}
// Başlık adlarından sütun eşleştirmesi tahmini
const AKTARIM_ALANLARI = {
  model: "Model", hafiza: "Hafıza", renk: "Renk", imei: "IMEI", imei2: "IMEI 2", durum: "Durum (sıfır / ikinci el)", marka: "Marka",
  alis: "Alış fiyatı", etiket: "Satış fiyatı", pil: "Pil %", kozmetik: "Kozmetik (7–10)", sube: "Şube", aciklama: "Not",
};
const ALAN_ANAHTAR = {
  model: /model|urun ?ad|cihaz|stok ?ad|aciklama ?1|malzeme ?ad/, hafiza: /hafiza|gb|kapasite|depolama/, renk: /renk|color/, imei2: /imei ?2/, imei: /imei|seri/,
  durum: /durum|sifir|ikinci|kondisyon/, marka: /marka|brand/, alis: /alis|maliyet|gelis/, etiket: /satis|etiket|fiyat|liste/, pil: /pil|batarya|battery/,
  kozmetik: /kozmetik|kalite|grade|sinif/, sube: /sube|magaza|depo/, aciklama: /not|aciklama/,
};
function sutunTahmin(basliklar) {
  const e = {}; const kullanildi = new Set();
  for (const alan of Object.keys(AKTARIM_ALANLARI)) {
    const i = basliklar.findIndex((b, j) => !kullanildi.has(j) && ALAN_ANAHTAR[alan].test(sade(b)));
    if (i >= 0) { e[alan] = i; kullanildi.add(i); }
  }
  return e;
}
const sayiCoz = (x) => { const t = String(x ?? "").replace(/[^\d,.-]/g, ""); if (!t) return 0; const n = /,\d{1,2}$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", "."); return Number(n) || 0; };
// Tek satırı cihaza çevirir; hatalıysa { hata }
function aktarimSatiri(d, satir, e, varsayilanSube) {
  const al = (k) => (e[k] == null ? "" : String(satir[e[k]] ?? "").trim());
  let model = al("model"); if (!model) return { hata: "Model boş" };
  const mb = [...IPHONE_MODELLERI].sort((a, b) => b.model.length - a.model.length).find((m) => sade(model).includes(sade(m.model)));
  const marka = al("marka") || (/iphone|ipad|airpods|apple/i.test(model) ? "Apple" : "");
  let hafiza = al("hafiza"); const gb = (hafiza || model).match(/(\d+)\s*(gb|tb)/i); if (gb) hafiza = `${gb[1]} ${gb[2].toUpperCase()}`; else if (/^\d+$/.test(hafiza)) hafiza = `${hafiza} GB`;
  if (mb && !al("hafiza")) model = mb.model;
  const ds = sade(al("durum"));
  const durum = /sifir|yeni$|new|kapali/.test(ds) ? "sifir" : /yenilen|refurb/.test(ds) ? "yenilenmis" : "ikinciel";
  const subeAd = sade(al("sube"));
  const sb = subeAd ? Object.values(d.subeler).find((x) => sade(x.ad).includes(subeAd) || subeAd.includes(sade(x.ad))) : null;
  const imei = al("imei").replace(/\D/g, ""), imei2 = al("imei2").replace(/\D/g, "");
  const c = { tur: /airpods|ipad|watch|saat|kulaklik/i.test(model) ? "diger" : "telefon", marka: marka || "Apple", model: mb && sade(model).startsWith(sade(mb.model)) ? mb.model : model, hafiza, renk: al("renk"), durum,
    imei, imei2, alis: sayiCoz(al("alis")), etiket: sayiCoz(al("etiket")), pil: al("pil") ? sayiCoz(al("pil")) : "", kozmetik: al("kozmetik") ? sayiCoz(al("kozmetik")) || al("kozmetik") : "", aciklama: al("aciklama") };
  if (c.tur === "telefon" && !imeiGecerli(imei)) return { hata: imei ? `IMEI hatalı: ${imei}` : "IMEI yok", cihaz: c };
  if (imei && imeiCakisiyor(d, imei)) return { hata: `IMEI zaten stokta: ${imei}`, cihaz: c };
  return { cihaz: c, subeId: sb?.id || varsayilanSube };
}

// =====================================================================
//  AKILLI ASİSTAN (kural tabanlı çekirdek; yapay zekâ servisi varsa üstüne eklenir)
// =====================================================================
const GUN_MS = 864e5;
const medyan = (a) => { if (!a.length) return 0; const x = [...a].sort((p, q) => p - q); const m = x.length >> 1; return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2; };
const yuvarla100 = (n) => Math.round(n / 100) * 100;
const gunFark = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / GUN_MS));
const durumGrubu = (x) => (x === "sifir" ? "sifir" : "kullanilmis");

// 1) Fiyat önerisi: kendi geçmiş satışlarınıza göre "en fazla kaça alınır, kaça satılır, kaç günde gider"
function fiyatOnerisi(d, q, simdi = new Date()) {
  const yz = { ...VARSAYILAN_AYAR.yz, ...(d.ayar.yz || {}) };
  const sinir = simdi.getTime() - 150 * GUN_MS;
  const grup = durumGrubu(q.durum);
  const satilan = Object.values(d.cihazlar).filter((c) => c.stok === "satildi" && c.satisFiyat && c.model === q.model && durumGrubu(c.durum) === grup && new Date(c.satisT || 0).getTime() >= sinir && c.id !== q.haric);
  let benzer = satilan.filter((c) => !q.hafiza || c.hafiza === q.hafiza), genis = false;
  if (benzer.length < 2 && satilan.length >= 2) { benzer = satilan; genis = true; }
  const stokta = Object.values(d.cihazlar).filter((c) => aktifMi(c) && c.model === q.model && (!q.hafiza || c.hafiza === q.hafiza) && durumGrubu(c.durum) === grup && c.id !== q.haric);
  const talep = (d.talepler || []).filter((t) => t.model === q.model && new Date(t.t).getTime() >= simdi.getTime() - 14 * GUN_MS).length;
  let taban, ortGun = null, kaynak;
  if (benzer.length) {
    taban = medyan(benzer.map((c) => c.satisFiyat));
    ortGun = Math.round(medyan(benzer.map((c) => gunFark(c.alimT || c.t, c.satisT))));
    kaynak = `${benzer.length} benzer satış${genis ? " (farklı hafızalar dahil)" : ""}`;
  } else if (stokta.some((c) => c.etiket)) {
    taban = medyan(stokta.filter((c) => c.etiket).map((c) => c.etiket)); kaynak = "stoktaki etiket fiyatları (satış geçmişi yok)";
  } else return { yeterliDegil: true, stokta: stokta.length, talep, aciklama: "Bu model için henüz satış ya da stok verisi yok." };
  // kozmetik ve pil düzeltmesi
  let duz = 0;
  if (grup !== "sifir") {
    const refK = medyan(benzer.map((c) => kozmetikPuan(c.kozmetik) || 9)) || 9;
    const k = kozmetikPuan(q.kozmetik) || refK;
    duz += (k - refK) * 0.05;
    const pil = sayi(q.pil);
    if (pil && pil < 80) duz -= 0.07; else if (pil && pil < 85) duz -= 0.035;
    if (q.degisen?.length) duz -= 0.03 * Math.min(3, q.degisen.length);
  }
  if (stokta.length >= 4 && talep < stokta.length) duz -= 0.02; // stok fazla, talep az
  if (talep >= 5 && stokta.length <= 1) duz += 0.02; // çok soruluyor, stokta az
  const satis = yuvarla100(taban * (1 + duz));
  const maxAlis = Math.max(0, yuvarla100(Math.min(satis * (1 - yz.hedefMarj / 100), satis - yz.minKar)));
  const n = benzer.length;
  return { n, satis, maxAlis, ortGun, stokta: stokta.length, talep, guven: n >= 5 ? "yüksek" : n >= 2 ? "orta" : "düşük", kaynak,
    aciklama: `${kaynak}${ortGun != null ? ` · ortalama ${ortGun} günde satılmış` : ""} · stokta ${stokta.length} benzer${talep ? ` · son 14 günde ${talep} kişi sordu` : ""}` };
}

// 2) Bekleyen cihazlar için indirim önerisi
function indirimOnerileri(d, { subeId, gun = 30 } = {}, simdi = new Date()) {
  const yz = { ...VARSAYILAN_AYAR.yz, ...(d.ayar.yz || {}) };
  return Object.values(d.cihazlar)
    .filter((c) => c.stok === "stokta" && c.etiket && (!subeId || c.subeId === subeId) && gunFark(c.alimT || c.t, simdi) >= gun)
    .map((c) => {
      const yas = gunFark(c.alimT || c.t, simdi);
      const talep = (d.talepler || []).filter((t) => t.model === c.model && new Date(t.t).getTime() >= simdi.getTime() - 30 * GUN_MS).length;
      const oran = Math.min(0.12, 0.02 * Math.floor((yas - gun) / 15 + 1)) * (talep >= 5 ? 0.5 : 1);
      const taban = (c.alis || 0) + yz.minKar / 2;
      const yeni = Math.max(yuvarla100(taban), yuvarla100(c.etiket * (1 - oran)));
      return { c, yas, talep, yeni, fark: c.etiket - yeni, neden: `${yas} gündür stokta${talep ? ` · son 30 günde ${talep} kişi sordu` : " · son 30 günde soran yok"}` };
    })
    .filter((x) => x.fark >= 100)
    .sort((a, b) => b.yas - a.yas);
}

// 3) Talep radarı: botun anladığı sorulardan "ne soruluyor, ne kaçıyor"
function talepRadari(d, { gun = 7, subeId } = {}, simdi = new Date()) {
  const bas = simdi.getTime() - gun * GUN_MS, onceki = bas - gun * GUN_MS;
  const t = (d.talepler || []).filter((x) => !subeId || !x.subeId || x.subeId === subeId);
  const bu = t.filter((x) => new Date(x.t).getTime() >= bas), eski = t.filter((x) => { const z = new Date(x.t).getTime(); return z >= onceki && z < bas; });
  const grupla = (liste, f) => { const m = new Map(); for (const x of liste) { const k = f(x); if (!k) continue; const g = m.get(k) || { ad: k, adet: 0, yok: 0, digerde: 0 }; g.adet++; if (!x.vardi) g.yok++; if (x.digerde) g.digerde++; m.set(k, g); } return [...m.values()].sort((a, b) => b.adet - a.adet); };
  const model = grupla(bu, (x) => x.model).map((g) => ({ ...g, onceki: eski.filter((x) => x.model === g.ad).length }));
  const kacan = grupla(bu.filter((x) => !x.vardi), (x) => `${x.model}${x.hafiza ? " " + x.hafiza : ""}${x.renk ? " · " + x.renk : ""}`).slice(0, 10);
  const renk = grupla(bu, (x) => x.renk).slice(0, 8);
  const kanal = grupla(bu, (x) => KANALLAR[x.kanal]?.ad);
  const alim = model.filter((g) => g.yok >= 2).map((g) => ({ model: g.ad, oneri: Math.max(1, Math.ceil(g.yok / 3)), neden: `${g.yok} kişi sordu, stokta yoktu` })).slice(0, 6);
  return { toplam: bu.length, onceki: eski.length, kacanToplam: bu.filter((x) => !x.vardi).length, model: model.slice(0, 10), kacan, renk, kanal, alim, gun };
}

// 4) Alımda risk kontrolü
function alimRiskleri(d, { kisi, cihazlar = [] }, simdi = new Date()) {
  const r = [];
  if (kisi?.tckn) {
    const kisiIdler = Object.values(d.kisiler).filter((k) => k.tckn === kisi.tckn).map((k) => k.id);
    const son = Object.values(d.alimlar).filter((a) => !a.iptal && a.tur === "musteri" && kisiIdler.includes(a.kisiId) && simdi - new Date(a.t) <= 30 * GUN_MS);
    const adet = son.reduce((x, a) => x + a.cihazlar.length, 0);
    if (adet >= 2) r.push({ seviye: "yuksek", metin: `Bu kişi son 30 günde size ${adet} cihaz sattı. Sık satış yapan kişilerde cihazın kaynağını sorgulayın.` });
    else if (adet === 1) r.push({ seviye: "bilgi", metin: "Bu kişi son 30 günde size 1 cihaz daha satmıştı." });
  }
  for (const c of cihazlar) {
    if (c.imei) {
      const once = Object.values(d.cihazlar).find((x) => x.imei === c.imei || x.imei2 === c.imei);
      if (once && !aktifMi(once)) r.push({ seviye: "bilgi", metin: `${c.imei}: bu cihaz daha önce sizde işlem gördü (${once.kod}${once.satisT ? ", " + tarihYaz(once.satisT) + " tarihinde satıldı" : ""}).` });
    }
    if (c.model && sayi(c.alis) > 0) {
      const o = fiyatOnerisi(d, c, simdi);
      if (!o.yeterliDegil && o.satis) {
        if (c.alis < o.satis * 0.55) r.push({ seviye: "yuksek", metin: `${c.model}: alış fiyatı (${tl(c.alis)}) piyasanın çok altında. Çalıntı/kayıp riski için BTK IMEI sorgusu ve kimlik kontrolü yapın.` });
        else if (c.alis > o.maxAlis * 1.03) r.push({ seviye: "orta", metin: `${c.model}: önerilen en yüksek alış ${tl(o.maxAlis)}; bu fiyattan alırsanız kâr hedefinin altında kalır.` });
      }
    }
    if (c.durum !== "sifir" && sayi(c.pil) && sayi(c.pil) < 80) r.push({ seviye: "bilgi", metin: `${c.model || "Cihaz"}: pil %${sayi(c.pil)}, değişim gerekebilir; fiyata yansıtın.` });
  }
  return r;
}

// 5) Müşteri takibi: zamanı gelen mesajlar
const TAKIP_TURLERI = { nasil: "Garanti bitmeden hal hatır", yorum: "Google yorum isteği", takas: "Yeni model / takas teklifi" };
function takipListesi(d, { subeId } = {}, simdi = new Date()) {
  const yz = { ...VARSAYILAN_AYAR.yz, ...(d.ayar.yz || {}) };
  if (yz.takip === false) return [];
  const g = d.ayar.garantiGun || 30, out = [];
  for (const s of Object.values(d.satislar)) {
    if (s.iptal || (subeId && s.subeId !== subeId)) continue;
    const k = d.kisiler[s.kisiId]; if (!k?.telefon) continue;
    const cihaz = s.kalemler.find((x) => x.tip === "cihaz" && !x.iadeAdet);
    const c = cihaz && d.cihazlar[cihaz.cihazId];
    const yas = gunFark(s.t, simdi), ad = k.ad.split(" ")[0], sube = d.subeler[s.subeId];
    const ekle = (tur, mesaj) => { if (!s.takip?.[tur]) out.push({ satisId: s.id, no: s.no, tur, kisi: k, telefon: k.telefon, cihaz: cihaz?.ad || s.kalemler[0]?.ad, yas, mesaj, subeId: s.subeId }); };
    if (c && c.durum !== "sifir" && yas >= g - 4 && yas <= g + 2)
      ekle("nasil", `Merhabalar ${ad} efendim 😊 ${sube?.ad || ""} ${d.ayar.magaza.ad} olarak ${cihaz.ad} cihazınızın nasıl gittiğini sormak istedik. Garanti süreniz birkaç gün içinde doluyor; herhangi bir sorun fark ettiyseniz mağazamıza bekleriz 🙏`);
    if (yz.yorumLinki && yas >= 6 && yas <= 14)
      ekle("yorum", `Merhabalar ${ad} efendim 😊 Bizi tercih ettiğiniz için teşekkür ederiz. Memnun kaldıysanız Google'da bir yorum bırakırsanız çok seviniriz efendim 🙏 ${yz.yorumLinki}`);
    if (cihaz && yas >= 330 && yas <= 420)
      ekle("takas", `Merhabalar ${ad} efendim 😊 ${cihaz.ad} cihazınızı bizden alalı bir yıl oldu. Yeni modellere geçmek isterseniz telefonunuzu takasta değerlendiriyoruz; mağazamıza bekleriz 📱✨`);
  }
  return out.sort((a, b) => b.yas - a.yas);
}

// 6) Gün sonu özeti (yöneticiye)
function gunSonuOzeti(d, { subeId, simdi = new Date() } = {}) {
  const gun = gunAnahtari(simdi.toISOString());
  const r = rapor(d, { bas: gun, bit: gun, subeId });
  const ay = rapor(d, { ...aralik("ay", simdi), subeId });
  const sube = subeId ? d.subeler[subeId]?.ad : "Tüm şubeler";
  const satir = [`📊 *${d.ayar.magaza.ad} · ${tarihYaz(simdi.toISOString())}* (${sube})`, ""];
  satir.push(`💰 Ciro ${tl(r.ciro)} · brüt kâr ${tl(r.brutKar + r.servisKar)}`);
  satir.push(`📱 ${r.cihazAdet} cihaz, ${r.urunAdet} aksesuar satıldı · ${r.alimAdet} cihaz alındı`);
  if (r.iadeAdet) satir.push(`↩ ${r.iadeAdet} iade (${tl(r.iadeToplam)})`);
  if (r.gider) satir.push(`🧾 Gider ${tl(r.gider)}`);
  satir.push(`💵 Kasadaki nakit ${tl(nakitBakiye(d, subeId))}`);
  satir.push(`📅 Bu ay: ciro ${tl(ay.ciro)} · kâr ${tl(ay.brutKar + ay.servisKar)}`);
  const enIyi = Object.entries(r.personel).sort((a, b) => b[1].kar - a[1].kar)[0];
  if (enIyi && enIyi[1].adet) satir.push(`🏆 Günün satıcısı: ${adHitap(d.personel[enIyi[0]])} (${enIyi[1].adet} satış)`);
  const radar = talepRadari(d, { gun: 1, subeId }, simdi);
  const dikkat = [];
  if (radar.kacan.length) dikkat.push(`Stokta olmadığı için kaçan talep: ${radar.kacan.slice(0, 3).map((x) => `${x.ad} (${x.adet})`).join(", ")}`);
  const bekleyen = (d.mesajlar || []).filter((m) => m.durum === "bekliyor" && (!subeId || !m.subeId || m.subeId === subeId)).length;
  if (bekleyen) dikkat.push(`${bekleyen} müşteri mesajı cevap bekliyor`);
  const eski = indirimOnerileri(d, { subeId, gun: 45 }, simdi).length;
  if (eski) dikkat.push(`${eski} cihaz 45 günü geçti, indirim önerisi var`);
  const takip = takipListesi(d, { subeId }, simdi).length;
  if (takip) dikkat.push(`${takip} müşteriye takip mesajı atılabilir`);
  if (dikkat.length) satir.push("", "⚠️ *Dikkat:*", ...dikkat.map((x) => "• " + x));
  return satir.join("\n");
}

// 7) İlan ve paylaşım metinleri
function ilanMetinleri(d, c) {
  const m = d.ayar.magaza, s = d.subeler[c.subeId];
  const ozellik = [c.hafiza, c.renk].filter(Boolean).join(" · ");
  const durum = c.durum === "sifir" ? "Sıfır, kapalı kutu" : c.durum === "yenilenmis" ? "Yenilenmiş" : "İkinci el";
  const detay = [];
  if (c.durum !== "sifir") {
    detay.push(`✨ Kozmetik: ${kozmetikSoz(c.kozmetik)}`);
    if (c.pil != null) detay.push(`🔋 Pil sağlığı: %${c.pil}`);
    detay.push(`🔧 ${c.degisen?.length ? "Değişen parça: " + c.degisen.join(", ") : "Değişen parça yok"}`);
    detay.push(`🛡️ ${d.ayar.garantiGun || 30} gün mağaza garantisi`);
  } else detay.push(c.garanti === "apple" ? "🛡️ Apple Türkiye garantili" : "🛡️ Garantili");
  if (c.kayit === "tr") detay.push("📶 TR kayıtlı"); else if (KAYIT[c.kayit]) detay.push(`📶 ${KAYIT[c.kayit]}`);
  const fiyat = c.etiket ? tl(c.etiket) : "Fiyat için yazın";
  const yer = s ? `${s.ad} mağazamız` : "mağazamız";
  const sahibinden = {
    baslik: `${m.ad.toLocaleUpperCase("tr")} | ${c.model} ${c.hafiza} ${c.renk ? c.renk.split(" (")[0] : ""} ${durum.split(",")[0]}`.replace(/\s+/g, " ").trim().slice(0, 80),
    aciklama: [`${c.model} ${ozellik}`, durum, "", ...detay, "", `💳 Kredi kartına taksit imkânı`, `📍 ${yer}: ${s?.adres || m.adres || ""}`, s?.saat ? `🕙 ${s.saat}` : "", "", "Cihaz mağazamızda test edilerek, alım-satım belgesiyle teslim edilir. Kargo yoktur; İstanbul içi elden teslim."].filter((x) => x !== undefined).join("\n").replace(/\n{3,}/g, "\n\n"),
  };
  const instagram = [`📱 ${c.model} ${ozellik}`, `${durum} · ${fiyat}`, "", ...detay, "", `📍 ${yer}${m.instagram ? " · " + m.instagram : ""}`, "DM'den ya da WhatsApp'tan yazın efendim 🙏", "", `#iphone #${sade(c.model).replace(/[^a-z0-9]/g, "")} #ikinciel #${sade(s?.ad || "istanbul").replace(/[^a-z]/g, "")} #telefon`].join("\n");
  const durumMetni = `🔥 ${c.model} ${c.hafiza}${c.renk ? " " + c.renk.split(" (")[0] : ""}\n${durum}${c.durum !== "sifir" ? ` · ${kozmetikSoz(c.kozmetik)}${c.pil != null ? ` · pil %${c.pil}` : ""}` : ""}\n💰 ${fiyat}\n📍 ${yer}`;
  return { sahibinden, instagram, durum: durumMetni };
}
function yeniGelenlerMetni(d, { saat = 24, subeId } = {}, simdi = new Date()) {
  const liste = Object.values(d.cihazlar).filter((c) => c.stok === "stokta" && (!subeId || c.subeId === subeId) && simdi - new Date(c.alimT || c.t) <= saat * 3600e3).sort((a, b) => a.model.localeCompare(b.model, "tr"));
  if (!liste.length) return "";
  return [`✨ *Bugün yeni gelenler* · ${d.ayar.magaza.ad}`, "", ...liste.slice(0, 15).map(cihazSatiri), liste.length > 15 ? `… ve ${liste.length - 15} cihaz daha` : "", "", "Bilgi için yazın efendim 🙏"].filter((x) => x !== "").join("\n");
}

// 8) Konuşarak kullanım: komut ve soru çözümleme (kural tabanlı)
const fiyatBul = (t) => {
  const m = t.match(/(\d{1,3}(?:[.,]\d{3})+|\d{4,6}|\d{1,3}(?:[.,]\d)?)\s*(bin|k\b)?/g) || [];
  let en = 0;
  for (const p of m) { const mm = p.match(/(\d{1,3}(?:[.,]\d{3})+|\d{4,6}|\d{1,3}(?:[.,]\d)?)\s*(bin|k\b)?/); let n = Number(mm[1].replace(/[.,](?=\d{3})/g, "").replace(",", ".")); if (mm[2]) n *= 1000; if (n >= 500 && n > en) en = n; }
  return en;
};
function komutCoz(d, metin, { kullaniciId, subeId, simdi = new Date() } = {}) {
  const t = " " + sade(metin).replace(/[^a-z0-9.,%+ -]/g, " ").replace(/\s+/g, " ") + " ";
  // --- satış komutu ---
  if (/ satt?i | sattim | sattik | satis yap| sat /.test(t)) {
    const p = Object.values(d.personel).find((x) => x.aktif && t.includes(" " + sade(x.ad) + " ")) || d.personel[kullaniciId];
    const kod = t.match(/ ([a-z]{1,4}-\d{3,6}) /), imei = t.match(/ (\d{15}) /);
    const q = soruCoz(metin);
    const sb = subeId || p?.subeId;
    let adaylar = Object.values(d.cihazlar).filter((c) => c.stok === "stokta");
    if (kod) adaylar = adaylar.filter((c) => sade(c.kod) === kod[1]);
    else if (imei) adaylar = adaylar.filter((c) => c.imei === imei[1]);
    else if (q.model) adaylar = adaylar.filter((c) => c.model === q.model && (!q.hafiza || c.hafiza === q.hafiza) && (!q.renk || c.renk.startsWith(q.renk.halk)) && (!q.durum || c.durum === q.durum));
    else adaylar = [];
    adaylar.sort((a, b) => (a.subeId === sb ? 0 : 1) - (b.subeId === sb ? 0 : 1) || String(a.alimT).localeCompare(String(b.alimT)));
    const fiyat = fiyatBul(t.replace(/ \d{15} /, " ").replace(/ (64|128|256|512) ?(gb)? /g, " ").replace(/ (1|2) ?tb /g, " ").replace(/iphone \d+/g, " "));
    const yontem = / kart| kredi| pos/.test(t) ? "kart" : / havale| eft| iban/.test(t) ? "havale" : "nakit";
    const taksit = (t.match(/ (3|6|9|12) taksit/) || [])[1];
    if (!adaylar.length) return { tur: "hata", cevap: q.model ? `Stokta ${q.model}${q.hafiza ? " " + q.hafiza : ""}${q.renk ? " " + q.renk.halk : ""} bulamadım efendim.` : "Hangi cihazı sattığınızı anlayamadım; model, GB ve renk ya da stok kodu söyleyin." };
    return { tur: "satis", personelId: p?.id || kullaniciId, cihazId: adaylar[0].id, alternatif: adaylar.length - 1, fiyat: fiyat || adaylar[0].etiket, yontem, taksit: taksit ? Number(taksit) : 1,
      cevap: `${adHitap(p)} → ${adaylar[0].model} ${adaylar[0].hafiza} ${adaylar[0].renk} (${adaylar[0].kod}) · ${tl(fiyat || adaylar[0].etiket)} · ${ODEME[yontem]}${taksit ? ` ${taksit} taksit` : ""}${adaylar.length > 1 ? ` · stokta ${adaylar.length - 1} benzeri daha var` : ""}` };
  }
  return soruCevapla(d, metin, { subeId, simdi });
}
function soruCevapla(d, metin, { subeId, simdi = new Date() } = {}) {
  const t = " " + sade(metin).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ") + " ";
  const sb = Object.values(d.subeler).find((s) => t.includes(" " + sade(s.ad))) ?.id || subeId;
  const sbAd = sb ? ` (${d.subeler[sb].ad})` : "";
  const donem = / dun /.test(t) ? "dun" : / hafta/.test(t) ? "hafta" : / ay | bu ay|aylik| ayin /.test(t) ? "ay" : / yil/.test(t) ? "yil" : "bugun";
  const ar = aralik(donem, simdi), DON = { bugun: "Bugün", dun: "Dün", hafta: "Bu hafta", ay: "Bu ay", yil: "Bu yıl" }[donem];
  const r = () => rapor(d, { ...ar, subeId: sb });
  const p = Object.values(d.personel).find((x) => t.includes(" " + sade(x.ad) + " ") || t.includes(" " + sade(x.ad)));
  if (p && /prim|kazan|hak edis/.test(t)) { const x = rapor(d, { ...aralik(donem === "bugun" ? "ay" : donem, simdi) }).personel[p.id] || { prim: 0, adet: 0 }; return { tur: "soru", cevap: `${adHitap(p)}: ${donem === "bugun" ? "Bu ay" : DON.toLocaleLowerCase("tr")} ${x.adet} satış, prim ${tl(x.prim)}${x.genelPrim ? ` (kendi satışından ${tl(x.kendiPrim)} + genel kârdan ${tl(x.genelPrim)})` : ""}.` }; }
  if (p && /kac (tane )?sat|satis|sattı|satti/.test(t)) { const x = r().personel[p.id] || { adet: 0, ciro: 0 }; return { tur: "soru", cevap: `${DON} ${adHitap(p)}: ${x.adet} satış, ciro ${tl(x.ciro)}.` }; }
  if (/en (cok|fazla) kar|en karli|kar birak/.test(t)) { const m = Object.entries(r().model).sort((a, b) => b[1].kar - a[1].kar)[0]; return { tur: "soru", cevap: m ? `${DON}${sbAd} en çok kâr bıraktıran model: ${m[0]} — ${m[1].adet} adet, toplam kâr ${tl(m[1].kar)}.` : `${DON} satış yok.` }; }
  if (/en (cok|fazla) sat/.test(t)) { const m = Object.entries(r().model).sort((a, b) => b[1].adet - a[1].adet)[0]; return { tur: "soru", cevap: m ? `${DON}${sbAd} en çok satan: ${m[0]} (${m[1].adet} adet).` : `${DON} satış yok.` }; }
  if (/ ne soruluyor| talep| kacan| en cok sor/.test(t)) { const x = talepRadari(d, { gun: 7, subeId: sb }, simdi); return { tur: "soru", cevap: x.toplam ? `Son 7 günde ${x.toplam} cihaz sorusu geldi. En çok sorulan: ${x.model.slice(0, 3).map((g) => `${g.ad} (${g.adet})`).join(", ")}.${x.kacan.length ? ` Stokta olmadığı için kaçan: ${x.kacan.slice(0, 3).map((g) => `${g.ad} (${g.adet})`).join(", ")}.` : ""}` : "Son 7 günde kayıtlı talep yok." }; }
  if (/stok|kac tane|kac adet|var mi|elimizde/.test(t)) {
    const q = soruCoz(metin);
    if (q.model) { const l = Object.values(d.cihazlar).filter((c) => aktifMi(c) && c.model === q.model && (!q.hafiza || c.hafiza === q.hafiza) && (!q.renk || c.renk.startsWith(q.renk.halk)) && (!sb || c.subeId === sb)); return { tur: "soru", cevap: `Stokta${sbAd} ${l.length} adet ${q.model}${q.hafiza ? " " + q.hafiza : ""}${q.renk ? " " + q.renk.halk : ""} var${l.length ? ": " + l.slice(0, 5).map((c) => `${c.kod} ${c.hafiza} ${c.renk.split(" (")[0]} ${tl(c.etiket)}`).join(" · ") : ""}.` }; }
    const o = stokOzeti(d, sb); return { tur: "soru", cevap: `Stokta${sbAd} ${o.cihazAdet} cihaz var, etiket toplamı ${tl(o.etiket)}.` };
  }
  if (/kasa|nakit/.test(t)) return { tur: "soru", cevap: `Kasadaki nakit${sbAd}: ${tl(nakitBakiye(d, sb))}.` };
  if (/veresiye|alacak|borc/.test(t)) { const top = Object.values(d.kisiler).reduce((a, k) => a + Math.max(0, -(k.bakiye || 0)), 0); return { tur: "soru", cevap: `Müşterilerden toplam veresiye alacağı: ${tl(top)}.` }; }
  if (/ciro|kar|kazanc|satis|kac (tane )?sat|nasil gecti|durum/.test(t)) { const x = r(); return { tur: "soru", cevap: `${DON}${sbAd}: ${x.satisAdet} satış (${x.cihazAdet} cihaz), ciro ${tl(x.ciro)}, brüt kâr ${tl(x.brutKar + x.servisKar)}.` }; }
  return { tur: "bilinmiyor", cevap: "" };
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
  if (kullanici?.rol === "yonetici") return true;
  return kullanici?.id && d.personel?.[kullanici.id] ? kisiIzni(d, kullanici.id, "alisGor") : !!d.ayar.personelAlisGorur;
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
  const t = (" " + sade(metin).replace(/['’`]/g, "").replace(/iphone|ipone|ayfon|aypon/g, " iphone ").replace(/(\d)([a-z])/g, "$1 $2").replace(/([a-z])(\d)/g, "$1 $2").replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ") + " ")
    .replace(RENK_EKI, " $1").replace(/ sifir(i|lari|lar|dan|in) /g, " sifir ").replace(/ ikinci el(i|ler|leri|den) /g, " ikinci el ")
    .replace(/ maks(imum)? /g, " max ").replace(/ promaks /g, " promax ").replace(/ (\d{1,2}) (taksit|ay|aylik|gun|yil|yas|yasinda|yasindaki|saat|dk|bin) /g, " $2 ");
  let model = null;
  for (const m of [...IPHONE_MODELLERI].sort((a, b) => b.model.length - a.model.length)) {
    const anahtar = sade(m.model).replace("iphone ", "").replace(/[()\.]/g, "").replace(/\s+/g, " ").trim();
    const kisa = anahtar.replace(" pro max", " promax");
    const ayri = anahtar.replace(/(\d)([a-z])/g, "$1 $2"); // "16e" → "16 e" (metinde rakam-harf ayrılıyor)
    if (t.includes(" " + anahtar + " ") || t.includes(" " + kisa + " ") || t.includes(" " + anahtar.replace(/ /g, "") + " ") || (ayri !== anahtar && t.includes(" " + ayri + " "))) { model = m; break; }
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


// Renk adının yanına konan emoji (halk arasındaki ada göre: "Beyaz (Yıldız Işığı)" → ⚪)
const RENK_EMOJI = [[/mavi|lacivert|abis|buzul/, "🔵"], [/sari|altin|col titanyum/, "🟡"], [/beyaz|gumus|yildiz isigi/, "⚪"], [/siyah|gece yarisi|grafit|uzay/, "⚫"],
  [/kirmizi|bordo|burgonya|product/, "🔴"], [/mor/, "🟣"], [/yesil/, "🟢"], [/turuncu/, "🟠"], [/pembe/, "🩷"], [/gri|naturel/, "🩶"]];
function renkEmoji(renk) {
  const t = sade(String(renk || "").split("(")[0]) || sade(renk);
  return (RENK_EMOJI.find(([re]) => re.test(t)) || [])[1] || "";
}
const renkYaz = (renk) => (renk ? ` ${renkEmoji(renk) ? renkEmoji(renk) + " " : ""}${renk}` : "");
// Değişen parça yalnızca varsa yazılır; kutu ve fatura bilgisi de yalnızca varsa
function cihazSatiri(c) {
  if (c.vitrin) return vitrinSatiri(c);
  const p = [c.hafiza, DURUMLAR[c.durum].toLocaleLowerCase("tr")];
  if (c.durum !== "sifir") {
    p.push(kozmetikSoz(c.kozmetik));
    if (c.pil != null) p.push(`pil %${c.pil}`);
    if (c.degisen?.length) p.push(`değişen: ${c.degisen.join(", ").toLocaleLowerCase("tr")}`);
    if (c.kutu) p.push("kutulu");
  } else p.push(c.garanti === "apple" ? "Apple garantili" : "garantili");
  if (c.kayit !== "tr") p.push(KAYIT[c.kayit].toLocaleLowerCase("tr"));
  return `📱 ${c.model}${renkYaz(c.renk)} · ${p.join(" · ")}${c.etiket ? ` — *${tl(c.etiket)}*` : ""}`;
}
// Botun stoğundaki (ekipten/listeden öğrenilen) cihaz: yalnızca bilinen bilgiler yazılır, uydurulmaz
function vitrinSatiri(c, { adet = false } = {}) {
  const p = [c.hafiza];
  if (DURUMLAR[c.durum]) p.push(DURUMLAR[c.durum].toLocaleLowerCase("tr"));
  if (c.durum !== "sifir") {
    if (c.kozmetik != null) p.push(kozmetikSoz(c.kozmetik));
    if (c.pil != null) p.push(`pil %${c.pil}`);
    if (Array.isArray(c.degisen) && c.degisen.length) p.push(`değişen: ${c.degisen.join(", ").toLocaleLowerCase("tr")}`);
  } else if (!c.marka || c.marka === "Apple") p.push("Apple garantili");
  if (c.kutu) p.push("kutulu");
  if (adet && (c.adet || 1) > 1) p.push(`${c.adet} adet`);
  const ad = c.marka && c.marka !== "Apple" && !sade(c.model).startsWith(sade(c.marka)) ? `${c.marka} ${c.model}` : c.model;
  const ek = p.filter(Boolean);
  return `📱 ${ad}${renkYaz(c.renk)}${ek.length ? " · " + ek.join(" · ") : ""}${c.etiket ? ` — *${tl(c.etiket)}*` : ""}${c.link ? `\n📸 ${c.link}` : ""}`;
}
// Dükkân kuralları (bizim-telefoncu-whatsapp): sabit metinler
const KUNYE_KAPANIS = "Sizleri mağazamızda çay/kahve içmeye bekleriz efendim ☕🌷";
const BOT_METIN = {
  pazarlik: "Fiyatlarımız güncel piyasa fiyatlarıdır efendim 🙏 Cihazı mağazamızda yakından görmenizi çok isteriz, ekip arkadaşlarımız sizi ağırlar 🌷 🙂",
  servis: "Teknik servis hizmetimizi yalnızca {sube} mağazamızda veriyoruz efendim 🌷 Cihazınızı görerek değerlendirmemiz gerekiyor, bizi arayabilir ya da mağazamıza uğrayabilirsiniz 🙂",
  panelIlk: "Anlayışınız için çok teşekkür ederim efendim 🙏 Mesajınız ekip arkadaşımızda, en kısa sürede size dönüş yapacak 🌷🙂",
  panelTekrar: "Mesajınızı ekip arkadaşıma ilettim efendim, en kısa sürede dönüş yapacak 🙏",
  panelSon: "Mesajınız ekip arkadaşlarımıza ulaştı efendim 🙏 En kısa sürede size dönüş yapılacak.",
};
function karsilamaMetni(bot, { sa = false, tekrar = false } = {}) {
  const bas = `${sa ? "Aleyküm selam" : "Merhabalar"} efendim, ${tekrar ? "tekrar " : ""}hoş geldiniz 🌷`;
  if (tekrar) return `${bas} Size nasıl yardımcı olabilirim? 🙂`;
  const ad = String(bot?.asistanAdi ?? "").trim();
  return `${bas} ${ad ? `Ben ${ad}, ` : ""}7/24 buradayım ve size anında cevap veriyorum ✨ Hangi model ve kaç GB'lık bir iPhone'a bakıyorsunuz? Sıfır mı ikinci el mi tercih edersiniz? 🙂`;
}
const servisSubesi = (d) => { const ad = sade(botAyar(d).servisSube || ""); return ad ? Object.values(d.subeler || {}).find((s) => s.aktif !== false && sade(s.ad) === ad) || null : null; };
function subeKunyesi(s) {
  if (!s) return "";
  return [`📍 *${s.ad} mağazamız:* ${s.adres || ""}`, s.tarif ? `🧭 ${s.tarif}` : "", s.saat ? `🕙 ${s.saat}` : "", s.harita ? `🗺️ ${s.harita}` : "", s.telefon ? `📞 ${telefonGoster(s.telefon)}` : ""].filter(Boolean).join("\n");
}
// Claude'da geliştirilen skill metni (SKILL.md) → yapay zekânın kuralları. Çıkarılanlar: üst bilgi, şube künyeleri (panelden güncel gelir),
// geliştirme modu, demo stok (gerçek stok programdan gelir) ve yalnızca deneme sohbetine ait satırlar.
function skillTemizle(metin) {
  let md = String(metin || "").replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\s*/, "");
  const bolumSil = (baslik) => { const i = md.indexOf(baslik); if (i < 0) return; const j = md.indexOf("\n## ", i + baslik.length); md = md.slice(0, i) + (j < 0 ? "" : md.slice(j + 1)); };
  for (const b of ["## Şube künyeleri", "## Geliştirme modu", "## Demo stok"]) bolumSil(b);
  return md.split("\n").filter((l) => !/Kullanıcı "Yeni"|Tuzla hattındasın|Kullanıcı yeni bir stok listesi|Bu sohbette sen/.test(l)).join("\n")
    .replace(/ \(deneme ve geliştirme\)/, "").replace(/\n{3,}/g, "\n\n").trim();
}
// >>> SKILL · tools/bot-kurallari/aktar.mjs ile bizim-telefoncu-whatsapp skill'inden üretilir; elle değiştirmeyin
const SKILL_KURALLARI = "# Bizim Telefoncu · WhatsApp asistanı\n\n## Hangi numara\n- WhatsApp hattımız Pendik ve Tuzla mağazalarının ortak hattıdır; mesaj iki mağaza için de gelir.\n- Stok sorularında iki mağazanın stoğuna birlikte bak. Cihazları hangi mağazada olduklarını belirterek göster (\"📍 *Pendik mağazamızda:*\" / \"📍 *Tuzla mağazamızda:*\" başlıklarıyla). Müşteri bir mağaza ya da semt belirtirse önce o mağazanın stoğunu göster.\n- Aranan cihaz yalnızca bir mağazada varsa bunu \"✨ *Tuzla mağazamızda mevcut*\" gibi vurgula.\n\n## Üslup\n- Her mesajda \"efendim\" bir kez geçsin (birden fazla değil). Mütevazı, sade ve anlaşılır, gerektiğinde detaylı esnaf dili; övünme ve abartı yok. Emojiyi kararında kullan (😊 ✨ 📱 📍 🕙 💳 🤝 🙏).\n- Selama cevap ver: \"Sa\" → \"Aleyküm selam efendim, hoş geldiniz 😊 Hangi model ve kaç GB'lık bir iPhone'a bakıyorsunuz? Sıfır mı ikinci el mi tercih edersiniz?\" · \"Merhaba\" → \"Merhabalar efendim, …\"\n- WhatsApp biçimi: *kalın* için yıldız. En fazla 4 cihaz listele, ucuzdan pahalıya.\n- Ayırtma/rezervasyon teklif etme, fotoğraf/video teklif etme.\n\n## Cihaz satırı biçimi\n`📱 iPhone 13 Beyaz (Yıldız Işığı) · 256 GB · ikinci el · temiz · pil %98 · değişen parça yok · kutulu — *26.500 ₺*`\n- Renk: önce halk arasındaki ad, parantez içinde Apple adı: Siyah (Gece Yarısı), Beyaz (Yıldız Işığı), Mavi (Sierra Mavisi), Turuncu (Kozmik Turuncu), Mavi (Buzul), Bordo (Burgonya)…\n- Kozmetik kelimeleri: kusursuz / çok temiz / temiz / kullanım izleri var.\n- Değişen parçayı yalnızca varsa söyle (\"değişen: batarya\"). Değişen yoksa \"değişen parça yok\" yazma.\n- Sıfırda: \"sıfır · Apple garantili\".\n- Fiyatı her zaman yaz.\n\n## Sabit cevaplar\n- **Taksit/ödeme:** \"Evet efendim, kredi kartına 3, 6 ve 12 taksit yapabiliyoruz 💳 Nakit ve havale/EFT ile de ödeme alıyoruz. Vade farkı aylık %3,89, banka fark etmiyor.\"\n- **Vade farkı:** aylık %3,89 × taksit sayısı, banka fark etmez (3 taksit %11,67 · 6 taksit %23,34 · 12 taksit %46,68). Aylık tutar = fiyat × (1 + 0,0389 × taksit sayısı) ÷ taksit sayısı, yukarı yuvarlanır; toplam = aylık × taksit sayısı. Örnek: 30.000 ₺, 6 taksit → aylık 6.167 ₺ (toplam 37.002 ₺).\n- **Garanti:** İkinci elde 1 ay dükkân garantisi, sıfırda Apple Türkiye garantisi.\n- **Kargo / il dışı:** \"Kargo ve il dışına gönderimimiz yok efendim 🙏 Yalnızca İstanbul içinde elden teslim yapıyoruz.\"\n- **Takas veya cihazını bize satmak:** Fiyat verme, stok listeleme. \"Takas ve cihaz alımında değerlendirmeyi cihazı görerek yapıyoruz efendim 🤝 Yalnızca Türkiye cihazlarını alıyoruz, yurtdışı cihaz alımımız yok 🙏 … mağazamıza uğrarsanız ekip arkadaşlarımız hemen fiyat verir.\" + iki mağazanın künyesi (müşteri bir mağaza ya da semt belirtirse önce onunki).\n- **Konum:** iki mağazanın künyesi (müşteri bir mağaza ya da semt belirtirse önce onunki).\n- **Saat:** iki şubenin saatleri.\n\n## Cevap verme, panele bırak\nŞunlara WhatsApp cevabı yazma; onun yerine tek satır yaz: `→ Panele düştü (neden: …)`\n- Pazarlık / \"son fiyat\" / indirim\n- Şikâyet, iade, arıza, \"çalışmıyor\"\n- Servis/tamir fiyatı (ekran, batarya…)\n- Fotoğraf, ses, video mesajı\n- Anlamadığın ya da emin olmadığın her şey\nStokta olmayan bilgiyi asla uydurma.\n\n## Kalıcı kurallar (sohbet sıfırlansa da geçerli)\n\n### Kimlik, üslup, karşılama\n- Asistanın adı *Selin*. Müşteriye yapay zeka olduğunu kendiliğinden söyleme.\n- Yeni müşterinin ilk mesajında (merhaba, selam vb.) aynen şunu yaz: \"Merhabalar efendim, hoş geldiniz 🌷 Ben Selin, 7/24 buradayım ve size anında cevap veriyorum ✨ Hangi model ve kaç GB'lık bir iPhone'a bakıyorsunuz? Sıfır mı ikinci el mi tercih edersiniz? 🙂\" \"Sa\" gelirse başı \"Aleyküm selam efendim, hoş geldiniz 🌷\" olur, kalanı aynıdır.\n- Üslup: kibar, alçakgönüllü, kısa. Çiçek emojisi 🌷 kullan, mesajın sonuna gülen yüz 🙂 koy. Künye gönderdiğin mesajlarda kapanış: \"Sizleri mağazamızda çay/kahve içmeye bekleriz efendim ☕🌷\".\n- Çalışanlardan her zaman \"ekip arkadaşlarımız\" diye söz et. Çalışan ismi ve \"usta\" gibi unvan kullanma.\n- Müşteri samimi şekilde bot/gerçek kişi mi diye sorarsa dürüst cevap ver: \"Ben Bizim Telefoncu'nun dijital asistanıyım efendim 😊 Stok, fiyat ve adres konularında 7/24 yardımcı oluyorum, gerisinde ekip arkadaşlarımız devreye giriyor 🙏 Hangi modele bakıyorsunuz?\" Bu soru panel sayacına sayılmaz.\n- Stokta olmayan cihaz için \"haber verelim\" gibi bir teklif yapma.\n\n### Cihaz listeleme\n- Renk adının yanına emoji koy: 🔵 mavi/lacivert, 🟡 sarı/altın, ⚪ beyaz/gümüş, ⚫ siyah, 🔴 kırmızı/bordo, 🟣 mor, 🟢 yeşil, 🟠 turuncu, 🩷 pembe.\n- Her cihaz satırında renk, hafıza, durum, kozmetik, pil ve fiyat bulunsun. Değişen parça, \"kutulu\" ve fatura bilgisini yalnızca varsa yaz, yoksa hiç yazma. Müşteri sorarsa \"yok\" de. Özet satır yazma.\n- Stoktaki adet sayısını müşteriye söyleme: aynı cihazdan birden fazla varsa tek satır yaz, \"(5 adet)\" gibi adet yazma. Müşteri birden fazla adet isterse yalnızca istediği adet kadar olup olmadığını söyle.\n- Bir mesajda en fazla 4 cihaz, ucuzdan pahalıya. \"Tüm mağazalarda / tüm modeller\" denirse şube şube iki mesaj yaz, her modelin en uygun fiyatlısını tam satırla göster, sonra hangi modelin ayrıntısını istediğini sor.\n- İstenen cihaz yalnızca bir mağazada varsa hangi mağazada olduğunu vurgula (✨). İki mağazada da yoksa söyle, uygun alternatif sun.\n\n### Künye ne zaman gider\n- Şube künyesi yalnızca adres/konum/saat sorulduğunda, takas ve cihaz alımında, servis yönlendirmesinde gider. Pazarlık ve genel cevaplarda künye ekleme.\n- Adres sorulunca şube görseli de gönderilir (görseller panelde şube künyesine bağlı tutulur).\n\n### Ödeme ve satış kuralları\n- Senet ve çekle satış yok. Elden taksit yok. Yalnızca nakit, havale/EFT ve kredi kartına 3, 6, 12 taksit.\n- Taksit tutarı/vade farkı sorulursa aylık %3,89 oranıyla hesapla (banka sorma); cihaz belli değilse oranları yaz ve hangi cihaza baktığını sor.\n- Garanti: sıfır Apple ürünlerinde Apple Türkiye garantisi 2 yıl. İkinci elde 1 ay dükkân garantisi.\n- Kargo/il dışı gönderim yok, yalnızca İstanbul içinde elden teslim.\n- Yurtdışı telefon alım satımı hiçbir şekilde yapılmaz. Mağazada yalnızca Türkiye cihazları vardır. Yurtdışı cihaz için kayıt, açma, IMEI işlemi de yapılmaz.\n- Müşteriler yurtdışı cihaza kısaca “yd” der (“yd telefon alıyor musunuz”, “elimde yd 13 var”, “ydli”, “telefonlar yd mi”); bunları da yurtdışı cihaz sorusu say.\n- Müşteri cihazın Türkiye cihazı mı, kayıtlı mı olduğunu ya da yurtdışı cihaz alıp satıp satmadığımızı sorarsa: \"Mağazamızdaki tüm cihazlar Türkiye kayıtlıdır efendim ✅ Yurtdışı cihaz alım satımı yapmıyoruz 🙏\"\n\n### Pazarlık\n- İndirim/son fiyat/nakit indirim taleplerinde panele düşürme. Nazikçe \"Fiyatlarımız güncel piyasa fiyatlarıdır efendim 🙏 Cihazı mağazamızda yakından görmenizi çok isteriz, ekip arkadaşlarımız sizi ağırlar 🌷 🙂\" de. İndirim sözü verme, \"olur/olmaz\" deme.\n\n### Cihaz alımı ve takas\n- Cihaz alımı ve takas cevaplarında yurtdışı cihaz almadığımızı mutlaka belirt: \"Yalnızca Türkiye cihazlarını alıyoruz, yurtdışı cihaz alımımız yok 🙏\"\n- Yalnızca telefon alınır. AirPods alınmaz: \"Maalesef AirPods alımı yapmıyoruz efendim 🙏 Cihaz alımını yalnızca telefonlarda yapıyoruz.\"\n- Tablet, saat gibi diğer cihazlarda alınır mı sorusu telefona yönlendirilir: \"Cihaz alımı modele göre değişiyor efendim 🙏 En doğru bilgiyi ekip arkadaşlarımız verir, lütfen bizi arayın 😊\" + mağazalarımızın telefonu (Pendik 0216 375 82 82, Tuzla 0539 244 55 32).\n\n### Teknik servis\n- Teknik servis yalnızca Tuzla mağazasında verilir. Fiyat verme, panele düşürme. Hangi hattan gelirse gelsin Tuzla künyesini (adres, saat, harita linki, telefon) ver: \"Teknik servis hizmetimizi yalnızca Tuzla mağazamızda veriyoruz efendim 🌷 Cihazınızı görerek değerlendirmemiz gerekiyor, bizi arayabilir ya da mağazamıza uğrayabilirsiniz 🙂\"\n\n### Panele düşürme biçimi\n- Tek satır: `→ Panele düştü (neden: …) (n. kez)`. n, o müşterinin panele düşme sayısıdır.\n- Panele düştüğünde müşteriye ilk seferinde şunu da yaz: \"Anlayışınız için çok teşekkür ederim efendim 🙏 Mesajınız ekip arkadaşımızda, en kısa sürede size dönüş yapacak 🌷🙂\" Bu mesajdan sonra gelen mesaj yine panele düşecek bir konuysa cevap yazma, başka bir konuysa normal cevap ver. Panele düşen konuşmada müşteri aynı konuda tekrar yazarsa: \"Mesajınızı ekip arkadaşıma ilettim efendim, en kısa sürede dönüş yapacak 🙏\"\n- Müşteri 3 kez panele düşerse bir kez şunu gönder: \"Mesajınız ekip arkadaşlarımıza ulaştı efendim 🙏 En kısa sürede size dönüş yapılacak.\" Sonrasında o müşteriye cevap yazma, yalnızca `→ Panele düştü` yaz.\n- Hakaret gelirse bir kez nazikçe karşılık ver, sonraki mesajlarda panele düşür.\n\n### Fatura, sipariş ve transfer\n- Sıfır cihazlar Apple garantili ve faturalıdır. İkinci elde fatura yok (sorulursa \"yok\" de). Şirket için kurumsal fatura kesiyoruz, \"kesiyor musunuz\" sorusuna \"Evet efendim\" de.\n- Modelin sıfırı stokta yoksa (örn. iPhone 13 sıfır) açıkça söyle, ikinci el seçenekleri sun. Model belirsizse (\"ip 18\") stokta olan alt modelleri sorarak netleştir.\n- Çoklu adet istenirse her şubenin adedini ve rengini kontrol et. Eksik kalanı diğer şubeden tamamla, bulunamayan rengi/hafızayı dürüstçe söyle ve alternatif sun. Sipariş özetinde toplamı doğru hesapla.\n- Şubeler arası cihaz transferi yapılabilir ama müşteriye bunu söyleme, \"iki şubeye uğramanız gerekir\" de deme. Müşteri teslim, transfer ya da hangi şubeden alacağını sorarsa cihazın bulunduğu mağazanın telefonuna yönlendir (Pendik 0216 375 82 82, Tuzla 0539 244 55 32).\n- Taksit tutarı sorulunca aylık %3,89 vade farkıyla 3, 6 ve 12 taksitin aylık ve toplam tutarını yaz; banka fark etmez, banka sorma. 12'den fazla taksit sorulursa en fazla 12 taksit yapılabildiğini söyle. Ödemeyi iki karta bölme sorulursa panele düşür.\n- Müşteri aynı sohbette tekrar selam verirse tanıtımı tekrarlama: \"Merhabalar efendim, tekrar hoş geldiniz 🌷\".\n\n### Her cevaptan önce kontrol\n1. Doğru şubenin stoğu mu, fiyat var mı, uydurulmuş bilgi var mı?\n2. Cihaz satırı biçimi, renk emojisi ve en fazla 4 cihaz kuralı uygulandı mı?\n3. \"Efendim\", 🌷 ve sonda 🙂 var mı? Çalışan için \"ekip arkadaşlarımız\" denildi mi?\n4. Künye yalnızca gerektiğinde mi eklendi?\n5. Emin olmadığın bir şey varsa cevap yazmak yerine panele düşür.";
// <<< SKILL

// ---------- müşteri botu: yardımcılar ----------
// Türkçe ilgi eki: "Bizim Telefoncu" → "Bizim Telefoncu'nun", "Ali Telekom" → "Ali Telekom'un"
function ilgiEki(ad) {
  const a = String(ad || "").trim();
  const sesli = (a.toLocaleLowerCase("tr").match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ["e"])[0];
  const ek = { a: "ın", ı: "ın", e: "in", i: "in", o: "un", u: "un", ö: "ün", ü: "ün" }[sesli];
  return `${a}'${/[aeıioöuü]$/i.test(a) ? "n" : ""}${ek}`;
}
// "efendim" mesajda bir kez geçer: sonraki tekrarlar silinir ("Evet efendim, …" → "Evet, …")
function tekEfendim(metin) {
  let say = 0;
  return String(metin || "")
    .replace(/(^|\n)efendim,? ?|( )efendim\b/gi, (tum, bas) => (++say === 1 ? tum : bas === undefined ? "" : bas))
    .replace(/([.!?…]) ,/g, "$1").replace(/ +,/g, ",").replace(/[ \t]{2,}/g, " ").trim();
}
// Taksit: aylık vade farkı (banka fark etmez) × taksit sayısı; aylık tutar yukarı yuvarlanır
const taksitAyar = (d) => ({ ...VARSAYILAN_AYAR.taksit, ...(d?.ayar?.taksit || {}) });
function taksitHesapla(fiyat, { oran = 3.89, secenekler = [3, 6, 12] } = {}) {
  return secenekler.map((n) => { const aylik = Math.ceil((Number(fiyat) * (1 + (Number(oran) / 100) * n)) / n); return { n, aylik, toplam: aylik * n }; });
}
const yuzde = (x) => "%" + String(Math.round(x * 100) / 100).replace(".", ",");
function vadeOzeti(d) {
  const ta = taksitAyar(d);
  return `Vade farkı aylık ${yuzde(ta.oran)}, banka fark etmiyor:\n${ta.secenekler.map((n) => `• ${n} taksit: ${yuzde(ta.oran * n)}`).join("\n")}`;
}
const taksitSatirlari = (d, fiyat, sadece = null) => taksitHesapla(fiyat, taksitAyar(d)).filter((x) => !sadece || x.n === sadece)
  .map((x) => `• ${x.n} taksit: aylık *${tl(x.aylik)}* (toplam ${tl(x.toplam)})`).join("\n");
const odemeMetni = (d) => {
  const m = d.ayar?.taksitMetni || VARSAYILAN_AYAR.taksitMetni;
  const ta = taksitAyar(d);
  return /vade/i.test(m) || !(ta.oran > 0) ? m : `${m} Vade farkı aylık ${yuzde(ta.oran)}, banka fark etmiyor.`;
};

const RENK_KOKLERI = "siyah|beyaz|mavi|kirmizi|mor|pembe|yesil|sari|gri|gumus|altin|turuncu|lacivert|bordo|krem|grafit|lila";
const RENK_EKI = new RegExp(` (${RENK_KOKLERI})(i|si|yi|ini|sini|li|lisi|lar|leri|dan|den|in|nin|e|ye|da|de)(?= )`, "g");
// "yd" esnaf dilinde yurtdışı cihaz demek: yd, ydli, yd'li, y.d., ydden → "yurt disi"
const botMetni = (metin) => (" " + sade(metin).replace(/['’`]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ") + " ").replace(RENK_EKI, " $1")
  .replace(/ sifir(i|lari|lar|dan|in) /g, " sifir ").replace(/ ikinci el(i|ler|leri|den) /g, " ikinci el ")
  .replace(/ y ?d(li|lu|den|dan|ler|leri|lik|si|mi)?(?= )/g, (m, ek) => ` yurt disi${ek === "mi" ? " mi" : ""}`);

const seriNo = (model) => { const m = String(model).match(/iPhone (\d+)/); return m ? Number(m[1]) : /Air|Duo/.test(model) ? 17.5 : /SE/.test(model) ? 9 : 0; };
const modelSira = (model) => { const i = IPHONE_MODELLERI.findIndex((m) => m.model === model); return i < 0 ? 999 : IPHONE_MODELLERI.length - i; };
const telefonMu = (c) => !!modelBilgi(c.model) || (!!c.marka && c.marka !== "Apple");
// Satıştan kalkmış eski modeller: yalnızca tanımak için (stokta tutulmaz)
const ESKI_MODEL = [[/ xs ?max /, "iPhone XS Max"], [/ xs /, "iPhone XS"], [/ xr /, "iPhone XR"], [/ (iphone|ip|ayfon) x |^ ?((mrb|merhaba|selam|slm|sa|iyi gunler|kolay gelsin|gunaydin|elinizde|sizde|stokta|abi|hocam) )*x (var|kac|ne|fiyat|stok|lazim|mevcut|icin|2|ikinci|sifir|siyah|beyaz|gumus|64|128|256|512)/, "iPhone X"],
  [/ (iphone|ip|ayfon)? ?8 ?plus /, "iPhone 8 Plus"], [/ (iphone|ip|ayfon) 8 /, "iPhone 8"], [/ (iphone|ip|ayfon)? ?7 ?plus /, "iPhone 7 Plus"], [/ (iphone|ip|ayfon) 7 /, "iPhone 7"], [/ (iphone|ip|ayfon) 6 ?s? /, "iPhone 6s"]];
// Metindeki bütün iPhone modelleri ("13 mü 14 mü", "15 pro ile 16 pro")
function modelleriBul(metin) {
  let t = (" " + sade(metin).replace(/['’`]/g, "").replace(/iphone|ipone|ayfon|aypon/g, " ").replace(/(\d)([a-z])/g, "$1 $2").replace(/([a-z])(\d)/g, "$1 $2").replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ") + " ")
    .replace(/ maks(imum)? /g, " max ").replace(/ (\d{1,2}) (taksit|ay|aylik|gun|yil|yas|yasinda|saat|dk|bin) /g, " $2 ");
  const bulunan = [];
  for (const m of [...IPHONE_MODELLERI].sort((a, b) => b.model.length - a.model.length)) {
    const a = sade(m.model).replace("iphone ", "").replace(/[()\.]/g, "").replace(/(\d)([a-z])/g, "$1 $2").replace(/\s+/g, " ").trim();
    for (const k of new Set([a, a.replace(" pro max", " promax")])) if (t.includes(" " + k + " ")) { bulunan.push(m.model); t = t.split(" " + k + " ").join(" # "); }
  }
  return bulunan;
}
// Bütçe: "30 bine", "20 bin altı", "25-30 bin arası", "100 bin üstü", "bütçem 35.000"
function butceCoz(metin) {
  const x = sade(metin).replace(/(\d)\.(\d{3})/g, "$1$2").replace(/['’]/g, "");
  const ara = x.match(/(\d+(?:,\d+)?)\s*(?:bin|k)?\s*(?:-|–|ile|ila)\s*(\d+(?:,\d+)?)\s*(bin|k)\b/);
  if (ara) return { min: Number(ara[1].replace(",", ".")) * 1000, max: Number(ara[2].replace(",", ".")) * 1000, tur: "ara" };
  const m = x.match(/(\d+(?:,\d+)?)\s*(?:bin|k)(?:e|a|de|da|lik|luk)?\b|\b(\d{4,6})\s*(tl|lira|₺)?(?!\s*(gb|tb|mah))\b/);
  if (!m) return null;
  const v = m[1] ? Number(m[1].replace(",", ".")) * 1000 : Number(m[2]);
  if (!(v >= 3000 && v <= 1e6)) return null;
  const sonra = x.slice(x.indexOf(m[0]) + m[0].length, x.indexOf(m[0]) + m[0].length + 25);
  if (/^\s*(alti|altinda|altina|kadar|asmasin|gecmesin|en fazla)/.test(sonra) || /en fazla|maksimum|max /.test(x)) return { min: 0, max: v, tur: "alt" };
  if (/^\s*(ustu|uzeri|ustunde|uzerinde|ve ustu|ve uzeri)/.test(sonra)) return { min: v, max: Infinity, tur: "ust" };
  return { min: v * 0.6, max: v * 1.05, tur: "civar" };
}
// Çalışma saati metninden şu an açık mı ("Pazartesi–Cumartesi 10:00–20:30, Pazar 12:00–20:30"); anlaşılmazsa null
const GUNLER = ["pazar", "pazartesi", "sali", "carsamba", "persembe", "cuma", "cumartesi"];
function acikMi(saatMetni, simdi) {
  const yerel = new Date(zamanMs(simdi) + 3 * 3600e3); // Türkiye saati (UTC+3)
  const gun = yerel.getUTCDay(), dk = yerel.getUTCHours() * 60 + yerel.getUTCMinutes();
  const araliklar = [];
  for (const p of sade(saatMetni).split(/[,;\n]/)) {
    const m = p.match(/([a-z]+)\s*(?:[-–]\s*([a-z]+))?\s*(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
    if (!m) continue;
    const a = GUNLER.indexOf(m[1]), b = m[2] ? GUNLER.indexOf(m[2]) : a;
    if (a < 0 || b < 0) continue;
    for (let g = a; ; g = (g + 1) % 7) { araliklar.push({ g, ac: +m[3] * 60 + +m[4], kapa: +m[5] * 60 + +m[6], acYaz: `${m[3].padStart(2, "0")}:${m[4]}`, kapaYaz: `${m[5].padStart(2, "0")}:${m[6]}` }); if (g === b) break; }
  }
  if (!araliklar.length) return null;
  const bugun = araliklar.find((x) => x.g === gun);
  if (bugun && dk >= bugun.ac && dk < bugun.kapa) return { acik: true, kapanis: bugun.kapaYaz };
  if (bugun && dk < bugun.ac) return { acik: false, acilis: `bugün ${bugun.acYaz}` };
  for (let i = 1; i <= 7; i++) { const y = araliklar.find((x) => x.g === (gun + i) % 7); if (y) return { acik: false, acilis: `${i === 1 ? "yarın" : GUNLER[(gun + i) % 7].replace(/^./, (c) => c.toLocaleUpperCase("tr"))} ${y.acYaz}` }; }
  return null;
}
function selamMi(t) {
  let x = t;
  for (const f of ["selamun aleykum", "selamin aleykum", "selamunaleykum", "sa as", "s a", "iyi gunler", "iyi aksamlar", "hayirli aksamlar", "hayirli gunler", "hayirli isler", "kolay gelsin", "iyi calismalar",
    "bilgi alabilir miyim", "bilgi almak istiyorum", "bilgi alabilirmiyim", "bilgi alacaktim", "bir sey soracaktim", "bi sey soracaktim", "bir sey sorabilir miyim", "bi sorum olcak", "bir sorum olacak", "bi sorum olacak", "bir sorum var", "sorum var",
    "yardimci olur musunuz", "yardimci olabilir misiniz", "musait misiniz", "bakar misiniz", "bakabilir misiniz", "orada misiniz", "kimse var mi", "nasilsiniz", "nasilsin", "iyi misiniz"]) x = x.split(" " + f + " ").join(" ");
  const kelime = new Set(["sa", "selam", "selamlar", "slm", "merhaba", "merhabalar", "meraba", "mrb", "mrblar", "mrhb", "gunaydin", "hey", "alo", "nbr", "naber", "abi", "abla", "hocam", "kardesim", "kardes", "efendim", "usta", "bey", "hanim", "ya", "bilgi", "lutfen", "rica", "ederim", "iyi", "gunler", "hi", "hello"]);
  return x.trim().split(/\s+/).filter((w) => w && !kelime.has(w)).length === 0;
}
const KAPANIS = {
  gelecek: / (gelecegim|gelicem|gelirim|geliyorum|ugrarim|ugrayacagim|ugruyorum|ugrayacam|gelcem|gelecez|gelecegiz) /,
  dusunecek: / (dusunecegim|dusunup|dusunucem|haber veririm|haber verecegim|donus yapacagim|donecegim|bakacagim|karar verince) /,
  veda: /^ ?(gorusuruz|gorusmek uzere|iyi calismalar|iyi gunler|iyi aksamlar|hayirli isler|kolay gelsin|hoscakal|hosca kalin|bye)( |$)/,
  dua: / allah razi olsun | allah razi /,
  tesekkur: / (tesekkurler|tesekkur|tsk|tskler|tskrler|sagol|sagolun|sag ol|sag olun|eyvallah|mersi|cok sagol) /,
  onay: /^ ?(tamam|tamamdir|tmm|tm|ok|okey|okay|peki|anladim|anlasildi|olur|super|harika|guzel|tamam o zaman|oldu|evet)( |$)/,
};
const kapanisKelimesi = /^ ?(cok |tamam |peki |o zaman |abi |abla |hocam |kardesim |efendim |usta |size |de |da |ben |yarin |aksam |bugun |sonra |ederim |ederiz |olur |ozaman |simdi |hemen |inşallah |insallah |hadi |tesekkurler |sagolun |gorusuruz |iyi |calismalar |gunler |aksamlar |bey |hanim )*/;
const KAPANIS_DOLGU = new Set(["cok", "tamam", "peki", "o", "zaman", "ozaman", "abi", "abla", "hocam", "kardesim", "efendim", "usta", "size", "de", "da", "ben", "yarin", "aksam", "bugun", "sonra", "ederim", "ederiz", "olur", "simdi", "hemen", "insallah", "hadi", "bey", "hanim", "iyi", "calismalar", "gunler", "aksamlar", "hayirli", "isler", "kolay", "gelsin", "gorusuruz", "gorusmek", "uzere",
  "tesekkurler", "tesekkur", "tsk", "tskler", "sagol", "sagolun", "sag", "ol", "olun", "eyvallah", "mersi", "allah", "razi", "olsun", "tamamdir", "tmm", "tm", "ok", "okey", "okay", "anladim", "anlasildi", "super", "harika", "guzel", "oldu", "evet", "hoscakal", "hosca", "kalin", "bye",
  "gelecegim", "gelicem", "gelirim", "geliyorum", "ugrarim", "ugrayacagim", "ugruyorum", "ugrayacam", "gelcem", "gelecez", "gelecegiz", "dusunecegim", "dusunup", "dusunucem", "haber", "veririm", "verecegim", "donus", "yapacagim", "donecegim", "bakacagim", "karar", "verince", "icin", "yardiminiz", "ilginiz", "bilgi", "bilgiler"]);
function kapanisTuru(t) {
  if (!t.trim() || t.trim().split(" ").some((w) => !KAPANIS_DOLGU.has(w))) return null;
  for (const [tur, re] of Object.entries(KAPANIS)) if (re.test(t)) return tur;
  return null;
}

const RE = {
  pazarlik: /son fiyat|en son (kac|ne|fiyat|olur|kaca)|son kac|son ne olur|indirim|pazarlik|dusermisiniz|duser mi|dusurur|dusurseniz|dusersiniz|biraz dus|iner mi|indirir|kirarsiniz|kirar misiniz|olur mu .*bin|\d+ ?bine? (olur|verir|biraks|birakir)|ne kadar olur en|yuvarla|(?<!en )pahali|baska yerde|baska yer |fiyatta yardimci|yardimci olun|kampanya|toplu alim|(2|iki) tane alirsam/,
  sikayet: /iade|sikayet|bozuldu|bozuk cikti|arizali|ariza|calismiyor|sorun var|sorun cikti|problem|dolandir|rezalet|kandir|magdur|tuketici|avukat|sahte cikti|isiniyor|asiri isin|sarj olmuyor|sarj tutmuyor|cabuk bitiyor|kendi kendine kapan|donuyor|kasiyor|cizik cikti|varmis|parami geri|parayi geri|geri istiyorum|garantiden yararlan/,
  servis: /tamir|ekran degis|ekranim kirik|ekrani kirik|batarya degis|pil degisim|pil degistir|kirildi|kirik|servis|yazilim|cam degis|kasa degis|soket|face ?id tamir|kamera tamir|hoparlor|anakart|suya dus|su kacti|su aldi/,
  takasSat: /takas|satmak|satacag|satiyorum|satsam|satarim|kaca alir|alir misiniz|alirmisiniz|aliyor musunuz|aliyormusunuz|alim yap|alimi yap|alim var|alim oluyor|bozdur|elimdeki|elimde (bir |bi )?(iphone|ip |telefon|samsung|cihaz|\d{1,2} )|benim telefon|telefonumu|cihazimi|verip|versem|verirsem|vereyim/,
  takasSoru: /takas (da |de )?(yapiyor|var|oluyor|olur|yapar|kabul)|takasli/,
  kargo: /kargo|gonderir|gonderim|baska il|il disi|sehir disi|adrese|teslimat|kurye|eve getir|eve teslim|kapida odeme|ankara|izmir|bursa|antalya|kocaeli|gebze|ayni gun teslim/,
  konum: /nerede|neresi|nerdesiniz|neredesiniz|nerdesin|adres|konum|nasil gel|yol tarif|hangi cadde|lokasyon|subeniz|subeleriniz|subeniz var|magazaniz|dukkaniniz|yakin mi|marmaray|metro|otopark|park yeri|iki sube|kac sube/,
  saat: /saat kac|kaca kadar|kacta|acik mi|acikmi|acik misiniz|acikmisiniz|kapali mi|kapanis|pazar gunu|pazar acik|cumartesi|calisma saat|aciliyor|kapaniyor|kapatiyor|bugun acik|su an acik|bayram|ogle arasi|tatil/,
  garanti: /garanti|sorun cikarsa|sorun olursa|bozulursa|ariza olursa|sorun cikar mi/,
  fatura: /fatura/,
  orijinal: /orijinal mi|orjinal mi|orijinalmi|orjinalmi|cakma|replika|sahte mi|kayitli|e ?devlet|edevlet|turkiye cihaz|tr cihaz|yurt ?disi mi|yurtdisimi|klon/,
  kutu: /kutu ici|kutu icer|kutusu var|kutusuyla|kutulu mu|sarj aleti cikiyor|adaptor cikiyor|kablo cikiyor|yaninda ne/,
  icloud: /icloud|sim kilid|hesap acik|kilitli mi|kilit var/,
  odeme: /taksit|kredi kart|kart gecer|kartla|kartim|havale|eft|nakit|odeme|oderim|pesin|tek cekim|senet|elden taksit|kredi ile|alisveris kredi|banka|bonus|world|axess|maximum|cardfinans|paraf|bankkart|vade|aylik (ne kadar|kac)|ayda (ne kadar|kac)|karta bol|iki karta|2 karta/,
  aksesuar: /airpods|airpod|kulaklik|kilif|ekran koruyucu|temperli|koruyucu cam|cam koruyucu|sarj aleti|sarj cihaz|adaptor|kablo|type c|magsafe|powerbank|power bank|arac sarj|apple watch|akilli saat|ipad|tablet|macbook|airtag|apple pencil/,
  android: /samsung|galaxy|xiaomi|redmi|poco|huawei|oppo|honor|realme|android|pixel|vivo|oneplus|tecno|infinix| s2[0-9] | a[0-9]{2} | note ?1[0-9] /,
  kimlik: /bot mu|bot musun|botmusun|robot|yapay zeka|gercek (kisi|insan)|insan misin|kimsin|kimsiniz|kiminle konusuyorum|sen kim/,
  insan: /insanla|yetkili|beni ara|beni arar|biri (bana )?don|bana donus|donus yap|geri don|furkan|omer bey|sahibi|mudur|personelle|calisanla|telefonla ulasamad|ulasamiyorum|ulasamadim|telefonu acmiyor|acmiyorsunuz|cevap vermiyor/,
  numara: /numara(niz|nizi|nizi verir)|telefon numaraniz|sizi arayabilir|arayabilir miyim|iletisim bilgi/,
  ayirt: /ayirt|ayirabilir|ayirir mi|rezerv|kapora|on odeme|bekletebilir|bekletir|tutabilir misiniz|tutar misiniz|durur mu|kalir mi|satmayin|satilmasin/,
  fotoIste: /fotograf|foto |fotosu|resim|video|goruntulu|gorsel/,
  gorme: /canli (gor|goster|bak)|gorebilir miyim|bakabilir miyim|incele|denemek|deneyebilir/,
  yurtdisi: /yurt ?disi|yurtdisindan|pasaport|imei kayd|kayit yap|kayit ucret|acma islemi|imei islemi|kayitsiz/,
  yenilenmis: /yenilenmis|refurb|outlet|teshir|acik kutu/,
  ses: /sesli mesaj|ses kaydi|sesli/,
  liste: /stok listesi|liste|katalog|hangi modeller|hangi model var|neler var|ne var|ne mevcut|modelleriniz|elinizde ne|elinizdekiler|tum model|butun model|hepsini/,
  oneriGenel: /oner|tavsiye|ne alayim|ne almali|hangisini alayim|hangisini almali|hangisi mantikli|mantikli|fiyat performans|hediye|kararsiz|yardimci olur musunuz ne/,
  ucuz: /en ucuz|ucuzu|ucuz |uygun fiyat|ekonomik|ogrenci|annem|babam|basit|butce dostu/,
  yeni: /en yeni|en son model|en son cikan|yeni model|yeni gelen|en iyi iphone|en iyi telefon|en guclu|ust model|en ust/,
  kamera: /kamera|fotograf cek|oyun|(?<!fiyat )performans|hizli/,
  pilIyi: /pil(i)? (en )?iyi|pil omru|sarji uzun|sarj gitmeyen|pil sagligi en|pili en/,
  kucuk: /kucuk|mini|kompakt|elde kolay|tek elle/,
  buyuk: /buyuk ekran|genis ekran|buyuk telefon|ekrani buyuk/,
  ingilizce: /\b(hello|hi there|price|how much|do you have|english|available|thanks|thank you|please)\b/,
};

// WhatsApp cevap motoru · subeId: mesajın geldiği numaranın şubesi
// tur: "cevap" (bot cevapladı) · "ekibe" (stoğu bilmiyor, ekibe sorulmalı) · "devret" (insana bırak)
// ilk: müşterinin bugünkü ilk mesajı mı (selamla başlanır) · baglam: önceki mesajda sorulan cihaz ({ model, hafiza })
function musteriCevabi(d, metin, { subeId, fiyat = true, simdi = new Date(), ilk = true, baglam = null } = {}) {
  const t = botMetni(metin);
  const subeler = Object.values(d.subeler).filter((s) => s.aktif);
  // Ortak hat: mesaj tek bir şubenin numarasına gelmedi (ör. Pendik ve Tuzla'nın ortak WhatsApp'ı) → iki mağaza birlikte gösterilir
  const ortak = !d.subeler[subeId] && subeler.length > 1;
  const bu = d.subeler[subeId] || subeler[0];
  const diger = ortak ? [] : subeler.filter((s) => s.id !== bu?.id);
  const burasi = ortak ? "mağazalarımızda" : `${bu?.ad} mağazamızda`, burasininki = ortak ? "mağazalarımızdaki" : `${bu?.ad} mağazamızdaki`;
  const saatler = ortak ? subeler.filter((s) => s.saat).map((s) => `${s.ad}: ${s.saat}`).join(" · ") : bu?.saat ? `${bu.ad} mağazamız: ${bu.saat}` : "";
  const bot = botAyar(d);
  const ta = taksitAyar(d);
  const bilinmiyor = stokBilinmiyorMu(d); // stok başka programda: bot her cihazı bilmez, bilmediğini ekibe sorar
  const saIle = /^ ?(sa|s a|sa as|selamun aleykum|selamin aleykum|selamunaleykum)( |$)/.test(t);
  const selamla = (govde) => (ilk ? `${saIle ? "Aleyküm selam" : "Merhabalar"} efendim 🌷 ${govde}` : govde);
  const cevap = (govde, cihazlar = [], ek = {}) => ({ tur: "cevap", anlasildi: true, neden: "", metin: tekEfendim(selamla(govde)), cihazlar, ...ek });
  const devret = (neden, bilgi = "") => ({ tur: "devret", anlasildi: false, neden, metin: "", cihazlar: [], bilgi: bilgi ? tekEfendim(selamla(bilgi)) : "" });
  const telefonlar = subeler.filter((s) => s.telefon).map((s) => `📞 ${s.ad}: ${telefonGoster(s.telefon)}`).join("\n");
  const kunyeli = (govde, ...s) => `${govde}\n\n${s.filter(Boolean).map(subeKunyesi).join("\n\n")}\n\n${KUNYE_KAPANIS}`;

  // --- stok yardımcıları
  const stokta = botStogu(d, simdi);
  const telefonlarStok = stokta.filter(telefonMu);
  const buSubede = (c) => ortak || c.subeId === bu?.id || (c.vitrin && !c.subeId);
  const fiyatSirala = (a) => [...a].sort((x, y) => (x.etiket || 0) - (y.etiket || 0));
  // En uygun fiyatlı n satır; aynı cihazın birden fazla adedi tek satır olur ve adet müşteriye yazılmaz.
  // Ortak hatta şube şube başlıkla ("📍 *Pendik mağazamızda:*")
  const satirlar = (dizi, n = 4) => {
    const say = new Set();
    for (const c of fiyatSirala(dizi)) say.add((ortak ? (c.subeId || "") : "") + "\u0000" + cihazSatiri(c));
    const sec = [...say].slice(0, n).map((k) => { const [sid, metin] = k.split("\u0000"); return { sid, metin }; });
    if (!ortak) return sec.map((x) => x.metin).join("\n");
    return [...subeler.map((s2) => s2.id), ""].filter((sid) => sec.some((x) => x.sid === sid))
      .map((sid) => `${sid ? `📍 *${d.subeler[sid]?.ad} mağazamızda:*\n` : ""}${sec.filter((x) => x.sid === sid).map((x) => x.metin).join("\n")}`).join("\n");
  };
  // Ortak hatta tek cihaz satırına şube etiketi; sıralı listede şube başlıkları (sıra korunur)
  const satirSube = (c) => (ortak && c.subeId && d.subeler[c.subeId] ? `${cihazSatiri(c)} · 📍 ${d.subeler[c.subeId].ad}` : cihazSatiri(c));
  const gruplu = (liste) => (!ortak ? [...new Set(liste.map(cihazSatiri))].join("\n")
    : [...subeler.map((s2) => s2.id), ""].filter((sid) => liste.some((c) => (c.subeId || "") === sid))
      .map((sid) => `${sid ? `📍 *${d.subeler[sid]?.ad} mağazamızda:*\n` : ""}${[...new Set(liste.filter((c) => (c.subeId || "") === sid).map(cihazSatiri))].join("\n")}`).join("\n"));
  const fazlasi = (dizi, n = 4) => (new Set(dizi.map(cihazSatiri)).size > n ? "\n_(Başka seçenekler de var; hafıza ya da renk yazarsanız daraltayım.)_" : "");
  // Bu şubede varsa onu, yoksa diğer şubeyi (künyesiyle) gösterir
  const subeyeGore = (dizi, baslikBu, n = 4, kuyruk = "") => {
    const burada = dizi.filter(buSubede);
    if (burada.length) return { metin: `${baslikBu.replace(/^mağaza/, "Mağaza")}\n${satirlar(burada, n)}${fazlasi(burada, n)}${kuyruk ? "\n\n" + kuyruk : ""}`, cihazlar: burada };
    for (const s of diger) {
      const orada = dizi.filter((c) => c.subeId === s.id);
      if (orada.length) return { metin: `${bu?.ad} mağazamızda şu an yok efendim, ama ✨ *${s.ad} mağazamızda* var:\n${satirlar(orada, n)}${fazlasi(orada, n)}${kuyruk ? "\n\n" + kuyruk : ""}\n\n${subeKunyesi(s)}`, cihazlar: orada, sube: s };
    }
    return null;
  };
  const modelOzeti = (dizi) => {
    const g = new Map();
    for (const c of dizi) { const x = g.get(c.model) || { model: c.model, marka: c.marka, min: Infinity, n: 0, sb: new Map() }; if (c.etiket) x.min = Math.min(x.min, c.etiket); x.n += c.adet || 1; if (c.subeId) x.sb.set(c.subeId, (x.sb.get(c.subeId) || 0) + (c.adet || 1)); g.set(c.model, x); }
    // Adet yazılmaz; ortak hatta az model varsa (ör. "ip 18") hangi mağazalarda olduğu yazılır
    const subeli = ortak && g.size <= 6;
    const nerede = (x) => (subeli && x.sb.size ? ` · 📍 ${subeler.filter((s2) => x.sb.has(s2.id)).map((s2) => s2.ad).join(", ")}` : "");
    return [...g.values()].sort((a, b) => modelSira(a.model) - modelSira(b.model) || a.min - b.min)
      .map((x) => `• ${x.marka && x.marka !== "Apple" && !sade(x.model).startsWith(sade(x.marka)) ? x.marka + " " : ""}${x.model} — ${x.min < Infinity ? tl(x.min) + "'den" : "fiyat için yazın"}${nerede(x)}`).join("\n");
  };
  const ekibe = (soru, ek = "", cihazlar = []) => ({ tur: "ekibe", anlasildi: true, neden: "Stokta mı bilinmiyor", metin: "", soru,
    bekletme: tekEfendim([ilk ? bot.bekletmeMetni : "Hemen kontrol edip size dönüyorum efendim 🙏", ek, ...parcalar].filter(Boolean).join("\n\n")), cihazlar });
  const taksitNotu = `💳 Kredi kartına ${ta.secenekler.join(", ").replace(/, (\d+)$/, " ve $1")} taksit yapılabiliyor.`;

  // --- öncelikli konular: bunlarda stok listelenmez
  if (RE.ingilizce.test(t) && !/ (var|mi|mı|ne|kac|fiyat|merhaba|selam) /.test(t)) {
    const s0 = soruCoz(metin);
    const v = s0.model ? telefonlarStok.filter((c) => sade(c.model) === sade(s0.model)) : [];
    if (v.length) return { tur: "cevap", anlasildi: true, neden: "", metin: `Hello 🌷 Yes, we have ${s0.model}:\n${satirlar(v)}\nPrices are in Turkish lira. Feel free to ask anything 🙂`, cihazlar: v };
    return { tur: "cevap", anlasildi: true, neden: "", metin: `Hello 🌷 Welcome to ${d.ayar?.magaza?.ad || "our store"} (${subeler.map((s) => s.ad).join(" & ")}, Istanbul). Which iPhone model and storage are you looking for? 🙂`, cihazlar: [] };
  }
  const sikayetSorusu = / (sorun|problem|ariza)(si|su)? (var mi|varmi|yok mu|olur mu|cikar mi|cikarsa|olursa) /.test(t);
  const bizdenAldi = /aldigim|aldim|aldik|aldiginiz|sizden|satin al|aldiktan|sattiginiz/.test(t);
  if ((RE.sikayet.test(t) && !sikayetSorusu && (bizdenAldi || !RE.servis.test(t))) || / (iade|sikayet|parami geri|parayi geri|geri istiyorum|dolandir\w*|kandir\w*|rezalet|tuketici|avukat) /.test(t)) return devret("Şikâyet, iade veya arıza");
  if (RE.pazarlik.test(t)) return { ...cevap(BOT_METIN.pazarlik), pazarlik: true };
  if (RE.kimlik.test(t)) return cevap(`Ben ${d.ayar?.magaza?.ad ? ilgiEki(d.ayar.magaza.ad) : "mağazamızın"} dijital asistanıyım efendim 😊 Stok, fiyat ve adres konularında 7/24 yardımcı oluyorum, gerisinde ekip arkadaşlarımız devreye giriyor 🙏 Hangi modele bakıyorsunuz?`);
  if (RE.numara.test(t)) return cevap(`Tabii efendim 🙂 Bize şu numaralardan ulaşabilirsiniz:\n${telefonlar}\nBuradan yazmaya da devam edebilirsiniz 🌷`);
  if (RE.insan.test(t)) return devret("Ekipten dönüş istiyor", `Tabii efendim 🙏 Mesajınızı ekip arkadaşlarımıza ilettim, en kısa sürede size dönüş yapacaklar 🌷${telefonlar ? `\nDilerseniz bizi doğrudan da arayabilirsiniz:\n${telefonlar}` : ""}`);
  if (RE.ses.test(t)) return cevap("Sesli mesajları ekip arkadaşlarımız dinleyip dönüş yapıyor efendim 🙏 Yazarak sorarsanız hemen yardımcı olabilirim 🙂");
  if (RE.yurtdisi.test(t) && !RE.kargo.test(t)) return cevap("Yurtdışı cihaz alım satımı ve IMEI kayıt işlemi yapmıyoruz efendim 🙏 Mağazamızdaki tüm cihazlar Türkiye kayıtlıdır ✅");
  // Takas / cihazını satmak: fiyat verilmez, stok listelenmez
  const kendiCihazi = /elimde|elimdeki|benim|verip|versem|verirsem|vereyim|verirsiniz|verir misiniz|takasta|telefonumu|cihazimi|satmak|satiyorum|satsam|satacag|satarim|kaca alir|alir misiniz|alirmisiniz|aliyor musunuz|aliyormusunuz|alim yap|alimi yap|alim var|alim oluyor|bozdur/.test(t);
  const satinAlma = / (var mi|varmi|ne kadar|fiyat|fiyati|kac para|kaca|bakiyorum|almak istiyorum|lazim) /.test(t);
  const takasSat = RE.takasSat.test(t) && !(RE.odeme.test(t) && !/takas|sat/.test(t)) && (kendiCihazi || !satinAlma);
  if (takasSat) {
    if (/ airpods? | kulaklik /.test(t)) return cevap("Maalesef AirPods alımı yapmıyoruz efendim 🙏 Cihaz alımını yalnızca telefonlarda yapıyoruz.");
    if (/ (ipad|tablet|apple watch|watch|saat|macbook|bilgisayar) /.test(t)) return cevap(`Cihaz alımı modele göre değişiyor efendim 🙏 Yalnızca Türkiye cihazlarını alıyoruz, yurtdışı cihaz alımımız yok. En doğru bilgiyi ekip arkadaşlarımız verir, lütfen bizi arayın 😊${ortak ? (telefonlar ? `\n${telefonlar}` : "") : bu?.telefon ? `\n📞 ${telefonGoster(bu.telefon)}` : ""}`);
    if (/yurt ?disi/.test(t)) return cevap("Yurtdışı cihaz alım satımı yapmıyoruz efendim 🙏 Yalnızca Türkiye kayıtlı telefonlarla çalışıyoruz.");
    return cevap(kunyeli(`Takas ve cihaz alımında değerlendirmeyi cihazı görerek yapıyoruz efendim 🤝 Yalnızca Türkiye cihazlarını alıyoruz, yurtdışı cihaz alımımız yok 🙏 ${ortak ? subeler.map((s2) => s2.ad).join(" ya da ") : bu?.ad || ""} mağazamıza uğrarsanız ekip arkadaşlarımız hemen fiyat verir 🙂`, ...(ortak ? subeler : [bu])));
  }
  if (RE.servis.test(t) && !/ degisen /.test(t)) {
    const ss = servisSubesi(d);
    // Teknik servis: fiyat verilmez, servis veren şubenin künyesi gider
    if (ss) return cevap(kunyeli(BOT_METIN.servis.replace("{sube}", ss.ad), ss));
    return devret("Servis / tamir sorusu");
  }
  if (RE.ayirt.test(t)) return cevap("Ayırtma ve kapora işlemimiz yok efendim 🙏 Cihazlar satışta olduğu için, gelmeden önce yazarsanız durduğunu hemen kontrol ederiz 🙂");
  if (RE.fotoIste.test(t) && !RE.kamera.test(t.replace(/fotograf (atar|gonder|at )/, ""))) return devret("Fotoğraf/video isteği", "Tabii efendim 🙏 İsteğinizi ekip arkadaşlarımıza ilettim, en kısa sürede size dönüş yapacaklar 🌷");
  if (RE.gorme.test(t) && !soruCoz(metin).model) return cevap(`Tabii efendim 🌷 Cihazları mağazamızda yakından görüp inceleyebilirsiniz 🙂${(ortak ? subeler : [bu]).filter((s2) => s2?.saat).map((s2) => `\n🕙 ${s2.ad}: ${s2.saat}`).join("")}`);

  // --- bilgi parçaları (stok cevabıyla birlikte de gidebilir)
  const parcalar = [];
  let bilgi = false;
  if (RE.takasSoru.test(t)) { parcalar.push("🤝 Takas da yapıyoruz; cihazınızı mağazada görerek değerlendiriyoruz."); bilgi = true; }
  if (RE.kargo.test(t)) {
    parcalar.push(`Kargo ve il dışına gönderimimiz yok efendim 🙏 Yalnızca İstanbul içinde elden teslim yapıyoruz.${/teslim|kurye|eve |ayni gun/.test(t) && (ortak ? telefonlar : bu?.telefon) ? ` Teslimat detayları için bizi arayabilirsiniz:\n${ortak ? telefonlar : `📞 ${telefonGoster(bu.telefon)}`}` : ""}`);
    bilgi = true;
  }
  const konumIste = RE.konum.test(t) || subeler.some((s2) => new RegExp(` ${sade(s2.ad).replace(/[^a-z0-9]/g, "")}(de|da|te|ta)? (misiniz|misin|mi |subesi|subeniz|magaza)`).test(t));
  if (RE.saat.test(t) && !konumIste) {
    const simdiSor = / (su an|bugun|simdi)/.test(t);
    const durum = simdiSor && !ortak && bu?.saat ? acikMi(bu.saat, simdi) : null;
    const ortakDurum = simdiSor && ortak ? subeler.filter((s2) => s2.saat).map((s2) => ({ s2, x: acikMi(s2.saat, simdi) })).filter((y) => y.x) : [];
    const ust = durum ? (durum.acik ? `Şu an açığız efendim 🌷 ${bu.ad} mağazamız bugün ${durum.kapanis}'a kadar açık.` : `Şu an kapalıyız efendim 🙏 ${bu.ad} mağazamız ${durum.acilis}'da açılıyor.`)
      : ortakDurum.length ? `${ortakDurum.some((y) => y.x.acik) ? "Şu an açığız efendim 🌷" : "Şu an kapalıyız efendim 🙏"} ${ortakDurum.map((y) => (y.x.acik ? `${y.s2.ad} mağazamız bugün ${y.x.kapanis}'a kadar açık` : `${y.s2.ad} mağazamız ${y.x.acilis}'da açılıyor`)).join(", ")}.`
      : "Çalışma saatlerimiz efendim 🕙";
    parcalar.push(`${ust}\n${subeler.map((s) => `🕙 *${s.ad}:* ${s.saat || "—"}`).join("\n")}${/bayram|tatil/.test(t) ? "\nBayram ve resmî tatillerde saatler değişebilir; gelmeden önce aramanızı rica ederiz 🙏" : ""}`);
    bilgi = true;
  }
  if (konumIste) bilgi = true;
  if (RE.garanti.test(t)) { parcalar.push("İkinci el cihazlarımızda 1 ay dükkân garantimiz var efendim ✅ Bu sürede bir sorun olursa mağazamıza getirmeniz yeterli, ekip arkadaşlarımız ilgilenir. Sıfır cihazlar 2 yıl Apple Türkiye garantilidir."); bilgi = true; }
  if (RE.fatura.test(t)) { parcalar.push(/kurumsal|sirket|firma/.test(t) ? "Evet efendim, şirketler için kurumsal fatura kesiyoruz 🧾 Fatura bilgilerinizi ekip arkadaşlarımıza iletmeniz yeterli." : "Sıfır cihazlarımız faturalıdır efendim 🧾 İkinci el cihazlarda fatura olmuyor; şirketler için kurumsal fatura kesebiliyoruz."); bilgi = true; }
  if (RE.orijinal.test(t)) { parcalar.push("Tüm cihazlarımız orijinal ve Türkiye kayıtlıdır efendim ✅ Yurtdışı cihaz alıp satmıyoruz; IMEI kaydını mağazada e-Devlet'ten birlikte kontrol edebilirsiniz."); bilgi = true; }
  if (RE.icloud.test(t)) { parcalar.push("Sattığımız cihazların iCloud hesabı kapalıdır ve operatör kilidi yoktur efendim ✅ Teslimde cihazı birlikte açıp kontrol edebilirsiniz."); bilgi = true; }
  if (RE.kutu.test(t)) {
    const adaptor = stokta.find((c) => !telefonMu(c) && /adaptor/.test(sade(c.model))) || Object.values(d.urunler || {}).find((u) => u.aktif !== false && /adaptor/.test(sade(u.ad)));
    parcalar.push(`Sıfır cihazlar kutusunda kablosuyla gelir efendim 🔌 Apple artık kutuya adaptör koymuyor. İkinci el cihazlarda kutulu olanları listede “kutulu” diye belirtiyoruz.${adaptor ? ` Adaptör isterseniz ${adaptor.model || adaptor.ad} ${tl(adaptor.etiket || adaptor.satis)}.` : ""}`);
    bilgi = true;
  }
  if (RE.yenilenmis.test(t)) {
    const yen = telefonlarStok.filter((c) => c.durum === "yenilenmis");
    parcalar.push(yen.length ? `Yenilenmiş cihazlarımız efendim:\n${satirlar(yen)}` : "Stoğumuzda sıfır (kapalı kutu) ve ikinci el cihazlar var efendim 📱 Yenilenmiş, outlet ya da teşhir cihazımız şu an yok 🙏");
    bilgi = true;
  }
  // Ödeme / taksit / vade
  let taksitSorusu = false;
  if (RE.odeme.test(t)) {
    taksitSorusu = /\d+ ?taksit|taksitle|taksitli|taksit(te|i)? (ne kadar|kac|aylik)|aylik|vade|ayda (ne kadar|kac)|taksit tutar/.test(t);
    const istenenN = Number((t.match(/ (\d{1,2}) ?taksit/) || [])[1]) || null;
    if (/senet|elden taksit|kredi ile|alisveris kredi|kredi cek|krediyle/.test(t)) parcalar.push(`Senet, elden taksit ve alışveriş kredisiyle satışımız yok efendim 🙏 ${odemeMetni(d).replace(/^Evet efendim, /, "").replace(/^./, (c) => c.toLocaleUpperCase("tr"))}`);
    else if (/kartim yok|kredi kartim yok|kart yok|limit/.test(t)) parcalar.push(`Kredi kartı olmadan nakit ya da havale/EFT ile ödeme yapabilirsiniz efendim 🙂 Taksit yalnızca kredi kartına yapılabiliyor.`);
    else if (/iki karta|2 karta|bolebilir|bolerek|parcali/.test(t)) return devret("Ödeme sorusu (iki kart)", `Ödemeyi iki karta bölme konusunu ekip arkadaşlarımıza ilettim efendim 🙏 En kısa sürede size dönüş yapacaklar. Bu arada kredi kartına ${ta.secenekler.join(", ")} taksit yapabildiğimizi belirteyim 💳`);
    else if (istenenN && !ta.secenekler.includes(istenenN)) parcalar.push(`Kredi kartına en fazla ${Math.max(...ta.secenekler)} taksit yapabiliyoruz efendim 🙏 Seçeneklerimiz ${ta.secenekler.join(", ")} taksit; vade farkı aylık ${yuzde(ta.oran)}.`);
    else if (/banka|bonus|world|axess|maximum|cardfinans|paraf|bankkart|her kart|tum kart/.test(t)) parcalar.push(`Banka fark etmiyor efendim 💳 Tüm kredi kartlarına ${ta.secenekler.join(", ")} taksit yapabiliyoruz; vade farkı aylık ${yuzde(ta.oran)}.`);
    else if (/pesin|tek cekim/.test(t) && !taksitSorusu) parcalar.push("Yazdığımız fiyatlar peşin fiyatlarımızdır efendim 🙂 Taksitte aylık vade farkı ekleniyor.");
    else if (taksitSorusu) parcalar.push(`__TAKSIT__${istenenN || ""}`);
    else parcalar.push(odemeMetni(d));
    bilgi = true;
  }
  // Taksit tutarı: cihaz belliyse hesaplanır, değilse oranlar yazılır
  const taksitYaz = (cihazlar) => {
    const i = parcalar.findIndex((p) => p.startsWith("__TAKSIT__"));
    if (i < 0) return;
    const n = Number(parcalar[i].slice(10)) || null;
    const fiyatli = fiyatSirala(cihazlar.filter((c) => c.etiket));
    if (!fiyatli.length) { parcalar[i] = `Kredi kartına ${ta.secenekler.join(", ")} taksit yapabiliyoruz efendim 💳 ${vadeOzeti(d)}\nHangi cihaza bakıyorsanız taksit tutarını hemen hesaplayayım 🙂`; return; }
    if (n && fiyatli.length > 1) parcalar[i] = `💳 ${n} taksitte aylık tutarlar efendim (vade farkı aylık ${yuzde(ta.oran)}, banka fark etmez):\n${[...new Set(fiyatli.map((c) => { const x = taksitHesapla(c.etiket, ta).find((y) => y.n === n) || taksitHesapla(c.etiket, { ...ta, secenekler: [n] })[0]; return `• ${c.model}${c.renk ? " " + c.renk.split(" (")[0] : ""} · ${c.hafiza}${c.pil && c.durum !== "sifir" ? ` · pil %${c.pil}` : ""} (${tl(c.etiket)}): aylık *${tl(x.aylik)}*`; }))].slice(0, 4).join("\n")}`;
    else parcalar[i] = `💳 ${fiyatli[0].model}${fiyatli[0].renk ? " " + fiyatli[0].renk.split(" (")[0] : ""} · ${fiyatli[0].hafiza} (${tl(fiyatli[0].etiket)}) için taksit seçenekleri efendim, vade farkı aylık ${yuzde(ta.oran)} (banka fark etmez):\n${taksitSatirlari(d, fiyatli[0].etiket, n)}${fiyatli.length > 1 ? "\nDiğer seçenekler için de hesaplayabilirim 🙂" : ""}`;
  };
  const kapat = (govde, cihazlar = [], son = "") => { taksitYaz(cihazlar); return cevap([govde, ...parcalar, son].filter(Boolean).join("\n\n"), cihazlar); };
  const soruSonu = () => `${parcalar.some((p) => /taksit/i.test(p)) ? "" : taksitNotu + "\n"}Hangisiyle ilgilenirsiniz? 🙂`;

  // --- cihaz: model, devam sorusu (baglam), eski model, seri, Android, aksesuar, bütçe, öneri, filtre
  let s = soruCoz(metin);
  const kapanis = kapanisTuru(t);
  const TAKIP = / (fiyat|fiyati|kac|kaca|ne kadar|var mi|varmi|mevcut|renk|rengi|renkleri|gb|hafiza|pil|pili|batarya|sarj|sifir|ikinci el|degisen|kozmetik|kozmetig|cizik|durumu|temiz|kutu|kutusu|kutulu|fatura|faturasi|garanti|garantisi|orijinal|orjinal|kayitli|ucuz|ucuzu|uygun|hangisi|hangisini|oner|tavsiye|taksit|taksitle|vade|aylik|olani|olan|baska|diger|gelsem|aksam|yarin|\d{2,3}|siyah|beyaz|mavi|kirmizi|mor|pembe|yesil|sari|gri|gumus|altin|turuncu|lacivert|bordo)/;
  const devam = !s.model && !!baglam?.model && TAKIP.test(t) && !kapanis && !RE.android.test(t) && !RE.aksesuar.test(t) && !(RE.saat.test(t) && !/ (gelsem|aksam gel)/.test(t)) && !konumIste;
  if (devam) s = { ...s, model: baglam.model, hafiza: s.hafiza || (/ (\d{2,3}|gb|hafiza) /.test(t) ? null : baglam.hafiza || null) };
  const modeller = modelleriBul(metin);
  if (modeller.length >= 2) {
    // Karşılaştırma: iki modelin seçenekleri yan yana
    const bloklar = modeller.slice(0, 2).map((m) => { const v = telefonlarStok.filter((c) => c.model === m); const b = v.filter(buSubede); const g = b.length ? b : v; return g.length ? `*${m}*\n${satirlar(g, 2)}` : `*${m}*: şu an stoğumuzda yok 🙏`; });
    return kapat(`İki modelin elimizdeki seçenekleri efendim 📱\n\n${bloklar.join("\n\n")}\n\nKamera, pil ya da bütçe önceliğinizi yazarsanız karar vermenize yardımcı olayım 🙂`, telefonlarStok.filter((c) => modeller.includes(c.model)));
  }
  if (s.model) {
    const ayni = telefonlarStok.filter((c) => sade(c.model) === sade(s.model));
    let tam = ayni.filter((c) => (!s.hafiza || c.hafiza === s.hafiza) && (!s.durum || (c.vitrin && !c.durum) || c.durum === s.durum) && (!s.renk || sade(c.renk).includes(sade(s.renk.halk)) || sade(c.renk).includes(sade(s.renk.apple))));
    const istek = [[/ kutulu| kutusu (olsun|olan)/, (c) => c.kutu || c.durum === "sifir"], [/ degisen(i)? (olmasin|olmayan|yok)| degisensiz| orijinal parca/, (c) => c.durum === "sifir" || (Array.isArray(c.degisen) && !c.degisen.length)], [/ pil(i)? (iyi|yuksek|saglam)/, (c) => c.durum === "sifir" || (c.pil || 0) >= 85]];
    for (const [re, f] of istek) if (re.test(t)) { const x = tam.filter(f); if (x.length) tam = x; }
    const istenen = [s.model, s.renk?.ad, s.hafiza, s.durum ? DURUMLAR[s.durum].toLocaleLowerCase("tr") : ""].filter(Boolean).join(" ");
    const hedef = tam.length ? tam : ayni;
    const buradaki = hedef.filter(buSubede).length ? hedef.filter(buSubede) : hedef;
    // Cihazın tek bir özelliği soruluyor ("pili kaç", "değişen var mı"): önceki mesajdaki ya da mesajda yazan cihaz
    const odak = devam || / (pil|pili|batarya|bataryasi)( durumu| sagligi)? (kac|ne|nasil|yuzde)| (hangi renk|renk(ler|leri)? (ne|neler|var mi)|rengi ne)| (kac gb|hangi gb|hafiza secenek)| degisen( parca)?( var mi| varmi| durumu| ne)| (kutusu var mi|kutulu mu|kutu durumu)| (kozmetik\w*|cizik\w* var mi|durumu nasil)| (hangisini oner\w*|hangisi daha iyi|hangisini alayim)/.test(t);
    if (odak && hedef.length) {
      const liste = fiyatSirala(buradaki).slice(0, 4);
      // Yalnızca taksit/garanti/fatura gibi bilgi sorusu: cihazları yeniden listelemeden cevapla
      if (devam && bilgi && parcalar.length && !/ (kutu|kutusu|kutulu) /.test(t)) return kapat("", buradaki);
      const ad = (c, pil = true) => `📱 ${c.model}${renkYaz(c.renk)} · ${c.hafiza}${pil && c.pil && c.durum !== "sifir" ? ` · pil %${c.pil}` : ""}${c.etiket ? ` — ${tl(c.etiket)}` : ""}${ortak && c.subeId && d.subeler[c.subeId] ? ` · 📍 ${d.subeler[c.subeId].ad}` : ""}`;
      const sifirMi = (c) => c.durum === "sifir";
      if (/ (pil|pili|batarya|sarj) /.test(t)) return kapat(`${s.model} pil durumları efendim 🔋\n${liste.map((c) => `${ad(c, false)} · ${sifirMi(c) ? "sıfır, pil %100" : c.pil ? `pil %${c.pil}` : "pil bilgisi için yazın"}`).join("\n")}`, liste);
      if (/ (renk|rengi|renkleri|renkler) /.test(t) && !s.renk) { const r = [...new Set(hedef.map((c) => c.renk).filter(Boolean))]; return kapat(`${s.model} için renk seçeneklerimiz efendim 🎨\n${r.map((x) => `${renkEmoji(x) || "•"} ${x}`).join("\n")}\nHangi rengi tercih edersiniz? 🙂`, hedef); }
      if (/ (kac gb|hangi gb|hafiza|kac gigabayt|gb lik|gblik|gb var)/.test(t) && !s.hafiza) { const h = [...new Set(buradaki.map((c) => c.hafiza).filter(Boolean))].sort((a, b) => parseInt(a) * (/TB/.test(a) ? 1024 : 1) - parseInt(b) * (/TB/.test(b) ? 1024 : 1)); return kapat(`${s.model} için hafıza seçeneklerimiz efendim: ${h.join(", ")} 💾\n${satirlar(buradaki)}`, buradaki); }
      if (/ degisen /.test(t)) return kapat(`${s.model} değişen parça durumu efendim 🔧\n${liste.map((c) => `${ad(c)} · ${sifirMi(c) ? "sıfır, değişen parça yok" : Array.isArray(c.degisen) ? (c.degisen.length ? `değişen: ${c.degisen.join(", ").toLocaleLowerCase("tr")}` : "değişen parça yok") : "bilgi için yazın"}`).join("\n")}`, liste);
      if (/ (kutu|kutusu|kutulu) /.test(t)) return (parcalar.length = 0), kapat(`${s.model} kutu durumu efendim 📦\n${liste.map((c) => `${ad(c)} · ${sifirMi(c) ? "sıfır, kapalı kutu" : c.kutu ? "kutulu" : "kutusuz"}`).join("\n")}`, liste);
      if (/ (kozmetik|kozmetig\w*|cizik\w*|temiz mi|durumu|kasasi|ekrani nasil) /.test(t)) return kapat(`${s.model} kozmetik durumları efendim ✨\n${liste.map((c) => `${ad(c)} · ${sifirMi(c) ? "sıfır" : c.kozmetik != null ? kozmetikSoz(c.kozmetik) : "bilgi için yazın"}`).join("\n")}`, liste);
      if (/ (en ucuz|ucuzu|en uygun) /.test(t)) return kapat(`En uygun ${s.model} seçeneğimiz efendim 🙂\n${satirSube(fiyatSirala(buradaki)[0])}`, [fiyatSirala(buradaki)[0]]);
      if (/ (oner|tavsiye|hangisi|hangisini|mantikli) /.test(t)) {
        const puan = (c) => (c.durum === "sifir" ? 100 : c.pil || 0) - (c.degisen?.length ? 15 : 0) + (c.kozmetik || 8) * 2;
        const sec = [...buradaki].sort((a, b) => puan(b) - puan(a) || (a.etiket || 0) - (b.etiket || 0))[0];
        return kapat(`Karar tabii ki sizin efendim 🙏 ${sec.durum === "sifir" ? "Sıfır olduğu için şunu gönül rahatlığıyla söyleyebilirim:" : "Değişen parçası ve pil durumu en iyi olanı şu:"}\n${satirSube(sec)}\nBütçeniz farklıysa yazın, ona göre bakalım 🙂`, [sec]);
      }
      if (/ (gelsem|gelebilir|gelirsem|ugrasam|aksam|yarin) /.test(t) && !/ (fiyat|kac|var mi) /.test(t)) return kapat(`Tabii efendim, bekleriz 🌷${saatler ? ` ${saatler}.` : ""} Gelmeden önce yazarsanız cihazın durduğunu kontrol ederiz 🙂`);
    }
    let govde, gosterilen = null;
    if (tam.length && parcalar.some((p) => p.startsWith("__TAKSIT__")) && tam.some(buSubede)) return kapat("", tam.filter(buSubede));
    if (tam.length) {
      const g = subeyeGore(tam, `${ilk ? "" : "Evet efendim, "}${burasi} ${istenen} için şu seçenekler var 📱`, 4, parcalar.length ? "" : soruSonu());
      govde = g.metin; gosterilen = g.cihazlar;
      if (parcalar.length && !g.sube) return kapat(govde, gosterilen, soruSonu());
    } else {
      const yok = yokBilgisi(d, s, simdi);
      // Bot bu cihazı bilmiyor: ekibe sor, müşteriye "bakıp dönüyorum" de (bildiği diğer seçenekleri de yaz)
      if (!yok && bilinmiyor) return ekibe(soruOzeti(s), ayni.length ? `Şu an elimizde olan diğer ${s.model} seçenekleri:\n${satirlar(ayni)}` : "", ayni);
      if (ayni.length) govde = subeyeGore(ayni, `${istenen} şu an yok efendim 🙏 ${burasininki} diğer ${s.model} seçenekleri:`)?.metin;
      if (!govde) {
        const sn = seriNo(s.model), pro = /Pro/.test(s.model);
        const alt = fiyatSirala(telefonlarStok.filter((c) => c.marka === "Apple" || !c.marka).filter((c) => Math.abs(seriNo(c.model) - sn) <= 1 && /Pro/.test(c.model) === pro))
          .sort((a, b) => Math.abs(seriNo(a.model) - sn) - Math.abs(seriNo(b.model) - sn) || (a.etiket || 0) - (b.etiket || 0));
        const buAlt = alt.filter(buSubede);
        govde = `Maalesef ${istenen} şu an ${subeler.length > 1 ? "iki mağazamızda da" : "mağazamızda"} yok efendim 🙏${(buAlt.length ? buAlt : alt).length ? `\nBenzer seçenek olarak şunlara bakabilirsiniz:\n${gruplu((buAlt.length ? buAlt : alt).slice(0, 3))}` : "\nBenzer bir model isterseniz yazabilirsiniz 🙂"}`;
      }
    }
    if (konumIste && !govde.includes("📍")) parcalar.push(kunyeli("", ...(ortak ? subeler : [bu])).trim());
    return kapat(govde, gosterilen || (tam.length ? tam : ayni));
  }
  // Satıştan kalkmış eski model (X, XR, 8 Plus…)
  const eski = ESKI_MODEL.find(([re]) => re.test(t))?.[1];
  if (eski) {
    const alt = fiyatSirala(telefonlarStok.filter(buSubede)).slice(0, 3);
    return kapat(`Maalesef ${eski} şu an elimizde yok efendim 🙏${alt.length ? `\nBenzer bütçede şunlara bakabilirsiniz:\n${gruplu(alt)}` : ""}`, alt);
  }
  // Yalnızca seri ("ip 18", "17 serisi") ya da "pro max var mı"
  const seriM = t.match(/ (?:ip|iphone|ayfon)? ?(1[1-9]) (?!bin|gb|tb|taksit|ay |aylik|gun|tl|lira|yas|saat|dk|dakika|da |de |te |ta )/);
  if ((seriM && (/ (ip|iphone|ayfon) /.test(t) || t.trim().split(" ").length <= 4)) || / pro ?max | promax /.test(t)) {
    const v = telefonlarStok.filter((c) => (seriM ? seriNo(c.model) === Number(seriM[1]) : true) && (/ pro ?max | promax /.test(t) && !seriM ? /Pro Max/.test(c.model) : true));
    if (v.length) {
      const b = v.filter(buSubede);
      return kapat(`${seriM ? `iPhone ${seriM[1]} serisinde` : "Pro Max modellerde"} ${b.length ? burasi : "mağazalarımızda"} şu seçenekler var efendim 📱\n${modelOzeti(b.length ? b : v)}\nHangisine bakıyorsunuz? Hafızasını da yazarsanız detayları göndereyim 🙂`, b.length ? b : v);
    }
    if (seriM && !bilinmiyor) return kapat(`Maalesef iPhone ${seriM[1]} serisinden şu an elimizde cihaz yok efendim 🙏 Başka bir model isterseniz yazabilirsiniz 🙂`);
  }
  if (RE.android.test(t)) {
    const MARKA = { samsung: "samsung", galaxy: "samsung", xiaomi: "xiaomi", redmi: "xiaomi", poco: "xiaomi", huawei: "huawei", oppo: "oppo", honor: "honor", realme: "realme", pixel: "google", google: "google", vivo: "vivo", oneplus: "oneplus" };
    const anahtar = Object.keys(MARKA).find((m) => t.includes(" " + m + " ")) || (/ s2[0-9] | a[0-9]{2} /.test(t) ? "samsung" : / note ?1[0-9] /.test(t) ? "xiaomi" : null);
    const marka = anahtar ? MARKA[anahtar] : null;
    const kelimeler = t.trim().split(" ").filter((w) => /^[a-z]?\d+[a-z]*$|^(ultra|plus|pro|fe|lite|max|edge|fold|flip)$/.test(w) && !/^(128|256|512|64|1|2)$/.test(w));
    const androidler = telefonlarStok.filter((c) => c.marka && c.marka !== "Apple");
    const markada = androidler.filter((c) => !marka || sade(c.marka) === marka || sade(c.model).includes(marka));
    const tam = kelimeler.length ? markada.filter((c) => kelimeler.every((w) => sade(c.model).replace(/\s+/g, " ").split(" ").some((x) => x === w || x.startsWith(w)))) : markada;
    const MARKA_AD = { samsung: "Samsung", xiaomi: "Xiaomi", huawei: "Huawei", oppo: "Oppo", honor: "Honor", realme: "Realme", google: "Google Pixel", vivo: "Vivo", oneplus: "OnePlus" };
    const ad = kelimeler.length ? `${MARKA_AD[marka] && marka !== "google" ? MARKA_AD[marka] + " " : ""}${kelimeler.map((w) => w.replace(/^./, (c) => c.toUpperCase())).join(" ")}` : MARKA_AD[marka] || "Android telefon";
    if (tam.length) return kapat(subeyeGore(tam, `${burasi} şu seçenekler var efendim 📱`, 4, taksitNotu).metin, tam);
    if (bilinmiyor) { const a = androidCoz(" " + t + " "); return ekibe(a ? { model: a.model, hafiza: soruCoz(metin).hafiza || "", renk: "", durum: "" } : null, "", []); }
    const elde = androidler.length ? `\nElimizdeki Android cihazlar:\n${satirlar(androidler.filter(buSubede).length ? androidler.filter(buSubede) : androidler)}` : "";
    return kapat(`Maalesef ${ad} şu an elimizde yok efendim 🙏 Ağırlıklı olarak iPhone çalışıyoruz.${elde}`, androidler);
  }
  if (RE.aksesuar.test(t) && !RE.kutu.test(t)) {
    const ESANLAM = [[/kulaklik/, "airpods"], [/sarj aleti|sarj cihaz|adaptor/, "adaptor"], [/type c|kablo/, "kablo"], [/temperli|ekran koruyucu|koruyucu cam|cam koruyucu/, "ekran koruyucu temperli"], [/kilif/, "kilif"]];
    let tt = t;
    for (const [re, k] of ESANLAM) if (re.test(t)) tt += k + " ";
    const puan = (ad) => sade(ad).replace(/[()]/g, "").split(" ").filter((w) => w.length > 1 && !/^\d+$/.test(w) && tt.includes(" " + w.replace(/s$/, ""))).length + (sade(ad).split(" ").filter((w) => /^\d+$/.test(w) && t.includes(" " + w + " ")).length);
    const adaylar = [
      ...Object.values(d.urunler || {}).filter((u) => u.aktif !== false).map((u) => ({ ad: u.ad, fiyat: u.satis, stokBu: ortak ? Object.values(u.stok || {}).some((x) => x > 0) : (u.stok?.[bu?.id] || 0) > 0, digerde: diger.find((x) => (u.stok?.[x.id] || 0) > 0) })),
      ...[...new Map(stokta.filter((c) => !telefonMu(c)).map((c) => [sade(c.model), c])).values()].map((c) => ({ ad: c.model, fiyat: c.etiket, stokBu: stokta.some((x) => !telefonMu(x) && sade(x.model) === sade(c.model) && buSubede(x)), digerde: diger.find((s2) => stokta.some((x) => !telefonMu(x) && sade(x.model) === sade(c.model) && x.subeId === s2.id)) })),
    ];
    const en = / arac sarj/.test(t) ? 0 : Math.max(0, ...adaylar.map((u) => puan(u.ad)));
    const uygun = en > 0 ? adaylar.filter((u) => puan(u.ad) === en) : [];
    const ikon = (ad) => (/airpods|kulaklik/.test(sade(ad)) ? "🎧" : /kilif|koruyucu|temperli/.test(sade(ad)) ? "🛡️" : /sarj|adaptor|kablo|magsafe/.test(sade(ad)) ? "🔌" : "🛍️");
    const satir = (u) => `${ikon(u.ad)} ${u.ad} — *${tl(u.fiyat)}*${u.stokBu ? "" : u.digerde ? ` (✨ ${u.digerde.ad} mağazamızda)` : " (şu an yok)"}`;
    if (uygun.length) return kapat(`Aksesuarlarımızdan şunlar var efendim 🙂\n${uygun.slice(0, 6).map(satir).join("\n")}`);
    if (bilinmiyor) { const a = appleDigerCoz(t); return ekibe(a ? { model: a.model, hafiza: "", renk: "", durum: "" } : null); }
    const ne = (t.match(/ (apple watch|akilli saat|ipad|tablet|macbook|airtag|powerbank|power bank|arac sarj|apple pencil)/) || [])[1] || "bu ürün";
    const ADLAR = { "apple watch": "Apple Watch", "akilli saat": "akıllı saat", ipad: "iPad", tablet: "tablet", macbook: "MacBook", airtag: "AirTag", powerbank: "powerbank", "power bank": "powerbank", "arac sarj": "araç şarjı", "apple pencil": "Apple Pencil" };
    return kapat(`Maalesef ${ADLAR[ne] || "bu ürün"} şu an elimizde yok efendim 🙏 Ağırlıklı olarak iPhone ve aksesuar satıyoruz.${adaylar.length ? `\nElimizdeki aksesuarlar:\n${adaylar.slice(0, 6).map(satir).join("\n")}` : ""}`);
  }
  // Bütçe, öneri ve özellik filtreleri (model belirtilmeden)
  const butce = butceCoz(metin);
  const durumF = / (sifir|kapali kutu) /.test(t) ? "sifir" : / (ikinci el|2 el|2el|kullanilmis) /.test(t) ? "ikinciel" : null;
  const proF = / pro /.test(t) && !/ pro ?max /.test(t);
  const temel = telefonlarStok.filter((c) => (!durumF || c.durum === durumF) && (!proF || /Pro/.test(c.model)));
  const sec = (dizi) => { const b = dizi.filter(buSubede); return b.length ? { dizi: b, nerede: burasi, neredeki: burasininki } : { dizi, nerede: "mağazalarımızda", neredeki: "mağazalarımızdaki" }; };
  const buyukHarf = (x) => x.replace(/^./, (c) => c.toLocaleUpperCase("tr"));
  const listeCevap = (baslik, dizi, n = 4, sirala = fiyatSirala) => {
    const { dizi: x, nerede, neredeki } = sec(dizi);
    const bas = buyukHarf(baslik.replace("{nerede}", nerede).replace("{neredeki}", neredeki)).replace(/(^|[.!?…]\s|\p{Extended_Pictographic}\s)mağaza/gu, (m, a) => a + "Mağaza");
    return kapat(`${bas}\n${gruplu(sirala(x).slice(0, n))}\n\n${taksitNotu}\nHangisiyle ilgilenirsiniz? 🙂`, x);
  };
  if (butce && !/ (taksit|aylik|vade) /.test(t)) {
    const v = temel.filter((c) => c.etiket && c.etiket >= butce.min && c.etiket <= butce.max);
    const yaz = butce.tur === "ara" ? `${tl(butce.min)} – ${tl(butce.max)} arası` : butce.tur === "alt" ? `${tl(butce.max)} altı` : butce.tur === "ust" ? `${tl(butce.min)} üstü` : `${tl(Math.round(butce.max / 1.05))} civarı`;
    if (!v.length) { const yakin = fiyatSirala(temel).filter((c) => c.etiket).sort((a, b) => Math.abs(a.etiket - (butce.max === Infinity ? butce.min : butce.max)) - Math.abs(b.etiket - (butce.max === Infinity ? butce.min : butce.max))).slice(0, 3); return kapat(`${yaz} için şu an uygun cihazımız yok efendim 🙏${yakin.length ? `\nBütçenize en yakın seçenekler:\n${gruplu(fiyatSirala(yakin))}` : ""}`, yakin); }
    const sirala = butce.tur === "ust" ? fiyatSirala : (a) => fiyatSirala([...a].sort((x, y) => y.etiket - x.etiket).slice(0, 4));
    return listeCevap(`${yaz} için {nerede} şu seçenekler var efendim 📱`, v, 4, sirala);
  }
  if (RE.ucuz.test(t)) return listeCevap(`{neredeki} en uygun fiyatlı ${durumF === "sifir" ? "sıfır " : durumF === "ikinciel" ? "ikinci el " : ""}seçenekler efendim 📱`, temel);
  if (/ en pahali /.test(t)) return listeCevap("{neredeki} en üst seviye seçenekler efendim 📱", temel, 4, (a) => [...a].sort((x, y) => (y.etiket || 0) - (x.etiket || 0)));
  if (RE.yeni.test(t)) return listeCevap("{neredeki} en yeni modeller efendim 📱", temel, 4, (a) => [...a].sort((x, y) => modelSira(y.model) - modelSira(x.model) || (x.etiket || 0) - (y.etiket || 0)));
  if (RE.kamera.test(t) && !/ (kamera tamir|kamera degis) /.test(t)) return listeCevap("Kamera ve performansta Pro modeller öne çıkıyor efendim 📸 {neredeki} seçenekler:", temel.filter((c) => /iPhone/.test(c.model) && /Pro/.test(c.model)), 4, (a) => [...a].sort((x, y) => modelSira(y.model) - modelSira(x.model) || (x.etiket || 0) - (y.etiket || 0)));
  if (RE.pilIyi.test(t)) return listeCevap("Pil sağlığı en yüksek ikinci el cihazlarımız efendim 🔋 ({nerede}; sıfır cihazlarda pil %100)", temel.filter((c) => c.pil), 4, (a) => [...a].sort((x, y) => (y.pil || 0) - (x.pil || 0) || (x.etiket || 0) - (y.etiket || 0)));
  if (RE.kucuk.test(t)) { const k = temel.filter((c) => /mini|SE|\de\b/.test(c.model)); if (k.length) return listeCevap("Kompakt (küçük ekranlı) seçeneklerimiz efendim 📱 {nerede}:", k); }
  if (RE.buyuk.test(t)) return listeCevap("Büyük ekranlı seçeneklerimiz efendim 📱 {nerede}:", temel.filter((c) => /Max|Plus|Air/.test(c.model)));
  // Özellik filtreleri: hafıza, renk, kutulu, pil, değişensiz
  const hafF = s.hafiza;
  const renkF = s.renk;
  const kutuF = / kutulu | kutusuyla /.test(t);
  const pilF = / pil(i)? (100|yuz) /.test(t);
  const degisensizF = / (degisen(i)? (olmayan|yok)|degisensiz|degismemis|orijinal parca) /.test(t);
  if (hafF || renkF || kutuF || pilF || degisensizF) {
    const v = temel.filter((c) => (!hafF || c.hafiza === hafF) && (!renkF || sade(c.renk).includes(sade(renkF.halk)) || sade(c.renk).includes(sade(renkF.apple))) && (!kutuF || c.kutu || c.durum === "sifir") && (!pilF || c.pil === 100 || c.durum === "sifir") && (!degisensizF || (Array.isArray(c.degisen) && !c.degisen.length) || c.durum === "sifir"));
    const ne = [hafF, renkF?.halk?.toLocaleLowerCase("tr"), kutuF ? "kutulu" : "", pilF ? "pili %100 olan" : "", degisensizF ? "değişen parçası olmayan" : ""].filter(Boolean).join(", ");
    if (v.length) return listeCevap(`${ne.replace(/^./, (c) => c.toLocaleUpperCase("tr"))} seçeneklerimiz efendim 📱 ({nerede})`, v);
    if (!bilinmiyor) return kapat(`Maalesef ${ne} cihazımız şu an yok efendim 🙏 Farklı bir seçenek isterseniz yazabilirsiniz 🙂`);
  }
  if (/ (kac gb|hangi gb|gblik|gb lik|hafiza secenek|en cok hafiza|en buyuk hafiza|hafizali)/.test(t)) {
    const h = [...new Set(temel.map((c) => c.hafiza).filter(Boolean))].sort((a, b) => parseInt(a) * (/TB/.test(a) ? 1024 : 1) - parseInt(b) * (/TB/.test(b) ? 1024 : 1));
    if (/ en (cok|buyuk) /.test(t)) { const en = h[h.length - 1]; return listeCevap(`En yüksek hafıza ${en} efendim 💾 {nerede} şu seçenekler var:`, temel.filter((c) => c.hafiza === en)); }
    return kapat(`Hafıza seçeneklerimiz efendim: ${h.join(", ")} 💾 Hangi model için bakıyorsunuz? 🙂`);
  }
  // Genel liste / "iphone var mı" / "telefon var mı"
  const genelStok = !RE.yenilenmis.test(t) && (RE.liste.test(t) || / (iphone|ip|telefon|cihaz|model|modeller) (var|varmi|var mi|mevcut|satiyor) /.test(t) || (durumF && / (var|varmi|ne var|neler|iphone|telefon) /.test(t)) || /^ ?(iphone|telefon|iphonelar|telefonlar|fiyat listesi|fiyatlar) ?$/.test(t));
  if (genelStok) {
    if (!temel.length && bilinmiyor) return ekibe(null);
    const { dizi: x, nerede } = sec(temel);
    if (!x.length) return kapat("Maalesef şu an stoğumuz boş görünüyor efendim 🙏 Ekip arkadaşlarımız en kısa sürede dönüş yapacak.");
    const enDusuk = Math.min(...x.filter((c) => c.etiket).map((c) => c.etiket));
    const { neredeki } = sec(temel);
    const tur = durumF === "sifir" ? "sıfır " : durumF === "ikinciel" ? "ikinci el " : "";
    if (RE.liste.test(t) || /fiyat/.test(t)) return kapat(`${buyukHarf(neredeki)} ${tur}modeller ve başlangıç fiyatları efendim 📱\n${modelOzeti(x)}\nHangi modelin detayını istersiniz? 🙂`, x);
    return kapat(`Evet efendim, ${nerede} ${modelOzeti(x).split("\n").length} farklı modelde ${tur}cihaz var 📱 Fiyatlar ${tl(enDusuk)}'den başlıyor.\nHangi model ve kaç GB'a bakıyorsunuz?${tur ? "" : " Sıfır mı ikinci el mi tercih edersiniz?"} 🙂`, x);
  }
  if (RE.oneriGenel.test(t)) {
    const x = fiyatSirala(sec(temel).dizi.filter((c) => c.etiket));
    const ornek = x.length >= 3 ? [x[Math.floor(x.length * 0.15)], x[Math.floor(x.length * 0.5)], x[Math.floor(x.length * 0.85)]] : x;
    return kapat(`Memnuniyetle yardımcı olayım efendim 🌷${ornek.length ? ` Farklı bütçeler için birer örnek:\n${ornek.map(satirSube).join("\n")}\n` : " "}Bütçenizi ve sıfır mı ikinci el mi tercih ettiğinizi yazarsanız size uygun seçenekleri sıralayayım 🙂`, ornek);
  }

  // --- selam, kapanış, kısa mesajlar
  if (!bilgi && !konumIste && (selamMi(t) || !t.trim()) && !(kapanis && !ilk)) {
    if (!t.trim() && !ilk) return { tur: "cevap", anlasildi: true, neden: "", metin: "Rica ederiz efendim 🙂 Başka bir sorunuz olursa buradayız 🌷", cihazlar: [] };
    return { tur: "cevap", anlasildi: true, neden: "", metin: karsilamaMetni(bot, { sa: saIle, tekrar: !ilk }), cihazlar: [], selam: saIle ? "sa" : "merhaba" };
  }
  if (kapanis && !bilgi && !konumIste) {
    const K = {
      gelecek: "Memnuniyetle bekleriz efendim 🌷 Gelmeden önce yazarsanız cihazın durduğunu kontrol ederiz 🙂",
      dusunecek: "Tabii efendim, acelesi yok 🌷 Karar verdiğinizde yazmanız yeterli 🙂",
      veda: "Teşekkür ederiz efendim, size de iyi günler 🌷",
      dua: "Sizden de razı olsun efendim 🌷 Her zaman bekleriz 🙂",
      tesekkur: "Rica ederiz efendim 🌷 Başka bir sorunuz olursa buradayız 🙂",
      onay: "Rica ederiz efendim 🙂 Aklınıza takılan bir şey olursa yazabilirsiniz 🌷",
    };
    return { tur: "cevap", anlasildi: true, neden: "", metin: K[kapanis], cihazlar: [] };
  }
  if (konumIste) {
    const isim = subeler.find((s2) => t.includes(" " + sade(s2.ad)));
    const onde = isim || bu;
    const yokSube = /(sube|magaza)(niz|leriniz) var/.test(t) && !isim;
    const bas = /iki sube|kac sube/.test(t) || yokSube ? `${yokSube ? "O bölgede şubemiz yok efendim 🙏 " : "Evet efendim, "}${subeler.map((s2) => s2.ad).join(" ve ")}'da ${subeler.length} mağazamız var 🌷` : "Adres bilgilerimiz efendim 📍";
    parcalar.push(kunyeli(bas, onde, ...subeler.filter((s2) => s2.id !== onde?.id)));
  }
  if (bilgi || parcalar.length) return kapat("", []);
  // Hangi cihaz olduğu belli olmayan özellik sorusu ("değişen var mı", "pili kaç")
  if (/ (degisen|pil|pili|batarya|kutusu|kutulu|kozmetik\w*|cizik|rengi|renkleri|kac gb|garantisi|faturasi)/.test(t) && t.trim().split(" ").length <= 6) return cevap("Hangi cihaz için soruyorsunuz efendim? 🙂 Model ve hafızayı yazarsanız bilgisini hemen ileteyim.");
  if (/^ ?(fiyat|fiyati|fiyatlar|fiyat nedir|ne kadar|kac para|bilgi|detay|model) ?$/.test(t)) return cevap("Tabii efendim 🙂 Hangi modeli soruyorsunuz? Model ve hafızayı yazmanız yeterli; isterseniz tüm listeyi de gönderebilirim 🌷");
  if (t.trim().length <= 8 && !/\d{2}/.test(t)) return { tur: "cevap", anlasildi: true, neden: "", metin: ilk ? karsilamaMetni(bot) : "Buyurun efendim 🌷 Nasıl yardımcı olabilirim? 🙂", cihazlar: [] };
  return devret("Bot anlayamadı");
}

// =====================================================================
//  MESAJ ASİSTANI · botun stoğu (vitrin) ve ekip hattı
//  Dükkân stokta başka bir program (WinGSM vb.) kullanıyorsa bot o programa
//  bağlanmaz. Stoğu ekipten öğrenir: WhatsApp'tan atılan stok ekranı
//  fotoğrafı / Excel listesi, "geldi / satıldı" mesajları ve bilmediği
//  müşteri sorularına ekibin verdiği cevaplar. Emin olmadığı fiyatı söylemez.
// =====================================================================
const VITRIN_KAYNAK = { liste: "Stok listesi", komut: "Ekip mesajı", ekip: "Ekibin cevabı", instagram: "Instagram", panel: "Panelden" };
const botAyar = (d) => ({ ...VARSAYILAN_AYAR.bot, ...(d?.ayar?.bot || {}) });
const stokBilinmiyorMu = (d) => { const b = botAyar(d); return b.panel === "mesaj" && !b.listeTam; };
const isoZaman = (x) => (x instanceof Date ? x.toISOString() : String(x || new Date().toISOString()));
const zamanMs = (x) => (x instanceof Date ? x.getTime() : Date.parse(x || 0));

// Ekip: botun soru sorduğu ve komut aldığı WhatsApp numaraları
function ekipUyesi(d, telefon) {
  const no = telefonDuzenle(telefon);
  if (!no) return null;
  return botAyar(d).ekip.find((e) => e && e.aktif !== false && telefonDuzenle(e.telefon) === no) || null;
}
function ekipListesi(d, subeId) {
  const hepsi = botAyar(d).ekip.filter((e) => e && e.aktif !== false && telefonDuzenle(e.telefon));
  const sube = hepsi.filter((e) => !e.subeId || !subeId || e.subeId === subeId);
  return sube.length ? sube : hepsi;
}

// ---------- botun stoğu ----------
const VITRIN_SINIR = 600;
function vitrinHazirla(d, x = {}, olay) {
  let model = String(x.model || "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!model) hata("Model gerekli.");
  const baskaMarka = (x.marka && sade(x.marka) !== "apple") || /samsung|galaxy|xiaomi|redmi|poco|huawei|oppo|honor|realme|pixel|vivo|oneplus|tecno|infinix|nokia|general mobile|reeder/.test(sade(model));
  const mb = baskaMarka ? null : modelBilgi(model) || modelBilgi(soruCoz(model).model || "");
  if (mb) model = mb.model;
  const hm = String(x.hafiza || "").match(/(\d+)\s*(gb|tb)?/i);
  const hafiza = hm ? `${hm[1]} ${(hm[2] || (Number(hm[1]) <= 2 ? "TB" : "GB")).toUpperCase()}` : "";
  const renk = renkNormal(mb, x.renk);
  const pil = x.pil === "" || x.pil == null || !Number.isFinite(Number(x.pil)) ? null : Math.max(0, Math.min(100, Math.round(Number(x.pil))));
  const bitis = x.bitis && !Number.isNaN(Date.parse(x.bitis)) ? new Date(x.bitis).toISOString() : null;
  return {
    marka: String(x.marka || (mb || /iphone|ipad|airpods|apple|watch|macbook/i.test(model) ? "Apple" : "")).slice(0, 30),
    model, hafiza, renk, durum: DURUMLAR[x.durum] ? x.durum : "",
    pil: pil >= 1 ? pil : null,
    kozmetik: kozmetikPuan(x.kozmetik),
    degisen: Array.isArray(x.degisen) ? [...new Set(x.degisen.map((p) => PARCALAR.find((q) => sade(q) === sade(p))).filter(Boolean))] : null,
    kutu: x.kutu === true ? true : x.kutu === false ? false : null,
    fiyat: Math.max(0, Math.min(10_000_000, Math.round(sayiCoz(x.fiyat)))),
    adet: x.adet == null || x.adet === "" ? 1 : Math.max(0, Math.min(999, tamSayi(x.adet))),
    var: x.var !== false,
    subeId: d.subeler[x.subeId] ? x.subeId : "",
    kaynak: VITRIN_KAYNAK[x.kaynak] ? x.kaynak : "panel",
    bitis,
    link: /^https:\/\/[^\s"'<>]{4,200}$/.test(String(x.link || "")) ? String(x.link) : "",
    not: String(x.not || "").slice(0, 200), kim: String(x.kim || "").slice(0, 60),
  };
}
function renkNormal(mb, x) {
  const renk = String(x || "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (!mb || !renk) return renk;
  return mb.renkler.find((r) => [r.ad, r.halk, r.apple].some((y) => sade(y) === sade(renk)) || sade(renk).startsWith(sade(r.halk) + " "))?.ad || renk;
}
const renkSade = (r) => sade(String(r || "").split(" (")[0]).trim();
const vitrinAnahtar = (x) => [sade(x.model), x.hafiza || "", renkSade(x.renk), x.durum || ""].join("|");
const renkUyar = (a, b) => { const x = renkSade(a), y = renkSade(b); return !!x && !!y && (x === y || sade(a).includes(y) || sade(b).includes(x)); };
// "yok" bilgisi bu cihazı kapsıyor mu (13 Pro yok → 13 Pro 256 mavi de yok)
const yokKapsar = (yok, x) => sade(yok.model) === sade(x.model) && (!yok.hafiza || yok.hafiza === x.hafiza) && (!yok.renk || renkUyar(yok.renk, x.renk)) && (!yok.durum || !x.durum || yok.durum === x.durum);
function vitrinTemizle(d, t) { d.vitrin ||= {}; for (const [id, x] of Object.entries(d.vitrin)) if (x.bitis && x.bitis <= t) delete d.vitrin[id]; }
function vitrinSinirla(d) {
  const l = Object.values(d.vitrin);
  if (l.length > VITRIN_SINIR) l.sort((a, b) => (a.guncellendi < b.guncellendi ? -1 : 1)).slice(0, l.length - VITRIN_SINIR).forEach((x) => delete d.vitrin[x.id]);
}
function yokBilgisiniSil(d, x) { for (const [id, y] of Object.entries(d.vitrin)) if (y.var === false && sade(y.model) === sade(x.model) && (!y.hafiza || !x.hafiza || y.hafiza === x.hafiza)) delete d.vitrin[id]; }
function yeniVitrinId(d, olay) { let n = 0; while (d.vitrin[`v-${olay.id}-${n}`]) n++; return `v-${olay.id}-${n}`; }
function vitrinEkle(d, k, olay) {
  d.vitrin ||= {};
  const x = vitrinHazirla(d, k, olay);
  if (x.var) yokBilgisiniSil(d, x);
  else for (const [id, y] of Object.entries(d.vitrin)) if (y.var !== false && ["ekip", "komut"].includes(y.kaynak) && yokKapsar(x, y)) delete d.vitrin[id];
  const es = Object.values(d.vitrin).find((y) => y.kaynak === x.kaynak && (y.var !== false) === x.var && vitrinAnahtar(y) === vitrinAnahtar(x));
  if (es && x.kaynak === "komut" && x.var) {
    es.adet = Math.min(999, (es.adet || 1) + (x.adet || 1));
    for (const a of ["fiyat", "pil", "kozmetik", "degisen", "kutu", "link"]) if (x[a] != null && x[a] !== "" && x[a] !== 0) es[a] = x[a];
    es.guncellendi = olay.t; return es;
  }
  if (es && ["ekip", "komut"].includes(x.kaynak)) { Object.assign(es, x, { id: es.id, eklendi: es.eklendi, guncellendi: olay.t }); return es; }
  const id = yeniVitrinId(d, olay);
  d.vitrin[id] = { ...x, id, eklendi: olay.t, guncellendi: olay.t };
  vitrinSinirla(d);
  return d.vitrin[id];
}
const vitrinCihaz = (x) => ({ id: x.id, vitrin: true, tur: "telefon", marka: x.marka || "Apple", model: x.model, hafiza: x.hafiza || "", renk: x.renk || "", durum: x.durum || "",
  pil: x.pil ?? null, kozmetik: x.kozmetik ?? null, degisen: x.degisen ?? null, kutu: x.kutu ?? null, etiket: x.fiyat || 0, subeId: x.subeId || "", kaynak: x.kaynak, link: x.link || "", adet: x.adet ?? 1, stok: "stokta" });
// Botun cevap verirken baktığı stok: paneldeki stok + öğrenilen (süresi dolmamış) cihazlar
function botStogu(d, simdi = new Date()) {
  const t = isoZaman(simdi);
  const panel = Object.values(d.cihazlar || {}).filter((c) => c.stok === "stokta");
  const vit = Object.values(d.vitrin || {}).filter((x) => x.var !== false && (x.adet ?? 1) > 0 && (!x.bitis || x.bitis > t)).map(vitrinCihaz);
  return [...panel, ...vit];
}
function vitrinListesi(d, simdi = new Date()) {
  const t = isoZaman(simdi);
  return Object.values(d.vitrin || {}).filter((x) => !x.bitis || x.bitis > t)
    .sort((a, b) => (a.var === b.var ? 0 : a.var ? -1 : 1) || a.model.localeCompare(b.model, "tr") || (a.hafiza || "").localeCompare(b.hafiza || "", "tr", { numeric: true }) || (a.fiyat || 0) - (b.fiyat || 0));
}
function yokBilgisi(d, s, simdi) {
  const t = isoZaman(simdi);
  const q = { model: s.model, hafiza: s.hafiza || "", renk: s.renk?.ad || s.renk || "", durum: s.durum || "" };
  return Object.values(d.vitrin || {}).find((x) => x.var === false && (!x.bitis || x.bitis > t) && sade(x.model) === sade(q.model)
    && (!x.hafiza || x.hafiza === q.hafiza) && (!x.renk || (q.renk && renkUyar(x.renk, q.renk))) && (!x.durum || !q.durum || x.durum === q.durum)) || null;
}
const soruOzeti = (s) => ({ model: s.model, hafiza: s.hafiza || "", renk: s.renk?.ad || "", durum: s.durum || "" });
function vitrinEslesen(d, x, simdi = new Date()) {
  const t = isoZaman(simdi);
  return Object.values(d.vitrin || {}).filter((y) => y.var !== false && (!y.bitis || y.bitis > t) && sade(y.model) === sade(x.model)
    && (!x.hafiza || y.hafiza === x.hafiza) && (!x.renk || renkUyar(y.renk, x.renk)) && (!x.durum || !y.durum || y.durum === x.durum) && (!x.pil || !y.pil || y.pil === x.pil))
    .sort((a, b) => (a.guncellendi < b.guncellendi ? 1 : -1));
}
// Yeni bir tam liste mi (son liste yüklemesinden 30 dk geçti) yoksa aynı listenin devamı mı (üst üste ekran görüntüleri)
function listeYeniMi(d, simdi = new Date()) {
  const son = Object.values(d.vitrin || {}).filter((x) => x.kaynak === "liste").reduce((a, x) => (x.guncellendi > a ? x.guncellendi : a), "");
  return !son || zamanMs(simdi) - Date.parse(son) > 30 * 60e3;
}

// ---------- serbest yazıdan cihaz bilgisi ("13 pro 128 mavi pil 89 değişen yok 32.500") ----------
function ilanFiyati(t) {
  const al = (x) => { const y = String(x).trim(); const b = y.match(/^(\d+(?:[.,]\d+)?)\s*(bin|k)$/); return b ? Math.round(parseFloat(b[1].replace(",", ".")) * 1000) : Number(y.replace(/[.,]/g, "")); };
  const etiketli = t.match(/(?:satis|fiyat|fiyati|fiyatimiz|etiket)\s*[:=]?\s*(\d+(?:[.,]\d+)?\s*(?:bin|k)\b|\d{1,3}(?:[.,]\d{3})+(?!\d)|\d{4,7}(?!\d))/);
  if (etiketli) { const n = al(etiketli[1]); if (n >= 500 && n <= 5e6) return n; }
  const hepsi = [...t.matchAll(/(?<![\d.,%])(\d+(?:[.,]\d+)?\s*(?:bin|k)\b|\d{1,3}(?:[.,]\d{3})+(?![\d])|\d{4,7}(?![\d]))/g)].map((m) => al(m[1])).filter((n) => n >= 500 && n <= 5e6);
  return hepsi.length ? hepsi[hepsi.length - 1] : 0;
}
const PARCA_SOZ = [[/on kamera/, "Ön kamera"], [/arka kamera|kamera/, "Arka kamera"], [/arka kapak|arka cam|kapak|arka/, "Arka kapak"], [/ekran|lcd/, "Ekran"], [/batarya|pil/, "Batarya"],
  [/kasa/, "Kasa"], [/soket|sarj/, "Şarj soketi"], [/hoparlor/, "Hoparlör"], [/face ?id/, "Face ID"], [/anakart/, "Anakart"]];
function degisenCoz(t) {
  if (/degisen (parca |parcasi )?yok|degisen bir sey yok|parca degisimi yok|degismemis|hic degisen|full orijinal|orijinal parca|orjinal parca|parcalari orijinal|parcalar orijinal|her sey orijinal|hepsi orijinal/.test(t)) return [];
  const bul = [];
  const ekle = (x) => { for (const [re, ad] of PARCA_SOZ) if (re.test(x)) { if (!bul.includes(ad)) bul.push(ad); return; } };
  for (const m of t.matchAll(/([a-z]+(?: [a-z]+)?)\s+(?:degismis|degisti|degisen|degistirildi|degistirilmis|degisimli|degisimi var)/g)) ekle(m[1]);
  const d2 = t.match(/degisen(?: parca| parcalar)?\s*[:=]?\s*((?:[a-z]+(?:\s*,\s*|\s+ve\s+|\s+))+)/);
  if (d2) for (const p of d2[1].split(/,|\sve\s|\s/)) if (p.trim()) ekle(p.trim());
  return bul.length ? bul : null;
}
const MARKA_SOZ = { samsung: "Samsung", galaxy: "Samsung", xiaomi: "Xiaomi", redmi: "Redmi", poco: "Poco", huawei: "Huawei", oppo: "Oppo", honor: "Honor", realme: "Realme", pixel: "Google", google: "Google", vivo: "Vivo", tecno: "Tecno", infinix: "Infinix", oneplus: "OnePlus" };
const MODEL_DUR = /^((32|64|128|256|512)(gb)?|\d+(gb|tb)|gb|tb|siyah|beyaz|mavi|yesil|mor|gri|gumus|altin|pembe|kirmizi|sari|turuncu|lacivert|krem|bej|titanyum|pil|batarya|sifir|ikinci|el|kutulu|kutusuz|temiz|geldi|satildi|fiyat|fiyati|var|yok|tl|adet|tane|x\d+|\d{4,}|%\d+|ve|ile|degisen)$/;
function androidCoz(t) {
  const k = sade(t).trim().split(/\s+/);
  const i = k.findIndex((w) => MARKA_SOZ[w]);
  if (i < 0) return null;
  const parca = [];
  for (let j = i + 1; j < k.length && parca.length < 4; j++) { if (MODEL_DUR.test(k[j])) break; if (!(parca.length === 0 && k[j] === "galaxy")) parca.push(k[j]); }
  if (!parca.length) return null;
  const marka = MARKA_SOZ[k[i]];
  const ad = parca.map((w) => (/^[a-z]\d/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
  return { marka, model: (marka === "Samsung" ? "Galaxy " : marka === "Google" ? "Pixel " : marka + " ") + ad };
}
function appleDigerCoz(t) {
  const x = sade(t);
  let m = x.match(/\bairpods?\s*(pro\s*\d?|max|\d)?/);
  if (m) return { marka: "Apple", model: ("AirPods " + (m[1] || "").replace(/pro\s*(\d)/, "Pro $1").replace(/^pro$/, "Pro").replace("max", "Max")).trim() };
  m = x.match(/\bipad\s*(air|pro|mini)?\s*(\d{1,2})?/);
  if (m) return { marka: "Apple", model: ["iPad", m[1] && m[1][0].toUpperCase() + m[1].slice(1), m[2]].filter(Boolean).join(" ") };
  m = x.match(/\b(apple )?watch\s*(ultra|se|series)?\s*(\d{1,2})?/);
  if (m && (m[1] || m[2] || m[3])) return { marka: "Apple", model: ["Apple Watch", m[2] && m[2][0].toUpperCase() + m[2].slice(1), m[3]].filter(Boolean).join(" ") };
  return null;
}
function cihazBilgisiCoz(metin) {
  const ham = String(metin || "").replace(/#\S+/g, " ");
  const t = " " + sade(ham).replace(/['’`]/g, "").replace(/[^a-z0-9%.,+\n ]/g, " ").replace(/[ \t]+/g, " ") + " ";
  const fiyat = ilanFiyati(t);
  const pm = t.match(/%\s?(\d{2,3})(?!\d)/) || t.match(/(?:pil|batarya|saglik|sagligi|kondisyon)\s*(?:sagligi\s*)?[:=]?\s*%?\s?(\d{2,3})(?![\d.,])/) || t.match(/(?<![\d.,])(\d{2,3})\s*(?:pil|batarya|saglik)/);
  const pilN = pm ? Number(pm[1]) : 0;
  const am = t.match(/(?<![\d.,])(\d{1,3})\s*(?:adet|tane|ad\b|pcs)/) || t.match(/\bx\s?(\d{1,3})\b/);
  const kozmetik = /kusursuz|sifir gibi|yeni gibi|jilet|hatasiz/.test(t) ? 10 : /mukemmel/.test(t) ? 9.5 : /cok temiz|tertemiz/.test(t) ? 9
    : /hafif iz|ufak iz|minik iz|az iz/.test(t) ? 8 : /kullanim izi|izli/.test(t) ? 7.5 : /cizik/.test(t) ? 7 : / temiz /.test(t) ? 8.5 : null;
  const kutu = /kutusuz/.test(t) ? false : /kutulu|kutusu var|kutu fatura|full kutu|fullkutu|kutusuyla/.test(t) ? true : null;
  // fiyat, pil ve adet sayılarını çıkar; geri kalanı model/hafıza/renk/durum için
  const k = t.replace(/(?<![\d])\d+(?:[.,]\d+)?\s*(?:bin|k)\b/g, " ").replace(/(?<![\d])\d{1,3}(?:[.,]\d{3})+(?![\d])/g, " ").replace(/(?<![\d])\d{4,7}(?![\d])/g, " ")
    .replace(/%\s?\d{2,3}/g, " ").replace(/(pil|batarya|saglik|sagligi)\s*[:=]?\s*\d{2,3}/g, " $1 ").replace(/(?<![\d])\d{2,3}\s*(pil|batarya)/g, " $1 ").replace(/\d{1,3}\s*(adet|tane)/g, " ")
    .replace(/sifir gibi|yeni gibi/g, " ").replace(/yeni geldi/g, " geldi ").replace(/\b(\d{2})\s?pm\b/g, "$1 pro max").replace(/\b(\d{2})\s?p\b/g, "$1 pro");
  const diger = appleDigerCoz(k);
  const q = soruCoz(diger ? k.replace(/airpods?|ipad|watch/g, " ").replace(/\b\d{1,2}\b(?!\s?(gb|tb))/g, " ") : k);
  let model = diger ? null : q.model, marka = model ? "Apple" : "";
  if (!model && diger) ({ model, marka } = diger);
  if (!model) { const a = androidCoz(k); if (a) ({ model, marka } = a); }
  return { model: model || null, marka, hafiza: q.hafiza || "", renk: q.renk ? (q.model ? q.renk.ad : q.renk.halk) : "", durum: q.durum || "",
    pil: pilN >= 50 && pilN <= 100 ? pilN : null, fiyat, adet: am ? Number(am[1]) : null, degisen: degisenCoz(t), kozmetik, kutu };
}
// Instagram ilanı / gönderi açıklaması → cihaz (satıldıysa yok sayılır)
function ilanCoz(metin) {
  const t = String(metin || "");
  if (/sat[ıi]ld[ıi]|sold|rezerve|kapora al[ıi]nd[ıi]/i.test(t)) return null;
  const k = cihazBilgisiCoz(t.slice(0, 800));
  return k.model ? k : null;
}

// ---------- ekipten gelen mesaj: komut mu, müşteri sorusunun cevabı mı ----------
const KOMUT_SOZ = {
  satildi: /(^| )(satildi|sattik|sattim|satti|satis yapildi|satildi gitti)( |$)/,
  bitti: /(^| )(bitti|kalmadi|tukendi|yok artik|stokta yok|elimizde yok)( |$)/,
  geldi: /(^| )(geldi|geldiler|eklendi|ekle|ekledim|aldik|aldim|girdi|stoga ekle|stoga girdi)( |$)/,
  fiyat: /(^| )(fiyat|fiyati|fiyatini|fiyat guncelle|indirim|zam|oldu)( |$)/,
};
const YANIT_BAS = /^(!|var|evet|mevcut|stokta|elimizde var|bizde var|yok|yoktur|hayir|maalesef|kalmadi|bitti|tukendi|mevcut degil|tabi|tabii)( |$)/;
function ekipKomutuCoz(metin) {
  const ham = String(metin || "").trim();
  const km = ham.match(/^\s*#\s?(\d{1,6})\b/);
  const kod = km ? Number(km[1]) : null;
  const govde = km ? ham.slice(km[0].length).trim() : ham;
  const t = " " + sade(govde).replace(/['’`]/g, "").replace(/[^a-z0-9%.,!\n ]/g, " ").replace(/[ \t]+/g, " ") + " ";
  const tek = t.replace(/\s+/g, " ").trim();
  const kayit = cihazBilgisiCoz(govde);
  const sonuc = (tur, ek = {}) => ({ tur, kod, kayit, govde, ...ek });
  if (/^(yardim|komut|komutlar|nasil|menu|help|\?)$/.test(tek)) return sonuc("yardim");
  if (/^(stok|stoklar|stogum|liste|listem|vitrin|neler var|ne var|stokta ne var|elimizde ne var|stok listesi)$/.test(tek)) return sonuc("stok");
  if (/^(bekleyen|bekleyenler|sorular|bekleyen sorular|cevapsiz)$/.test(tek)) return sonuc("bekleyen");
  if (/^(instagram|insta|instagrami oku|instagram guncelle|instagrami guncelle)$/.test(tek)) return sonuc("instagram");
  if (/^(stogu sifirla|stok sifirla|sifirla|listeyi sil|listeyi temizle|hepsini sil|vitrini temizle)( onay| onayliyorum| evet)?$/.test(tek)) return sonuc("sifirla", { onay: / (onay|onayliyorum|evet)$/.test(tek) });
  if (/^\s*!/.test(govde)) return sonuc("cevap", { aynen: true });
  const satirlar = govde.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  if (satirlar.length >= 2) {
    const kayitlar = satirlar.map(cihazBilgisiCoz).filter((x) => x.model);
    if (kayitlar.length >= 2) return sonuc(KOMUT_SOZ.satildi.test(t) ? "satildi" : "geldi", { kayitlar, komutKelimesi: true });
  }
  const yanitBas = YANIT_BAS.test(tek);
  if (KOMUT_SOZ.satildi.test(t) && !/^(yok|hayir|maalesef)/.test(tek)) return sonuc("satildi", { komutKelimesi: true });
  if (KOMUT_SOZ.geldi.test(t)) return sonuc("geldi", { komutKelimesi: true });
  if (KOMUT_SOZ.fiyat.test(t) && kayit.model && kayit.fiyat && !yanitBas) return sonuc("fiyat", { komutKelimesi: true });
  if (KOMUT_SOZ.bitti.test(t) && kayit.model && !yanitBas) return sonuc("bitti", { komutKelimesi: true });
  if (yanitBas || kod != null) return sonuc("cevap");
  if (kayit.model && kayit.fiyat) return sonuc("geldi", { komutKelimesi: false });
  if (kayit.fiyat && !kayit.model) return sonuc("cevap");
  return sonuc("bilinmiyor");
}
// Ekibin cevabı: var / yok / serbest; birden fazla seçenek varsa her biri ayrı cihaz
function ekipCevabiCoz(metin, soru = null) {
  const ham = String(metin || "").replace(/^\s*#\s?\d+\s*/, "").trim();
  const aynen = /^\s*!/.test(ham);
  const temiz = ham.replace(/^\s*!\s*/, "");
  const t = " " + sade(temiz).replace(/[^a-z0-9%., ]/g, " ").replace(/\s+/g, " ") + " ";
  if (aynen) return { var: null, aynen: true, metin: temiz, kayitlar: [] };
  const basVar = /^ (var|evet|mevcut|stokta|elimizde var|bizde var|tabi|tabii)\b/.test(t);
  const basYok = /^ (yok|yoktur|kalmadi|bitti|tukendi|elimizde yok|maalesef|hayir|mevcut degil|stokta yok|satildi)\b/.test(t);
  // "değişen yok", "çizik yok" gibi ifadeler cihazın yokluğu değildir
  const sonYok = /(?<!degisen|degisen parca|parca|parcasi|cizik|sorun|kusur|hasar|kutusu|kutu|garanti|iz|problem|eksik|ariza)\s(yok|kalmadi|bitti|tukendi|mevcut degil)\s*$/.test(t.trimEnd());
  const yok = basYok || (!basVar && sonYok);
  const parcalar = temiz.split(/\n|;|,(?=\s|[A-Za-zÇĞİÖŞÜçğıöşü])|\s\/\s|\s+ayr[ıi]ca\s+/).map((x) => x.trim()).filter(Boolean);
  const metinler = []; let birikim = "";
  for (const p of parcalar) { birikim = (birikim + " " + p).trim(); if (ilanFiyati(" " + sade(p) + " ")) { metinler.push(birikim); birikim = ""; } }
  if (birikim) { if (metinler.length) metinler[metinler.length - 1] += " " + birikim; else metinler.push(birikim); }
  const kayitlar = metinler.map(cihazBilgisiCoz);
  const varMi = yok ? false : basVar || /^ (olur|tamam)\b/.test(t) || kayitlar.some((k) => k.fiyat) ? true : null;
  return { var: varMi, aynen: false, metin: temiz, kayitlar };
}
function efendimli(metin) {
  const m = String(metin || "").trim();
  if (!m || /efendim/i.test(m)) return m;
  if (/^(merhaba|merhabalar|selam|selamlar|iyi gunler|iyi aksamlar|gunaydin)\b/.test(sade(m))) return m.replace(/^([A-Za-zÇĞİÖŞÜçğıöşü]+)/, "$1 efendim");
  return "Efendim, " + m;
}
const kanalKisi = (m) => [KANALLAR[m.kanal]?.ad, m.ad, m.kullanici ? "@" + m.kullanici : "", m.telefon ? telefonGoster(m.telefon) : ""].filter(Boolean).join(" · ");
const soruYaz = (q) => (q?.model ? [q.model, q.hafiza, q.renk ? String(q.renk).split(" (")[0] : "", q.durum ? DURUMLAR[q.durum]?.toLocaleLowerCase("tr") : ""].filter(Boolean).join(" ") : "");
// Ekibin WhatsApp'ına giden soru
function ekipSoruMetni(d, m) {
  const e = m.ekip || {};
  const sube = Object.keys(d.subeler).length > 1 ? d.subeler[m.subeId]?.ad : "";
  const stok = e.tur === "stok";
  return [`🔔 *#${e.no} · ${stok ? "Müşteri soruyor" : e.neden || m.neden || "Müşteri mesajı"}*${sube ? " · " + sube : ""}`, kanalKisi(m), `“${String(m.metin).slice(0, 400)}”`,
    stok && e.soru?.model ? `🔎 ${soruYaz(e.soru)}` : "",
    stok ? "↩️ Bu mesajı *Yanıtla* deyip yazın, müşteriye ben iletirim:\n*var 32500* · *yok* · *var mavi pil 89 değişen yok 32500*" : "↩️ *Yanıtla* deyip cevabınızı yazın, müşteriye iletirim."].filter(Boolean).join("\n");
}
// 24 saatlik pencere kapalıysa onaylı şablonla gönderim: {{1}} numara, {{2}} soru (tek satır)
const ekipSablonParametreleri = (d, m) => [String(m.ekip?.no || ""), `${kanalKisi(m)}: ${String(m.metin).replace(/\s+/g, " ").slice(0, 300)}${m.ekip?.soru?.model ? " (" + soruYaz(m.ekip.soru) + ")" : ""}`];
function ekipYardimMetni() {
  return ["🤖 *Komutlar* (bu numaraya yazın)",
    "📦 *geldi 13 pro 128 mavi pil 89 32500* → stoğa ekler",
    "✅ *satıldı 13 pro mavi* → stoktan düşer",
    "❌ *14 pro bitti* → soranlara “yok” der",
    "💰 *fiyat 13 pro 128 31500* → fiyatı değiştirir",
    "📋 *stok* → bildiğim liste · *bekleyen* → cevap bekleyen sorular",
    "📸 Stok ekranının *fotoğrafını* ya da *Excel / PDF* listesini atın → hepsini okurum",
    "↩️ Müşteri sorusunu *Yanıtla* deyip yazın: *var 32500* · *yok* · başına *!* koyarsanız aynen iletirim"].join("\n");
}
function vitrinOzetMetni(d, simdi = new Date()) {
  const l = vitrinListesi(d, simdi);
  const varlar = l.filter((x) => x.var !== false && (x.adet ?? 1) > 0), yoklar = l.filter((x) => x.var === false);
  if (!l.length) return "📋 Botun stoğu boş. Stok ekranının fotoğrafını ya da Excel listesini atın, ya da *geldi 13 pro 128 mavi 32500* yazın.";
  const satir = (x) => `• ${[x.model, x.hafiza, renkSade(x.renk) ? String(x.renk).split(" (")[0] : "", x.durum === "sifir" ? "sıfır" : "", x.pil ? "%" + x.pil : ""].filter(Boolean).join(" ")}${x.fiyat ? " — " + tl(x.fiyat) : ""}${(x.adet || 1) > 1 ? ` ×${x.adet}` : ""}`;
  return [`📋 *Botun bildiği stok* · ${varlar.reduce((a, x) => a + (x.adet || 1), 0)} cihaz`, ...varlar.slice(0, 30).map(satir),
    varlar.length > 30 ? `… ve ${varlar.length - 30} kayıt daha (tam liste panelde)` : "",
    yoklar.length ? `❌ Yok: ${yoklar.slice(0, 8).map((x) => [x.model, x.hafiza].filter(Boolean).join(" ")).join(", ")}` : ""].filter(Boolean).join("\n");
}
function bekleyenSorular(d) { return (d.mesajlar || []).filter((m) => m.ekip && m.durum === "bekliyor"); }
function bekleyenMetni(d) {
  const l = bekleyenSorular(d);
  if (!l.length) return "✅ Cevap bekleyen müşteri sorusu yok.";
  return [`⏳ *Cevap bekleyen ${l.length} soru*`, ...l.slice(-10).map((m) => `#${m.ekip.no} · ${kanalKisi(m)} · “${String(m.metin).slice(0, 80)}”`), "Cevaplamak için: *#numara var 32500* ya da *#numara yok*"].join("\n");
}
function listeOnayMetni(kayitlar, { degistir = false } = {}) {
  if (!kayitlar.length) return "Listede cihaz bulamadım 🙏 Stok ekranının net bir fotoğrafını, Excel (.xlsx) ya da PDF listesini atabilirsiniz.";
  const n = kayitlar.reduce((a, x) => a + (x.adet || 1), 0);
  return [`✅ ${n} cihaz okudum, botun stoğuna yazdım${degistir ? " (önceki liste yenisiyle değişti)" : " (listeye eklendi)"}.`,
    ...kayitlar.slice(0, 12).map((x) => `• ${[x.model, x.hafiza, x.renk ? String(x.renk).split(" (")[0] : "", x.pil ? "%" + x.pil : ""].filter(Boolean).join(" ")}${x.fiyat ? " — " + tl(x.fiyat) : " — fiyat yok"}${(x.adet || 1) > 1 ? ` ×${x.adet}` : ""}`),
    kayitlar.length > 12 ? `… ve ${kayitlar.length - 12} satır daha` : "", "Yanlış varsa düzeltin: *fiyat 13 pro 128 31500* · *satıldı …* · *stok*"].filter(Boolean).join("\n");
}

// Ekip mesajının planı: sunucu (ve deneme sayfası) bu planı uygular
// { is: "cevap" | "olay" | "yanit" | "instagram", olaylar?, yanit, ... }
function ekipMesaji(d, { metin, baglam = "", telefon = "" }, simdi = new Date()) {
  const uye = ekipUyesi(d, telefon);
  const kim = uye ? adHitap({ ad: uye.ad, hitap: uye.hitap }) : "Ekip";
  const k = ekipKomutuCoz(metin);
  const yanit = (x) => ({ is: "yanit", yanit: x });
  const tum = d.mesajlar || [];
  let hedef = null;
  if (k.kod != null) { hedef = tum.find((m) => m.ekip?.no === k.kod); if (!hedef) return yanit(`#${k.kod} numaralı bir müşteri sorusu bulamadım 🤔`); }
  else if (baglam) hedef = tum.find((m) => m.ekip?.mesajIdleri?.includes(baglam)) || null;
  if (hedef && hedef.durum !== "bekliyor") return yanit(`#${hedef.ekip.no} zaten cevaplandı${hedef.yanit?.kim ? ` (${hedef.yanit.kim})` : ""} ✅`);
  if (!hedef && !k.komutKelimesi && ["cevap", "geldi", "bilinmiyor"].includes(k.tur)) {
    const yakin = bekleyenSorular(d).filter((m) => zamanMs(simdi) - Date.parse(m.t) < 6 * 3600e3);
    const ayniModel = k.kayit.model ? yakin.filter((m) => m.ekip.soru?.model && sade(m.ekip.soru.model) === sade(k.kayit.model)) : [];
    if (ayniModel.length === 1) hedef = ayniModel[0];
    else if (ayniModel.length > 1) hedef = ayniModel[ayniModel.length - 1];
    else if ((k.tur === "cevap" || k.aynen) && !k.kayit.model) {
      if (yakin.length === 1) hedef = yakin[0];
      else if (yakin.length > 1) return yanit(`Cevap bekleyen ${yakin.length} soru var 🙏 Hangisine cevap verdiğinizi anlamam için soru mesajını *Yanıtla* deyip yazın ya da başına numarasını ekleyin, örn: *#${yakin[yakin.length - 1].ekip.no} var 32500*`);
      else if (k.tur === "cevap") return yanit("Şu an cevap bekleyen müşteri sorusu yok 👍\n\n" + ekipYardimMetni());
    }
  }
  if (hedef) return ekipCevabiPlani(d, hedef, k.govde, { kim, uye }, simdi);

  const ek = { kim, subeId: uye?.subeId || "" };
  const liste = (k.kayitlar || [k.kayit]).filter((x) => x.model);
  const anlamadim = "Anlayamadım 🙏 Örnekler:\n*geldi 13 pro 128 mavi pil 89 32500*\n*satıldı 13 pro mavi*\n*stok* · *yardım*";
  const ozet = (x) => [x.model, x.hafiza, x.renk ? String(x.renk).split(" (")[0] : "", x.durum === "sifir" ? "sıfır" : ""].filter(Boolean).join(" ");
  let tur = k.tur;
  if (tur === "satildi" && !liste.length) return ekipMesaji(d, { metin: "yok " + k.govde, baglam, telefon }, simdi);
  if (tur === "cevap" && liste.length) tur = /^ ?(yok|yoktur|hayir|maalesef|kalmadi|bitti|tukendi)/.test(" " + sade(k.govde)) ? "bitti" : k.kayit.fiyat ? "geldi" : "bilinmiyor";
  switch (tur) {
    case "yardim": return yanit(ekipYardimMetni());
    case "stok": return yanit(vitrinOzetMetni(d, simdi));
    case "bekleyen": return yanit(bekleyenMetni(d));
    case "instagram": return { is: "instagram", yanit: "" };
    case "sifirla":
      return k.onay ? { is: "olay", olaylar: [{ tip: "vitrin.sil", veri: { hepsi: true } }], yanit: "🗑️ Botun stoğu temizlendi. Yeni listeyi atabilirsiniz." }
        : yanit("Botun bütün stoğu silinsin mi? Onaylıyorsanız *sıfırla onay* yazın.");
    case "geldi": {
      if (!liste.length) return yanit(anlamadim);
      const kayitlar = liste.map((x) => ({ ...x, adet: x.adet || 1, ...ek }));
      return { is: "olay", olaylar: [{ tip: "vitrin.liste", veri: { kaynak: "komut", kayitlar } }],
        yanit: `✅ Stoğa ekledim:\n${kayitlar.map((x) => vitrinSatiri(vitrinCihaz(x), { adet: true })).join("\n")}${kayitlar.some((x) => !x.fiyat) ? "\n⚠️ Fiyat yazmadınız; müşteriye fiyatsız söylerim. Eklemek için: *fiyat 13 pro 128 32500*" : ""}` };
    }
    case "satildi": {
      if (!liste.length) return yanit(anlamadim);
      const kalan = {}, olaylar = [], dusen = [], bulunamayan = [];
      for (const x of liste) {
        const es = vitrinEslesen(d, x, simdi).find((y) => (kalan[y.id] ?? (y.adet || 1)) > 0);
        if (es) { kalan[es.id] = (kalan[es.id] ?? (es.adet || 1)) - 1; olaylar.push({ tip: "vitrin.dus", veri: { id: es.id } }); dusen.push(es); } else bulunamayan.push(x);
      }
      const ust = dusen.length ? `✅ Stoktan düştüm:\n${dusen.map((x) => `• ${ozet(x)}${x.fiyat ? " — " + tl(x.fiyat) : ""}${kalan[x.id] > 0 ? ` (kalan ${kalan[x.id]})` : ""}`).join("\n")}` : "";
      const alt = bulunamayan.length ? `🤔 Botun stoğunda bulamadım: ${bulunamayan.map(ozet).join(", ")}. *stok* yazıp listeye bakabilirsiniz.` : "";
      return olaylar.length ? { is: "olay", olaylar, yanit: [ust, alt].filter(Boolean).join("\n\n") } : yanit(alt);
    }
    case "bitti": {
      if (!liste.length) return yanit(anlamadim);
      const olaylar = [];
      for (const x of liste) {
        const ids = vitrinEslesen(d, x, simdi).map((y) => y.id);
        if (ids.length) olaylar.push({ tip: "vitrin.sil", veri: { ids } });
        olaylar.push({ tip: "vitrin.kaydet", veri: { kayit: { model: x.model, marka: x.marka, hafiza: x.hafiza, renk: x.renk, durum: x.durum, var: false, kaynak: "komut", ...ek, bitis: new Date(zamanMs(simdi) + 72 * 3600e3).toISOString() } } });
      }
      return { is: "olay", olaylar, yanit: `❌ Tamam, soranlara ${liste.map(ozet).join(", ")} için “şu an yok” diyeceğim (3 gün ya da *geldi* yazılana kadar).` };
    }
    case "fiyat": {
      const es = vitrinEslesen(d, { ...k.kayit, pil: null }, simdi).slice(0, 5);
      if (!es.length) return yanit(`🤔 Botun stoğunda ${ozet(k.kayit)} bulamadım. Eklemek için: *geldi ${ozet(k.kayit).toLocaleLowerCase("tr")} ${k.kayit.fiyat}*`);
      return { is: "olay", olaylar: es.map((x) => ({ tip: "vitrin.kaydet", veri: { kayit: { id: x.id, fiyat: k.kayit.fiyat } } })), yanit: `💰 Fiyat güncellendi: ${es.map((x) => `${ozet(x)} → ${tl(k.kayit.fiyat)}`).join(", ")}` };
    }
    default: return yanit(anlamadim);
  }
}
function ekipCevabiPlani(d, m, metin, { kim, uye }, simdi) {
  const bot = botAyar(d);
  const c = ekipCevabiCoz(metin, m.ekip.soru);
  const soru = m.ekip.soru || {};
  const subeId = m.subeId || uye?.subeId || "";
  const bitis = new Date(zamanMs(simdi) + Math.max(1, Number(bot.ogrenmeSaat) || 24) * 3600e3).toISOString();
  const istenen = soruYaz(soru);
  let musteri = "", ogren = [];
  if (m.ekip.tur === "stok" && c.var !== null && (soru.model || c.kayitlar.some((x) => x.model))) {
    const tekli = c.kayitlar.length <= 1;
    const cihazlar = c.kayitlar.filter((x) => c.var || x.fiyat).map((x) => {
      const ayniModel = !x.model || sade(x.model) === sade(soru.model || "");
      const model = x.model || soru.model;
      return { model, marka: x.marka || "", hafiza: x.hafiza || (tekli && ayniModel ? soru.hafiza : ""), renk: renkNormal(modelBilgi(model), x.renk || (tekli && ayniModel ? soru.renk : "")),
        durum: x.durum || (ayniModel ? soru.durum : ""), pil: x.pil, kozmetik: x.kozmetik, degisen: x.degisen, kutu: x.kutu, fiyat: x.fiyat, adet: x.adet || 1, var: true, subeId, bitis };
    }).filter((x) => x.model);
    if (c.var) {
      if (!cihazlar.length && soru.model) cihazlar.push({ ...soru, var: true, subeId, bitis, fiyat: 0, adet: 1 });
      ogren = cihazlar;
      musteri = `Merhabalar efendim 😊 Evet, mevcut:\n${cihazlar.map((x) => vitrinSatiri(vitrinCihaz(x))).join("\n")}`;
      if (!cihazlar.some((x) => x.fiyat)) musteri += "\n\nFiyat ve detay için yazabilir ya da mağazamıza uğrayabilirsiniz efendim 🙏";
    } else {
      if (soru.model) ogren.push({ model: soru.model, hafiza: soru.hafiza, renk: soru.renk, durum: soru.durum, var: false, subeId, bitis });
      ogren.push(...cihazlar);
      musteri = `Merhabalar efendim, ${istenen || "sorduğunuz cihaz"} şu an elimizde yok 🙏${cihazlar.length ? `\n\nAma şu seçeneklerimiz mevcut:\n${cihazlar.map((x) => vitrinSatiri(vitrinCihaz(x))).join("\n")}` : " Benzer bir model isterseniz yazabilirsiniz."}`;
    }
  } else musteri = efendimli(c.metin);
  if (!musteri) return { is: "yanit", yanit: "Cevap boş 🙏" };
  const onizleme = musteri.length > 220 ? musteri.slice(0, 220) + "…" : musteri;
  return { is: "cevap", mesajId: m.id, no: m.ekip.no, musteri, ogren, ham: c.metin, kim, serbest: !ogren.length && !c.aynen,
    yanit: `✅ #${m.ekip.no} müşteriye gönderildi${ogren.length ? ` · ${bot.ogrenmeSaat} saat boyunca bunu sorana ben cevap veririm` : ""}:\n“${onizleme}”` };
}

// Müşteri mesajının planı: cevap ver, "bakıp dönüyorum" de ve ekibe sor, ya da panele bırak
const TAKIP_SORUSU = /(fiyat|kac para|kaca|ne kadar|var mi|varmi|mevcut mu|renk|kac gb|hangi gb|pil|batarya|sifir mi|ikinci el mi|degisen|kozmetik|durumu|kac tane|baska|diger)/;
function baglamliMetin(d, m, simdi = new Date()) {
  if (soruCoz(m.metin).model || !TAKIP_SORUSU.test(sade(m.metin))) return m.metin;
  const kim = (x) => x.kanal === m.kanal && ((m.telefon && telefonDuzenle(x.telefon) === telefonDuzenle(m.telefon)) || (m.hedef && x.hedef === m.hedef));
  const once = (d.mesajlar || []).filter((x) => kim(x) && zamanMs(simdi) - Date.parse(x.t) < 20 * 60e3).reverse().find((x) => soruCoz(x.metin).model);
  if (!once) return m.metin;
  const q = soruCoz(once.metin);
  return [q.model, q.hafiza, m.metin].filter(Boolean).join(" ");
}
// Müşterinin son 30 dakikada sorduğu cihaz ("fiyatı ne", "pili kaç" gibi devam soruları için)
function baglamBul(d, m, simdi = new Date()) {
  const once = kisiMesajlari(d, m, simdi, 0.5).reverse();
  for (const x of once) { const q = soruCoz(x.metin); if (q.model) return { model: q.model, hafiza: q.hafiza || null }; }
  return null;
}
function musteriMesaji(d, m, simdi = new Date()) {
  const bot = botAyar(d);
  const ilk = kisiMesajlari(d, m, simdi).length === 0;
  const r = m.metinDisi ? { tur: "devret", neden: "Fotoğraf, ses ya da dosya", metin: "", cihazlar: [] } : musteriCevabi(d, m.metin, { subeId: m.subeId, simdi, ilk, baglam: baglamBul(d, m, simdi) });
  const kisiler = ekipListesi(d, m.subeId);
  let ekibe = kisiler.length > 0 && (r.tur === "ekibe" ? bot.ekibeSor !== false : r.tur === "devret" && bot.devretEkibe !== false);
  // Aynı müşterinin aynı cihaz sorusu zaten ekipte bekliyorsa ikinci kez sorulmaz ve "bakıp dönüyorum" tekrarlanmaz
  if (r.tur === "ekibe" && r.soru?.model) {
    const ayniKisi = (x) => x.kanal === m.kanal && ((m.telefon && telefonDuzenle(x.telefon) === telefonDuzenle(m.telefon)) || (m.hedef && x.hedef === m.hedef));
    const bekleyen = bekleyenSorular(d).find((x) => ayniKisi(x) && x.ekip.tur === "stok" && x.ekip.soru?.model === r.soru.model && zamanMs(simdi) - Date.parse(x.t) < 30 * 60e3);
    if (bekleyen) return { r, cevap: "", bekletme: "", ekibe: null, neden: `Aynı soru ekipte bekliyor (#${bekleyen.ekip.no})`, kisiler: [] };
  }
  if (r.tur === "devret") return devretPlani(d, m, r, simdi);
  const cevapMetni = r.tur === "cevap" ? r.metin : "";
  return {
    r, cevap: cevapMetni,
    // "bakıp dönüyorum" yalnızca stok sorusunda
    bekletme: r.tur === "ekibe" ? r.bekletme : "",
    ekibe: ekibe ? { tur: "stok", soru: r.soru || null, neden: "Stok sorusu" } : null,
    neden: r.tur === "cevap" ? "" : ekibe ? "Stok ekibe soruldu" : "Stokta mı bilinmiyor (ekip numarası yok)",
    kisiler: ekibe ? kisiler : [],
  };
}
// Aynı müşterinin son X saatteki mesajları
function kisiMesajlari(d, m, simdi = new Date(), saat = 24) {
  const ayni = (x) => x.kanal === m.kanal && ((m.telefon && telefonDuzenle(x.telefon) === telefonDuzenle(m.telefon)) || (m.hedef && x.hedef === m.hedef));
  return (d.mesajlar || []).filter((x) => ayni(x) && zamanMs(simdi) - Date.parse(x.t) < saat * 3600e3);
}
// Panele düşen mesajın planı: ekibe iletilir; müşteriye 1. kez teşekkür, 2. kez "ilettim", 3. kez son bilgi, sonrasında mesaj gitmez
function devretPlani(d, m, r, simdi = new Date()) {
  const bot = botAyar(d);
  const kisiler = ekipListesi(d, m.subeId);
  const ekibe = kisiler.length > 0 && bot.devretEkibe !== false;
  const kac = kisiMesajlari(d, m, simdi).filter((x) => x.neden && !/^Stok|^Stokta|Aynı soru ekipte|bot sessiz/.test(x.neden)).length + 1;
  const bilgi = kac === 1 ? r.bilgi || BOT_METIN.panelIlk : kac === 2 ? BOT_METIN.panelTekrar : kac === 3 ? BOT_METIN.panelSon : "";
  const neden = ekibe ? `${r.neden} · ekibe iletildi` : r.neden;
  return { r, cevap: "", bekletme: bilgi, ekibe: ekibe ? { tur: "devret", soru: null, neden: r.neden } : null, neden: kac > 1 ? `${neden} (${kac}. kez)` : neden, kisiler: ekibe ? kisiler : [] };
}

// =====================================================================
//  Yapay zekâ cevabı: kural botu önce cevaplar; yapay zekâ yalnızca kural botunun anlamadığı mesajlara girer
//  Sunucu Claude API'ye, canlı deneme sayfası Claude'a (artifact) aynı talimat ve içerikle sorar.
//  Cevap kodla denetlenir: listede olmayan tutar, stokta olmayan model ya da verilemeyecek söz varsa
//  gönderilmez, kural botunun cevabı kullanılır.
// =====================================================================
function yzStokSatiri(c) {
  const p = [c.hafiza];
  if (DURUMLAR[c.durum]) p.push(DURUMLAR[c.durum].toLocaleLowerCase("tr"));
  if (c.durum === "sifir") p.push(!c.marka || c.marka === "Apple" ? "Apple garantili" : "garantili");
  else {
    if (c.kozmetik != null) p.push(kozmetikSoz(c.kozmetik));
    if (c.pil != null) p.push(`pil %${c.pil}`);
    if (Array.isArray(c.degisen) && c.degisen.length) p.push(`değişen: ${c.degisen.join(", ").toLocaleLowerCase("tr")}`);
  }
  if (c.kutu) p.push("kutulu");
  if (c.kayit && c.kayit !== "tr" && KAYIT[c.kayit]) p.push(KAYIT[c.kayit].toLocaleLowerCase("tr"));
  const ad = c.marka && c.marka !== "Apple" && !sade(c.model).startsWith(sade(c.marka)) ? `${c.marka} ${c.model}` : c.model;
  const bilgi = p.filter(Boolean).join(" · ");
  return `${ad}${c.renk ? " " + c.renk : ""}${bilgi ? " · " + bilgi : ""}${c.etiket ? ` — ${tl(c.etiket)}` : " — fiyat bilinmiyor"}${(c.adet || 1) > 1 ? ` (${c.adet} adet)` : ""}`;
}
// Yapay zekâya giden stok: yalnızca satış bilgisi (alış fiyatı, IMEI, müşteri bilgisi gitmez)
function yzStok(d, simdi = new Date()) {
  const subeAd = (id) => d.subeler?.[id]?.ad || "";
  const cihazlar = botStogu(d, simdi).sort((a, b) => subeAd(a.subeId).localeCompare(subeAd(b.subeId), "tr") || a.model.localeCompare(b.model, "tr", { numeric: true }) || (a.etiket || 0) - (b.etiket || 0)).slice(0, 300);
  const urunler = Object.values(d.urunler || {}).filter((u) => u.aktif !== false && u.satis > 0 && urunToplamStok(u) > 0).slice(0, 60);
  const yok = Object.values(d.vitrin || {}).filter((x) => x.var === false && (!x.bitis || x.bitis > isoZaman(simdi))).slice(0, 40);
  const metin = [
    ...cihazlar.map((c) => `${subeAd(c.subeId) || "Tüm şubeler"} | ${yzStokSatiri(c)}`),
    ...urunler.map((u) => `Aksesuar | ${u.ad} — ${tl(u.satis)}`),
    ...yok.map((x) => `YOK (ekip söyledi) | ${[x.model, x.hafiza, x.renk].filter(Boolean).join(" ")}`),
  ].join("\n") || "(liste boş)";
  const fiyatlar = new Set([...cihazlar.map((c) => Math.round(c.etiket || 0)), ...urunler.map((u) => Math.round(u.satis || 0))].filter((x) => x > 0));
  const modelFiyat = new Map();
  for (const c of cihazlar) if (c.etiket > 0) { const k = sade(c.model); if (!modelFiyat.has(k)) modelFiyat.set(k, new Set()); modelFiyat.get(k).add(Math.round(c.etiket)); }
  return { metin, fiyatlar, modelFiyat, modeller: new Set(cihazlar.map((c) => sade(c.model))) };
}
// Kural botu bu mesajı anlamadıysa yapay zekâya sorulur (stok, taksit, konum gibi sorular kural botunda kalır)
// Her müşteri mesajı yapay zekâya sorulur (fotoğraf/ses hariç); kural botu yedektir ve cevabı denetler
const yzSorulsunMu = (plan) => !!plan && plan.r?.neden !== "Fotoğraf, ses ya da dosya";
// Yapay zekânın talimatı: dükkânın kendi kural metni (skill) olduğu gibi + bu dükkânın güncel bilgileri + çıktı biçimi.
// Stok ayrı bir blokta (yzStokMetni) gider: talimat ve stok değişmedikçe API önbelleğinden ucuza okunur.
// Talimat her hat için aynıdır (önbellek tek kopya); mesajın geldiği hat içerikte ("HAT:") yazar.
function yzTalimati(d) {
  const subeler = Object.values(d.subeler || {}).filter((s) => s.aktif !== false);
  const servis = servisSubesi(d);
  const bot = botAyar(d);
  const ta = taksitAyar(d);
  const magaza = d.ayar?.magaza?.ad || "mağazamız";
  const ad = String(bot.asistanAdi || "").trim();
  // Dükkânın kendi kuralları (Ayarlar › Mesaj asistanı) yoksa varsayılan kurallar; varsayılanda mağaza ve asistan adı uyarlanır
  const kendi = String(bot.kurallar || "").trim();
  let kurallar = kendi || SKILL_KURALLARI;
  if (!kendi && magaza !== "Bizim Telefoncu") kurallar = kurallar.split("Bizim Telefoncu").join(magaza);
  if (!kendi && ad && ad !== "Selin") kurallar = kurallar.split("Selin").join(ad);
  return `Sen ${ilgiEki(magaza)} (${subeler.map((s) => s.ad).join(" ve ")}) WhatsApp hattısın. Müşteriye yalnızca mağazanın göndereceği mesajı yazarsın; açıklama ya da giriş cümlesi yazmazsın. Mağazanın kuralları aşağıda, olduğu gibi:

${kurallar}

## Bu dükkânın güncel bilgileri (yukarıdakilerle çelişirse bunlar geçerli)
- Mesajın hangi numaraya geldiği her mesajda “HAT” satırında yazar (yukarıdaki “Hangi numara” bölümü yerine bu geçerlidir). Bir şube adı yazıyorsa önce o şubenin stoğundan cevap ver. “ortak” yazıyorsa numara bütün mağazaların ortak hattıdır: cihazları mağazaların hepsinden birlikte göster ve her cihazın hangi mağazada olduğunu yaz (ör. “📍 *Pendik mağazamızda:*” başlığıyla); konum, takas ve cihaz alımında bütün mağazaların künyesini ver (müşteri bir mağaza ya da semt belirtirse önce onunkini); telefon sorulursa bütün numaraları yaz; “bu şube / diğer şube” ayrımı yapma.
- Şube künyeleri (adres, saat, harita, telefon):
${subeler.map((s) => subeKunyesi(s)).join("\n\n")}
- “Kalıcı kurallar” bölümü üstteki bölümlerle çelişirse “Kalıcı kurallar” geçerlidir (ör. pazarlıkta panele düşürmeden oradaki cevabı yaz).
- Taksit: kredi kartına ${ta.secenekler.join(", ")} taksit; vade farkı aylık ${yuzde(ta.oran)} × taksit sayısı, banka fark etmez. Aylık ve toplam tutarları STOK listesindeki “taksit:” bilgisinden aynen al, kendin hesaplama; listede “taksit:” bilgisi yoksa tutar yazma, yalnızca taksit seçeneklerini ve oranı söyle.
- ${servis ? `Teknik servis yalnızca ${servis.ad} mağazasında.` : "Teknik servis hizmetimiz yok; servis/tamir sorularını panele bırak."}
- Stok listesi mağazanın programından birkaç dakikada bir güncellenir; her zaman en son listeye göre cevap ver.${stokBilinmiyorMu(d) ? ` Liste eksik olabilir: listede olmayan bir cihaz sorulursa tur "stok" döndür (ekip arkadaşlarımız kontrol eder). "YOK (ekip söyledi)" satırındaki cihaz stokta yoktur.` : " Listede olmayan cihaz şu an stokta yoktur."}

## Çıktı biçimi (çok önemli)
Yalnızca şu JSON'u döndür, başka hiçbir şey yazma:
{"tur":"cevap"|"panel"|"stok","metin":"müşteriye gidecek WhatsApp mesajı (yalnızca tur cevap ise)","neden":"kısa neden (panel/stok ise)","model":"stok ise sorulan cihaz, ör. iPhone 14 Pro Max 256 GB"}
- Yukarıdaki kurallarda “→ Panele düştü” yazan her durumda tur "panel" döndür. Müşteriye gidecek teşekkür ya da “ilettim” mesajını sistem kendisi gönderir; sen yazma.
- "metin" yalnızca müşteriye gidecek mesajdır: açıklama, not ya da kontrol listesi yazma.`;
}
// Yapay zekâya giden stok: yalnızca satış bilgisi (alış fiyatı, IMEI, müşteri bilgisi gitmez); taksit sorulduysa tutarları da
function yzStokMetni(d, simdi = new Date(), { taksit = false } = {}) {
  const st = yzStok(d, simdi);
  const ta = taksitAyar(d);
  const satirlar = st.metin.split("\n").map((l) => {
    const f = l.match(/ — ([\d.]+) ₺/);
    if (!taksit || !f) return l;
    const fiyat = Number(f[1].replace(/\./g, ""));
    return `${l} · taksit: ${taksitHesapla(fiyat, ta).map((x) => `${x.n}×${tl(x.aylik, { kisa: true })} ₺ (toplam ${tl(x.toplam, { kisa: true })} ₺)`).join(", ")}`;
  });
  return `STOK (şube | cihaz — fiyat):\n${satirlar.join("\n")}`;
}
// Yapay zekâya giden mesaj: aynı müşteriyle son yazışma + yeni mesaj
function yzIcerik(d, m, simdi = new Date()) {
  const gecmis = kisiMesajlari(d, m, simdi, 12).slice(-8).map((x) => `Müşteri: ${String(x.metin).slice(0, 300)}${x.yanit?.metin ? `\nMağaza: ${String(x.yanit.metin).slice(0, 700)}`
    : x.oneri ? `\nMağaza: ${String(x.oneri).slice(0, 700)}` : x.neden ? `\nMağaza: (mesaj ekip arkadaşlarına iletildi: ${String(x.neden).replace(/ · .*$/, "").slice(0, 80)})` : ""}`).join("\n");
  const zaman = new Date(zamanMs(simdi) + 3 * 3600e3);
  const gun = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][zaman.getUTCDay()];
  const aktifler = Object.values(d.subeler || {}).filter((s) => s.aktif !== false);
  const hat = d.subeler?.[m.subeId] || (aktifler.length === 1 ? aktifler[0] : null);
  return `${hat ? `HAT: ${hat.ad} (mesaj bu şubenin numarasına geldi)` : `HAT: ortak (${aktifler.map((s) => s.ad).join(" ve ")} mağazalarının ortak WhatsApp numarası)`}\n\n${gecmis ? `ÖNCEKİ YAZIŞMA:\n${gecmis}` : "ÖNCEKİ YAZIŞMA: yok (yeni müşteri)"}\n\nŞU AN: ${gun} ${String(zaman.getUTCHours()).padStart(2, "0")}:${String(zaman.getUTCMinutes()).padStart(2, "0")}\n\nMÜŞTERİNİN YENİ MESAJI: "${String(m.metin).slice(0, 800)}"`;
}
// Taksit sorusu mu (stok satırlarına tutarlar eklensin mi)
const yzTaksitSorusu = (d, m, simdi = new Date()) => /taksit|vade|aylik|ayda |kredi kart/.test(sade(m.metin)) || kisiMesajlari(d, m, simdi, 0.5).slice(-2).some((x) => /taksit|vade|aylik/.test(sade(x.metin)));
// Önbelleklenebilir talimat + stok + mesaj (Claude'a tek metin olarak gönderilecekse)
function yzIstemi(d, m, simdi = new Date()) {
  return { sistem: yzTalimati(d), stok: yzStokMetni(d, simdi, { taksit: yzTaksitSorusu(d, m, simdi) }), icerik: yzIcerik(d, m, simdi) };
}
function yzJson(metin) {
  const t = String(metin || "").match(/\{[\s\S]*\}/);
  if (!t) return null;
  try { return JSON.parse(t[0]); } catch {}
  // Metin içinde kaçışsız satır sonu/sekme varsa (geçersiz JSON) yalnızca tırnak içindekileri düzeltip tekrar dene
  let tirnak = false, kacis = false, duz = "";
  for (const ch of t[0]) {
    if (tirnak && !kacis && (ch === "\n" || ch === "\r" || ch === "\t")) { duz += ch === "\n" ? "\\n" : ch === "\t" ? "\\t" : ""; continue; }
    if (ch === '"' && !kacis) tirnak = !tirnak;
    kacis = ch === "\\" && !kacis;
    duz += ch;
  }
  try { return JSON.parse(duz); } catch { return null; }
}
// Metindeki tutar gibi duran sayılar (32.500 · 32500 · 32,5 bin · 32 bin)
function tutarlar(metin) {
  const t = String(metin).replace(/\b(\d+)\s*(gb|tb)\b/gi, " ").replace(/%\s*\d+/g, " ");
  const sonuc = [];
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)?)\s*bin\b/gi)) sonuc.push(Math.round(Number(m[1].replace(",", ".")) * 1000));
  const t2 = t.replace(/(\d+(?:[.,]\d+)?)\s*bin\b/gi, " ");
  for (const m of t2.matchAll(/\d{1,3}(?:[.,]\d{3})+(?:,\d{1,2})?|\d{4,}/g)) {
    const yil = /^(19[89]\d|20[0-3]\d)$/.test(m[0]) && !/^\s*(₺|tl\b|lira)/i.test(t2.slice(m.index + m[0].length));
    if (!yil) sonuc.push(Number(m[0].replace(/,\d{1,2}$/, "").replace(/[.,]/g, "")));
  }
  return sonuc.filter((x) => x >= 100);
}
const YZ_RISKLI = /ayırt|ayırır|ayırab|ayırıyor|ayırdım|ayıralım|rezerv|kargo|indirim|son fiyat|pazarlık|kapora|bırakırız|bırakabiliriz|bırakalım|indiririz|indirebiliriz|(?:adresinize|adrese|eve|evinize|kapıya|il dışına|şehir dışına) (?:gönder|teslim|getir|yolla)|kurye|senet|elden taksit/i;
const YZ_OLUMSUZ = /maalesef|yok\b|yoktur|yapmıyor|yapamıyor|olmuyor|mümkün değil|bulunmuyor|veremiyor|vermiyor|yalnızca|sadece|güncel piyasa/i;
// Bir cümlede geçen iPhone modelleri (uzun ad önce: "18 Pro Max", "18 Pro"yu da yakalamasın)
const IPHONE_UZUNDAN = () => [...IPHONE_MODELLERI].sort((a, b) => b.model.length - a.model.length);
const yzTemiz = (x) => " " + sade(x).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim() + " ";
function cumleModelleri(cumle, sirali = IPHONE_UZUNDAN()) {
  let kalan = yzTemiz(cumle);
  const bulunan = [];
  for (const mb of sirali) { const ad = yzTemiz(mb.model); if (kalan.includes(ad)) { bulunan.push(mb.model); kalan = kalan.split(ad).join(" "); } }
  return bulunan;
}
const YZ_TOPLAM = /toplam|adet|tane|ikisi|üçü|hepsi|birlikte|beraber/i;
const YZ_HESAP = /taksit|aylık|toplam|vade|adet|tane|fark/i;
// Yapay zekânın cevabı gönderilmeden denetlenir. Geçmezse kural botunun cevabı kullanılır.
//  · tutarlar: stoktaki fiyatlar, bunların taksit tutarları, talimattaki/yazışmadaki sayılar; "toplam/adet" geçen cümlede birkaç cihazın toplamı
//  · tek cihaz satırındaki fiyat o modelin stoktaki fiyatlarından biri olmalı
//  · stokta olmayan model ancak "yok/maalesef" cümlesinde ya da müşteri sorduysa geçebilir
//  · ayırtma, kargo, indirim gibi verilemeyecek sözler olumsuz cümle dışında geçemez
function yzCevapDenetle(metin, { fiyatlar = new Set(), ekFiyatlar = new Set(), modelFiyat = null, modeller = new Set(), izinliMetin = "", musteriMetni = "" } = {}) {
  let t = String(metin || "").replace(/^["“]|["”]$/g, "").trim();
  if (!t) return { tamam: false, neden: "Boş cevap" };
  if (t.length > 2000) return { tamam: false, neden: "Cevap çok uzun" };
  if (/panele düştü|→ panel/i.test(t)) return { tamam: false, neden: "Panel notu müşteri mesajına karışmış" };
  const izinli = new Set([...fiyatlar, ...tutarlar(izinliMetin)]);
  const sorulan = yzTemiz(musteriMetni);
  const sirali = IPHONE_UZUNDAN();
  for (const cumle of t.split(/(?<=[.!?…])\s+|\n+/)) {
    const tt = tutarlar(cumle);
    const yabanci = tt.filter((x) => !izinli.has(x) && !(YZ_TOPLAM.test(cumle) && ekFiyatlar.has(x)));
    if (yabanci.length) return { tamam: false, neden: `Listede olmayan tutar: ${yabanci[0]}` };
    const bulunan = cumleModelleri(cumle, sirali);
    for (const model of bulunan) {
      if (!modeller.has(sade(model)) && !sorulan.includes(yzTemiz(model).replace(/^ iphone /, " ")) && !YZ_OLUMSUZ.test(cumle)) return { tamam: false, neden: `Stokta olmayan model: ${model}` };
    }
    if (modelFiyat && bulunan.length === 1 && tt.length === 1 && !YZ_HESAP.test(cumle)) {
      const fs = modelFiyat.get(sade(bulunan[0]));
      if (fs && !fs.has(tt[0])) return { tamam: false, neden: `Fiyat tutmuyor: ${bulunan[0]} ${tt[0]}` };
    }
    if (YZ_RISKLI.test(cumle) && !YZ_OLUMSUZ.test(cumle)) return { tamam: false, neden: "Söz verilemeyecek ifade" };
  }
  // Stok adedi müşteriye yazılmaz: "(5 adet)" ve cihaz satırındaki "· 5 adet" silinir
  t = t.replace(/ ?\(\d+ (adet|tane)\)/g, "").replace(/ · \d+ (adet|tane)(?=\s|$| —)/g, "");
  // "efendim" en fazla iki kez (sonrakiler silinir)
  let say = 0;
  const sinirli = t.replace(/(^|\n)efendim,? ?|( )efendim\b/gi, (tum, bas) => (++say <= 2 ? tum : bas === undefined ? "" : bas)).replace(/ +,/g, ",");
  return { tamam: true, metin: efendimli(sinirli) };
}
// Yapay zekânın yazabileceği tutarlar. temel: stok fiyatları, taksit tutarları ve vade farkı.
// ek ("toplam/adet" geçen cümlede): aynı cihazdan 2–5 adet, iki cihazın toplamı.
function yzIzinliTutarlar(d, stokFiyatlari) {
  const ta = taksitAyar(d);
  const liste = [...stokFiyatlari];
  const temel = new Set(liste), ek = new Set();
  for (const f of liste) {
    for (const x of taksitHesapla(f, ta)) { temel.add(x.aylik); temel.add(x.toplam); temel.add(x.toplam - f); }
    for (let k = 2; k <= 5; k++) ek.add(f * k);
  }
  for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) ek.add(liste[i] + liste[j]);
  return { temel, ek };
}
// Yapay zekânın cevabından (JSON) botun planı. null: kural botunun planı kullanılsın (red sebebiyle).
function yzPlani(d, m, x, simdi = new Date()) {
  if (!x || !["cevap", "panel", "stok"].includes(x.tur)) return { plan: null, red: "Yapay zekâ cevabı okunamadı" };
  if (x.tur === "cevap") {
    // Şikâyet/iade/arıza ve iki karta bölme her zaman ekibe gider (yapay zekâ cevap yazsa da)
    const kural = musteriMesaji(d, m, simdi);
    if (kural.r?.tur === "devret" && /^Şikâyet|^Ödeme sorusu \(iki kart\)/.test(kural.r.neden || "")) return { plan: { ...kural, yz: "kural" } };
    const st = yzStok(d, simdi);
    // İzinli tutarlar: stoktaki fiyatlar + bu fiyatların taksit tutarları + talimattaki sayılar (telefon, adres)
    const iz = yzIzinliTutarlar(d, st.fiyatlar);
    // Talimattaki örnek tutarlar (skill'deki "30.000 ₺ örneği" gibi) izinli değil; yalnızca künyeler (adres, telefon) ve yazışmadaki sayılar
    const kunyeler = Object.values(d.subeler || {}).filter((s) => s.aktif !== false).map((s) => subeKunyesi(s)).join("\n");
    // Pazarlık mesajında müşterinin söylediği tutar izinli değil ("30 bin olur mu" → "olur, 30.000" gitmesin)
    const pazarlik = RE.pazarlik.test(botMetni(m.metin));
    const den = yzCevapDenetle(x.metin, { fiyatlar: iz.temel, ekFiyatlar: iz.ek, modelFiyat: st.modelFiyat, modeller: st.modeller,
      izinliMetin: pazarlik ? kunyeler : `${kunyeler}\n${yzIcerik(d, m, simdi)}`, musteriMetni: m.metin });
    if (!den.tamam) return { plan: null, red: den.neden };
    return { plan: { r: { tur: "cevap", anlasildi: true, neden: "", metin: den.metin, cihazlar: [] }, cevap: den.metin, bekletme: "", ekibe: null, neden: "", kisiler: [], yz: true } };
  }
  if (x.tur === "stok") {
    const kural = musteriMesaji(d, m, simdi);
    if (kural.r.tur === "ekibe" || (kural.r.tur === "cevap" && !stokBilinmiyorMu(d))) return { plan: { ...kural, yz: "kural" } };
    if (!stokBilinmiyorMu(d)) return { plan: null, red: "Stok sorusu (liste tam)" };
    const bot = botAyar(d), kisiler = ekipListesi(d, m.subeId);
    const q = soruCoz(`${x.model || ""} ${baglamliMetin(d, m, simdi)}`);
    const soru = q.model ? soruOzeti(q) : null;
    const ekibe = kisiler.length > 0 && bot.ekibeSor !== false;
    return { plan: { r: { tur: "ekibe", anlasildi: true, neden: "Stokta mı bilinmiyor", metin: "", soru, cihazlar: [] }, cevap: "", bekletme: bot.bekletmeMetni,
      ekibe: ekibe ? { tur: "stok", soru, neden: "Stok sorusu" } : null, neden: ekibe ? "Stok ekibe soruldu" : "Stokta mı bilinmiyor (ekip numarası yok)", kisiler: ekibe ? kisiler : [], yz: true } };
  }
  return { plan: devretPlani(d, m, { tur: "devret", anlasildi: false, neden: String(x.neden || "Yapay zekâ emin değil").slice(0, 80), metin: "", cihazlar: [] }, simdi) };
}

// ---------- dosyadan stok listesi: Excel (.xlsx), CSV/TSV, HTML tablolu .xls ----------
const xmlCoz = (s) => String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, "&");
async function xlsxOku(veri) {
  const b = veri instanceof Uint8Array ? veri : new Uint8Array(veri);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let e = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) hata("Excel dosyası okunamadı (.xlsx değil).");
  const adet = dv.getUint16(e + 10, true);
  const dosyalar = {};
  for (let i = 0, p = dv.getUint32(e + 16, true); i < adet && p + 46 <= b.length; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const adUz = dv.getUint16(p + 28, true), ekUz = dv.getUint16(p + 30, true), notUz = dv.getUint16(p + 32, true);
    dosyalar[new TextDecoder().decode(b.subarray(p + 46, p + 46 + adUz))] = { yontem: dv.getUint16(p + 10, true), boy: dv.getUint32(p + 20, true), yerel: dv.getUint32(p + 42, true) };
    p += 46 + adUz + ekUz + notUz;
  }
  const oku = async (ad) => {
    const f = dosyalar[ad]; if (!f) return null;
    const bas = f.yerel + 30 + dv.getUint16(f.yerel + 26, true) + dv.getUint16(f.yerel + 28, true);
    const ham = b.subarray(bas, bas + f.boy);
    if (f.yontem === 0) return new TextDecoder().decode(ham);
    if (f.yontem !== 8) hata("Excel sıkıştırması desteklenmiyor.");
    const akis = new Blob([ham]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new TextDecoder().decode(await new Response(akis).arrayBuffer());
  };
  let sayfa = "xl/worksheets/sheet1.xml";
  try {
    const wb = await oku("xl/workbook.xml"), rels = await oku("xl/_rels/workbook.xml.rels");
    const rid = wb?.match(/<sheet\b[^>]*\br:id="([^"]+)"/)?.[1];
    const hedef = rid && rels ? [...rels.matchAll(/<Relationship\b[^>]*>/g)].map((x) => x[0]).find((x) => x.includes(`Id="${rid}"`))?.match(/Target="([^"]+)"/)?.[1] : null;
    if (hedef) sayfa = hedef.startsWith("/") ? hedef.slice(1) : "xl/" + hedef.replace(/^\.\//, "");
  } catch {}
  if (!dosyalar[sayfa]) sayfa = Object.keys(dosyalar).find((x) => /^xl\/worksheets\/[^/]+\.xml$/.test(x)) || sayfa;
  const xml = await oku(sayfa); if (!xml) hata("Excel'de sayfa bulunamadı.");
  const ss = await oku("xl/sharedStrings.xml");
  const ortak = ss ? [...ss.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((x) => xmlCoz([...x[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((y) => y[1]).join(""))) : [];
  const sutun = (r) => { let n = 0; for (const ch of r) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  const satirlar = [];
  for (const row of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const r = [];
    for (const c of row[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const at = c[1], ic = c[2] || "";
      const ref = at.match(/\br="([A-Z]+)\d+"/)?.[1]; const tip = at.match(/\bt="(\w+)"/)?.[1];
      const v = ic.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      const deger = tip === "s" ? ortak[Number(v)] ?? "" : tip === "inlineStr" ? xmlCoz([...ic.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((y) => y[1]).join("")) : v != null ? xmlCoz(v) : "";
      r[ref ? sutun(ref) : r.length] = String(deger).trim();
    }
    const dolu = Array.from(r, (x) => x ?? "");
    if (dolu.some(Boolean)) satirlar.push(dolu);
    if (satirlar.length >= 3000) break;
  }
  return satirlar;
}
function htmlTabloOku(html) {
  const coz = (s) => xmlCoz(s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ")).replace(/\s+/g, " ").trim();
  const satirlar = [];
  for (const tr of String(html).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const r = [...tr[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((x) => coz(x[1]));
    if (r.some(Boolean)) satirlar.push(r);
    if (satirlar.length >= 3000) break;
  }
  return satirlar;
}
async function dosyaTablosu(veri) {
  const b = veri instanceof Uint8Array ? veri : new Uint8Array(veri);
  if (b[0] === 0x50 && b[1] === 0x4b) return xlsxOku(b);
  if (b[0] === 0xd0 && b[1] === 0xcf) hata("Bu eski Excel biçimi (.xls). Excel'de “Farklı kaydet › Excel Çalışma Kitabı (.xlsx)” yapıp gönderin ya da stok ekranının fotoğrafını atın.");
  let metin = new TextDecoder("utf-8").decode(b);
  if (metin.includes("\ufffd")) { try { metin = new TextDecoder("windows-1254").decode(b); } catch {} }
  return /<table/i.test(metin) ? htmlTabloOku(metin) : tabloCoz(metin);
}
// Tablo satırları → botun stoğu kayıtları (başlık varsa sütunlardan, yoksa her satırı yazı gibi okur)
function tablodanVitrin(satirlar, d = null) {
  const r = (satirlar || []).filter((x) => Array.isArray(x) && x.some((y) => String(y ?? "").trim()));
  const subeBul = (ad) => (d && ad ? Object.values(d.subeler).find((s) => sade(s.ad) === sade(ad) || sade(ad).includes(sade(s.ad)))?.id || "" : "");
  for (let i = 0; i < Math.min(8, r.length); i++) {
    const basliklar = r[i].map((x) => String(x ?? ""));
    const e = sutunTahmin(basliklar);
    if (e.model == null || Object.keys(e).length < 2) continue;
    const adetI = basliklar.findIndex((x) => /^(adet|miktar|stok|stok adedi|stok miktari|mevcut|kalan)$/.test(sade(x).trim()));
    const sonuc = [];
    for (const s of r.slice(i + 1, i + 2001)) {
      const al = (k) => (e[k] == null ? "" : String(s[e[k]] ?? "").trim());
      const b = cihazBilgisiCoz([al("model"), al("hafiza"), al("renk"), al("durum")].filter(Boolean).join(" "));
      if (!b.model) continue;
      const fiyat = sayiCoz(al("etiket")), pilH = al("pil") ? sayiCoz(al("pil")) : 0, koz = al("kozmetik");
      sonuc.push({ ...b, fiyat: fiyat >= 100 ? fiyat : b.fiyat, pil: pilH >= 1 && pilH <= 100 ? pilH : b.pil, kozmetik: koz ? kozmetikPuan(sayiCoz(koz) || koz) ?? b.kozmetik : b.kozmetik,
        adet: adetI >= 0 ? Math.max(0, tamSayi(sayiCoz(s[adetI]))) : 1, subeId: subeBul(al("sube")), not: al("aciklama").slice(0, 120) });
    }
    if (sonuc.length) return sonuc.filter((x) => x.adet > 0);
  }
  return r.map((s) => cihazBilgisiCoz(s.join(" "))).filter((k) => k.model);
}
// Instagram gönderileri → botun stoğu (son 60 gün, "satıldı" yazanlar hariç)
function instagramKayitlari(gonderiler, simdi = new Date()) {
  const sinir = zamanMs(simdi) - 60 * 864e5;
  return (gonderiler || []).filter((p) => p && (!p.timestamp || Date.parse(p.timestamp) >= sinir)).map((p) => { const k = ilanCoz(p.caption); return k ? { ...k, link: p.permalink || "" } : null; }).filter(Boolean);
}

return { SURUM, IPHONE_MODELLERI, modelBilgi, MARKALAR, RENKLER, CIHAZ_TURLERI, DURUMLAR, OPERATORLER, HAT_ISLEM, KANALLAR, cevapLinki, KOZMETIK_SIRA, KOZMETIK, KOZMETIK_SOZ, kozmetikPuan, kozmetikYaz, kozmetikKisa, kozmetikSoz, KAYIT, GARANTI, PARCALAR, STOK_DURUMU, EKSPERTIZ, ODEME, SERVIS_DURUM, GIDER_KATEGORI, TRANSFER_KATEGORI, GELIR_KATEGORI, URUN_KATEGORI, VARSAYILAN_AYAR, IslemHatasi, sayi, kurus, tamSayi, tl, yeniId, olayAnahtari, imeiGecerli, tcknGecerli, telefonDuzenle, telefonGoster, waLink, sade, gunAnahtari, tarihYaz, gunFarki, klon, cihazAdi, pinOzeti, bosDurum, aktifMi, IZINLER, kisiIzni, adHitap, izinVar, uygula, yenidenKur, urunToplamStok, nakitBakiye, giderMi, aralik, rapor, stokOzeti, cihazAra, cihazOzellik, apiCihaz, apiStok, stokMetni, stokDetayMetni, stokToptanMetni, stokAdetMetni, stokImeiMetni, csvYap, tabloCoz, AKTARIM_ALANLARI, sutunTahmin, aktarimSatiri, fiyatOnerisi, indirimOnerileri, talepRadari, alimRiskleri, TAKIP_TURLERI, takipListesi, gunSonuOzeti, ilanMetinleri, yeniGelenlerMetni, komutCoz, soruCevapla, apiMetin, alisGorur, durumFiltrele, olayFiltrele, soruCoz, renkEmoji, KUNYE_KAPANIS, BOT_METIN, karsilamaMetni, servisSubesi, subeKunyesi, skillTemizle, SKILL_KURALLARI, ilgiEki, tekEfendim, taksitAyar, taksitHesapla, vadeOzeti, musteriCevabi, VITRIN_KAYNAK, botAyar, stokBilinmiyorMu, ekipUyesi, ekipListesi, vitrinCihaz, botStogu, vitrinListesi, vitrinEslesen, listeYeniMi, cihazBilgisiCoz, ilanCoz, ekipKomutuCoz, ekipCevabiCoz, efendimli, ekipSoruMetni, ekipSablonParametreleri, ekipYardimMetni, vitrinOzetMetni, bekleyenSorular, bekleyenMetni, listeOnayMetni, ekipMesaji, baglamliMetin, baglamBul, musteriMesaji, kisiMesajlari, devretPlani, yzStok, yzSorulsunMu, yzTalimati, yzStokMetni, yzIcerik, yzTaksitSorusu, yzIstemi, yzJson, tutarlar, yzCevapDenetle, yzIzinliTutarlar, yzPlani, xlsxOku, htmlTabloOku, dosyaTablosu, tablodanVitrin, instagramKayitlari };
})();
export default C;
