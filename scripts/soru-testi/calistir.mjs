// Müşteri botunu 1000+ soruyla dener, cevapları otomatik kontrol eder ve rapor yazar.
//   node scripts/soru-testi/calistir.mjs          → scripts/soru-testi/cikti/rapor.md + sonuc.json
//   node scripts/soru-testi/calistir.mjs --kat taksit → yalnızca bir kategori
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import C from "../../supabase/functions/_shared/cekirdek.mjs";
import { sorulariUret } from "./sorular.mjs";

const stok = JSON.parse(readFileSync(new URL("../../test/ornek/demo-stok.json", import.meta.url), "utf8"));
const SUBE_BILGI = {
  Pendik: { adres: "Batı Mah. 23 Nisan Cad. No:14/A, 34890 Pendik / İstanbul", tarif: "Pendik merkezde, 23 Nisan Caddesi üzerindeyiz.", saat: "Pazartesi–Cumartesi 10:00–20:30, Pazar 12:00–20:30",
    harita: "https://www.google.com/maps/search/?api=1&query=B%C4%B0Z%C4%B0M%20TELEFONCU%20Pendik&query_place_id=ChIJHQvzxyvdyhQRY7LQ3Y1Mq2w", telefon: "02163758282" },
  Tuzla: { adres: "Postane Mah. İstasyon Cad. No:43, 34959 Tuzla / İstanbul", tarif: "Tuzla merkezde, İstasyon Caddesi üzerindeyiz.", saat: "Pazartesi–Cumartesi 10:00–20:00, Pazar 12:00–20:00",
    harita: "https://www.google.com/maps/search/?api=1&query=B%C4%B0Z%C4%B0M%20TELEFONCU%20Tuzla&query_place_id=ChIJU6SR8Z3dyhQRCnIa9xCHCbM", telefon: "05392445532" },
};

// Dükkânın kurulumu: Pendik + Tuzla, yalnızca mesaj asistanı, stok WinGSM'den (tam liste), ekip numaraları
export function durumKur() {
  const d = C.bosDurum();
  let saat = Date.parse("2026-12-02T08:00:00Z");
  const ol = (tip, veri, u = "p-y") => { saat += 1000; const o = { id: C.olayAnahtari(saat), t: new Date(saat).toISOString(), u, tip, veri: C.klon(veri) }; C.uygula(d, o); return o; };
  ol("kurulum", { magazaAd: "Bizim Telefoncu", subeler: [{ ad: "Pendik" }, { ad: "Tuzla" }], yonetici: { id: "p-y", ad: "Ömer", pinOzet: "x", pinTuz: "y" } }, null);
  const subeId = {};
  for (const s of Object.values(d.subeler)) { subeId[s.ad] = s.id; ol("sube.kaydet", { sube: { ...s, ...SUBE_BILGI[s.ad] } }); }
  ol("ayar.kaydet", { ayar: { bot: { panel: "mesaj", listeTam: true, ekip: [{ ad: "Furkan", hitap: "Bey", telefon: "05321112233", subeId: subeId.Pendik }, { ad: "Bilal", hitap: "Bey", telefon: "05321112244", subeId: subeId.Tuzla }] } } });
  const kayitlar = [];
  for (const [ad, liste] of Object.entries(stok.subeler)) {
    for (const k of liste) kayitlar.push({ ...k, subeId: subeId[ad], kim: "WinGSM (otomatik)" });
    for (const a of stok.aksesuar) kayitlar.push({ model: a.ad, fiyat: a.fiyat, adet: 3, subeId: subeId[ad], marka: "Apple", kim: "WinGSM (otomatik)" });
  }
  ol("vitrin.liste", { kaynak: "liste", degistir: true, program: "WinGSM", imza: "test", kayitlar });
  return { d, subeId, saatAl: () => saat, saatIlerle: (ms) => (saat += ms), ol };
}

const EMOJI = /\p{Extended_Pictographic}/gu;
const CIHAZ_SATIRI = /^(📱|🎧|📍|🧭|🕙|🗺️|📞|•|-)/;
export function kontrol(soru, metin) {
  const sorun = [];
  if (!metin) return ["müşteriye cevap gitmedi"];
  const efendim = (metin.match(/efendim/gi) || []).length;
  if (!efendim) sorun.push("efendim yok");
  if (efendim > 2) sorun.push(`${efendim} kez efendim`);
  const duzyazi = metin.split("\n").filter((l) => !CIHAZ_SATIRI.test(l.trim())).join("\n");
  const emoji = (duzyazi.match(EMOJI) || []).length;
  if (!emoji) sorun.push("emoji yok");
  if (emoji > 7) sorun.push(`${emoji} emoji`);
  if (metin.length > 1300) sorun.push(`uzun (${metin.length})`);
  if (/\busta\b|ustalarımız/i.test(metin)) sorun.push("usta");
  // Aynı satır iki ayrı şube başlığı altında olabilir (ortak hat: "📍 *Pendik mağazamızda:*" / "📍 *Tuzla mağazamızda:*")
  for (const bolum of metin.split(/\n(?=📍 \*)/)) {
    const satirlar = bolum.split("\n").map((x) => x.trim()).filter(Boolean);
    if (new Set(satirlar).size < satirlar.length) { sorun.push("tekrarlayan satır"); break; }
  }
  if (soru.bek && !soru.bek.test(metin)) sorun.push("beklenen yok");
  if (soru.yasak && soru.yasak.test(metin)) sorun.push("yasak içerik");
  return sorun;
}

