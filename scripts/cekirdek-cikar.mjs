// public/index.html içindeki ortak iş mantığını (const C = (() => {...})();) sunucu için modüle çevirir.
// Panel ve sunucu birebir aynı kodu çalıştırır; index.html değişince bu betik yeniden çalıştırılır.
import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const bas = html.indexOf("const C = (() => {");
const son = html.indexOf("\n})();", bas);
if (bas < 0 || son < 0) throw new Error("Ortak iş mantığı bloğu bulunamadı");
const blok = html.slice(bas, son + "\n})();".length);
writeFileSync(new URL("../supabase/functions/_shared/cekirdek.mjs", import.meta.url),
  "// OTOMATİK ÜRETİLDİ: scripts/cekirdek-cikar.mjs · elle düzenlemeyin, public/index.html'i düzenleyin.\n" + blok + "\nexport default C;\n");
console.log("cekirdek.mjs yazıldı:", blok.length, "karakter");
