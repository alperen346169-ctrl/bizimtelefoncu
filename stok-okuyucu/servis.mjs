// =====================================================================
//  Railway'de sürekli çalışan stok okuyucu servisi.
//  Çalışma saatleri içinde her OKUMA_ARALIGI_DAKIKA dakikada bir WinGSM'i okur, botun stoğuna yazar.
//  Okuma başarısız olursa birkaç dakika sonra yeniden dener; botta eski liste olduğu gibi kalır.
//
//  Railway › Variables:
//    STOK_GIRIS_ADRESI, STOK_KULLANICI, STOK_SIFRE, STOK_LISTE_ADRESI, BOT_API, STOK_AKTARIM_ANAHTARI
//  İsteğe bağlı:
//    OKUMA_ARALIGI_DAKIKA  varsayılan 5 (en az 5)
//    CALISMA_SAATLERI      varsayılan 08-23 (Türkiye saati; 00-24 = gün boyu)
//    STOK_PROGRAM_ADI      varsayılan WinGSM
//    STOK_TABLO            tablo bulunamazsa CSS seçici
//    TEK_SEFER=1           bir kez okuyup çıkar (Railway "Cron Schedule" ile kullanmak için)
// =====================================================================
import { chromium } from "playwright";
import { ayarlariAl, stokOku } from "./okuyucu.mjs";

const DK = 60_000;
const aralik = Math.max(5, Number(process.env.OKUMA_ARALIGI_DAKIKA) || 5) * DK;
const hataAraligi = 3 * DK;
const [basSaat, bitSaat] = (process.env.CALISMA_SAATLERI || "08-23").split("-").map((x) => Number(x));

const saat = () => Number(new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
const mesaide = () => { const s = saat(); return basSaat <= bitSaat ? s >= basSaat && s < bitSaat : s >= basSaat || s < bitSaat; };
const yaz = (m) => console.log(`${new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}  ${String(m).split("\n")[0]}`);

async function birKezOku() {
  const ayar = ayarlariAl();
  const tarayici = await chromium.launch(process.env.STOK_TARAYICI ? { executablePath: process.env.STOK_TARAYICI } : {});
  try {
    const s = await stokOku(ayar, tarayici);
    yaz(`Okundu: ${s.satir} satır, ${s.sayfa} sayfa · ${s.degismedi ? `liste değişmemiş (${s.adet} cihaz)` : `botun stoğu güncellendi: ${s.adet} cihaz`}`);
    return true;
  } finally {
    await tarayici.close().catch(() => {});
  }
}

if (process.env.TEK_SEFER === "1") {
  try { await birKezOku(); process.exit(0); } catch (e) { yaz(`Hata: ${e.message}`); process.exit(1); }
}

yaz(`Stok okuyucu başladı · ${aralik / DK} dakikada bir · çalışma saatleri ${basSaat}:00–${bitSaat}:00`);
let durdur = false;
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => { durdur = true; yaz("Kapanıyor"); process.exit(0); });

while (!durdur) {
  let bekle = aralik;
  if (mesaide()) {
    try { await birKezOku(); }
    catch (e) { yaz(`Hata: ${e.message}`); bekle = hataAraligi; }
  }
  await new Promise((r) => setTimeout(r, bekle));
}