// ortak: mesajlar tek bir şubenin numarasına değil, bütün mağazaların ortak hattına gelir (subeId boş)
export function calistir({ kat = null, tohum = 42, ortak = false } = {}) {
  const ortam = durumKur();
  const { d, subeId } = ortam;
  const sorular = sorulariUret(stok, tohum).filter((x) => !kat || x.kat === kat);
  const sonuc = [];
  let tel = 905550000000;
  for (const s of sorular) {
    const telefon = String(++tel);
    for (const [i, metin] of [s.metin, ...(s.devam || [])].entries()) {
      ortam.saatIlerle(45_000);
      const simdi = new Date(ortam.saatAl());
      const m = { kanal: "whatsapp", telefon, metin, subeId: ortak ? "" : subeId[s.sube] };
      let plan;
      try { plan = C.musteriMesaji(d, m, simdi); }
      catch (e) { sonuc.push({ kat: s.kat, sube: s.sube, metin, tur: "HATA", giden: "", sorun: ["HATA: " + e.message] }); break; }
      const giden = plan.cevap || plan.bekletme || "";
      const o = ortam.ol("mesaj.gelen", { ...m, neden: plan.neden, oneri: plan.cevap, ekip: plan.ekibe }, null);
      if (plan.cevap) ortam.ol("mesaj.cevap", { id: o.id, metin: plan.cevap, yontem: "api" }, null);
      const soru = i === 0 ? s : { ...s, bek: /efendim/, yasak: null };
      sonuc.push({ kat: s.kat + (i ? "+devam" : ""), sube: s.sube, metin: i ? `↪ ${metin}` : metin, onceki: i ? s.metin : "", tur: plan.r.tur, neden: plan.neden || "", giden, sorun: kontrol(soru, giden).concat(plan.r.neden === "Bot anlayamadı" ? ["anlamadı"] : []) });
    }
  }
  return sonuc;
}

// Aynı müşteriyle çok mesajlı konuşma: her mesaja botun gönderdiği metni döndürür
export function konusma(ortam, telefon, sube, mesajlar) {
  return mesajlar.map((metin) => {
    ortam.saatIlerle(60_000);
    const m = { kanal: "whatsapp", telefon, metin, subeId: ortam.subeId[sube] };
    const p = C.musteriMesaji(ortam.d, m, new Date(ortam.saatAl()));
    const o = ortam.ol("mesaj.gelen", { ...m, neden: p.neden, oneri: p.cevap, ekip: p.ekibe }, null);
    if (p.cevap) ortam.ol("mesaj.cevap", { id: o.id, metin: p.cevap, yontem: "api" }, null);
    return { metin, giden: p.cevap || p.bekletme || "", tur: p.r.tur, neden: p.neden };
  });
}

function rapor(sonuc) {
  const kat = {};
  for (const x of sonuc) {
    const k = (kat[x.kat] ||= { n: 0, cevap: 0, ekibe: 0, devret: 0, sorunlu: 0, anlamadi: 0, sorunlar: {} });
    k.n++; k[x.tur] = (k[x.tur] || 0) + 1; if (x.sorun.length) k.sorunlu++; if (x.sorun.includes("anlamadı")) k.anlamadi++;
    for (const s of x.sorun) k.sorunlar[s.replace(/\d+/g, "N")] = (k.sorunlar[s.replace(/\d+/g, "N")] || 0) + 1;
  }
  const toplam = sonuc.length, sorunlu = sonuc.filter((x) => x.sorun.length).length;
  let md = `# Bot soru testi\n\n${toplam} mesaj · sorunsuz ${toplam - sorunlu} (%${Math.round(((toplam - sorunlu) / toplam) * 100)}) · anlamadı ${sonuc.filter((x) => x.sorun.includes("anlamadı")).length}\n\n| Kategori | Mesaj | Cevap | Ekibe | Panele | Sorunlu | Sorunlar |\n|---|---|---|---|---|---|---|\n`;
  for (const [k, v] of Object.entries(kat)) md += `| ${k} | ${v.n} | ${v.cevap || 0} | ${v.ekibe || 0} | ${v.devret || 0} | ${v.sorunlu} | ${Object.entries(v.sorunlar).map(([a, b]) => `${a}: ${b}`).join(", ")} |\n`;
  md += "\n## Sorunlu mesajlar\n";
  for (const x of sonuc.filter((y) => y.sorun.length)) md += `\n### [${x.kat}] ${x.metin}  _(${x.sube}${x.onceki ? ` · önce: ${x.onceki}` : ""})_\n**${x.sorun.join(" · ")}** — ${x.tur}${x.neden ? ` (${x.neden})` : ""}\n\n${x.giden ? "> " + x.giden.replace(/\n/g, "\n> ") : "_(müşteriye mesaj yok)_"}\n`;
  return md;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--kat"), j = process.argv.indexOf("--tohum");
  const sonuc = calistir({ kat: i > 0 ? process.argv[i + 1] : null, tohum: j > 0 ? Number(process.argv[j + 1]) : 42 });
  mkdirSync(new URL("./cikti/", import.meta.url), { recursive: true });
  writeFileSync(new URL("./cikti/sonuc.json", import.meta.url), JSON.stringify(sonuc, null, 1));
  writeFileSync(new URL("./cikti/rapor.md", import.meta.url), rapor(sonuc));
  const md = rapor(sonuc);
  console.log(md.slice(0, md.indexOf("## Sorunlu")));
}
