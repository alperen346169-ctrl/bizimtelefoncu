// GitHub Actions için tek seferlik okuma (.github/workflows/stok-oku.yml). Asıl kod: stok-okuyucu/okuyucu.mjs
// Railway'de çalıştırılacaksa stok-okuyucu klasörü kullanılır (BENİ-OKU.md › Otomatik stok okuma).
import { chromium } from "playwright";
import { ayarlariAl, stokOku } from "../stok-okuyucu/okuyucu.mjs";

const ayar = ayarlariAl();
const tarayici = await chromium.launch(process.env.STOK_TARAYICI ? { executablePath: process.env.STOK_TARAYICI, args: ["--no-sandbox"] } : {});
try {
  const s = await stokOku(ayar, tarayici);
  console.log(`Okundu: ${s.satir} satır, ${s.sayfa} sayfa`);
  console.log(s.degismedi ? `Liste değişmemiş (${s.adet} cihaz)` : `Botun stoğu güncellendi: ${s.adet} cihaz`);
} finally {
  await tarayici.close();
}
