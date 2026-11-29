// =====================================================================
//  Dükkânın tarayıcıdan açılan stok programına (WinGSM vb.) dükkânın kendi hesabıyla girer,
//  stok listesini okur ve botun stoğuna gönderir. Ekip hiçbir şey yapmaz.
//  Yalnızca okur: programda hiçbir şeye tıklayıp değiştirmez, sadece giriş ve sayfa geçişi yapar.
//
//  Ortam değişkenleri (GitHub › Settings › Secrets and variables › Actions):
//    STOK_GIRIS_ADRESI    programın giriş sayfası
//    STOK_KULLANICI       kullanıcı adı (mümkünse yalnızca stok görebilen ayrı bir kullanıcı)
//    STOK_SIFRE           şifre
//    STOK_LISTE_ADRESI    girişten sonra stok listesinin açıldığı sayfa (adres çubuğundaki adres)
//    BOT_API              https://<proje>.supabase.co/functions/v1
//    STOK_AKTARIM_ANAHTARI  sunucudaki aynı adlı anahtar (en az 24 karakter)
//  İsteğe bağlı: STOK_PROGRAM_ADI (varsayılan "WinGSM"), STOK_TABLO (CSS seçici, tablo bulunamazsa)
//  Kayıtlarda stok verisi yazılmaz (depo herkese açık olabilir); yalnızca sayılar yazılır.
// =====================================================================
import { chromium } from "playwright";

const ortam = (k, zorunlu = true) => { const v = (process.env[k] || "").trim(); if (!v && zorunlu) throw new Error(`${k} tanımlı değil`); return v; };
const ayar = {
  giris: ortam("STOK_GIRIS_ADRESI"), kullanici: ortam("STOK_KULLANICI"), sifre: ortam("STOK_SIFRE"), liste: ortam("STOK_LISTE_ADRESI", false),
  api: ortam("BOT_API").replace(/\/+$/, ""), anahtar: ortam("STOK_AKTARIM_ANAHTARI"), program: ortam("STOK_PROGRAM_ADI", false) || "WinGSM", tablo: ortam("STOK_TABLO", false),
};
const sessiz = (p) => p.catch(() => {});

const tarayici = await chromium.launch(process.env.STOK_TARAYICI ? { executablePath: process.env.STOK_TARAYICI, args: ["--no-sandbox"] } : {});
try {
  const sayfa = await tarayici.newPage({ locale: "tr-TR", viewport: { width: 1600, height: 1000 } });
  sayfa.setDefaultTimeout(30000);

  // 1) Giriş: görünen ilk metin kutusu kullanıcı adı, şifre kutusu şifre
  await sayfa.goto(ayar.giris, { waitUntil: "domcontentloaded" });
  const sifreKutusu = sayfa.locator("input[type=password]:visible").first();
  await sifreKutusu.waitFor();
  const kullaniciKutusu = sayfa.locator("input:visible:not([type=password]):not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=search])").first();
  await kullaniciKutusu.fill(ayar.kullanici);
  await sifreKutusu.fill(ayar.sifre);
  await Promise.all([sessiz(sayfa.waitForLoadState("networkidle")), sifreKutusu.press("Enter")]);
  await sayfa.waitForTimeout(2500);
  if (await sayfa.locator("input[type=password]:visible").count()) throw new Error("Giriş yapılamadı: kullanıcı adı/şifre yanlış olabilir ya da program doğrulama kodu istiyor.");

  // 2) Stok listesi sayfası
  if (ayar.liste) await sayfa.goto(ayar.liste, { waitUntil: "domcontentloaded" });
  await sessiz(sayfa.waitForLoadState("networkidle"));
  await sayfa.waitForTimeout(2000);

  // 3) Sayfa başına satır seçeneği varsa en büyüğü (ya da "Tümü")
  const degisti = await sayfa.evaluate(() => {
    let oldu = false;
    for (const s of document.querySelectorAll("select")) {
      const sec = [...s.options];
      if (!sec.some((o) => /^\d+$/.test(o.value.trim()) || /^\d+$/.test(o.text.trim()))) continue;
      const deger = (o) => Number((/^\d+$/.test(o.value.trim()) ? o.value : o.text).trim()) || 0;
      const hepsi = sec.find((o) => /t[üu]m[üu]|hepsi|all/i.test(o.text));
      const en = hepsi || [...sec].sort((a, b) => deger(b) - deger(a))[0];
      if (en && (hepsi || deger(en) >= 25) && s.value !== en.value) { s.value = en.value; s.dispatchEvent(new Event("change", { bubbles: true })); oldu = true; }
    }
    return oldu;
  });
  if (degisti) { await sessiz(sayfa.waitForLoadState("networkidle")); await sayfa.waitForTimeout(2500); }

  // 4) En çok satırlı tabloyu oku (sayfalanmışsa sonraki sayfalara geç)
  const tabloOku = () => sayfa.evaluate((secici) => {
    const adaylar = secici ? [...document.querySelectorAll(secici)] : [...document.querySelectorAll("table")];
    const t = adaylar.sort((a, b) => (b.rows?.length || 0) - (a.rows?.length || 0))[0];
    if (!t) return [];
    if (t.rows) return [...t.rows].map((r) => [...r.cells].map((c) => c.innerText.replace(/\s+/g, " ").trim()));
    return [...t.children].map((r) => [...r.children].map((c) => c.innerText.replace(/\s+/g, " ").trim())); // tablo olmayan ızgara
  }, ayar.tablo);
  const satirlar = await tabloOku();
  if (!satirlar.length) throw new Error("Stok sayfasında tablo bulunamadı (STOK_LISTE_ADRESI doğru mu?).");
  const baslik = satirlar[0].join("|");
  const gorulen = new Set(satirlar.map((r) => r.join("|")));
  let sayfaSayisi = 1;
  for (; sayfaSayisi < 80; sayfaSayisi++) {
    const sonraki = sayfa.locator("a:visible, button:visible").filter({ hasText: /^\s*(›|»|>|sonraki|ileri|next)\s*$/i })
      .or(sayfa.locator('[rel=next]:visible, [aria-label*="next" i]:visible, [aria-label*="sonraki" i]:visible, [title*="sonraki" i]:visible, a[class*="next" i]:visible, button[class*="next" i]:visible, li[class*="next" i]:visible > a, li[class*="next" i]:visible > button')).first();
    if (!(await sonraki.count())) break;
    const pasif = await sonraki.evaluate((el) => el.disabled || el.getAttribute("aria-disabled") === "true" || /disabled|pasif/.test(el.className + " " + (el.parentElement?.className || "")));
    if (pasif) break;
    await sonraki.click();
    await sessiz(sayfa.waitForLoadState("networkidle"));
    await sayfa.waitForTimeout(1200);
    let yeni = 0;
    for (const r of await tabloOku()) { const k = r.join("|"); if (k === baslik || gorulen.has(k)) continue; gorulen.add(k); satirlar.push(r); yeni++; }
    if (!yeni) break;
  }
  console.log(`Okundu: ${satirlar.length - 1} satır, ${sayfaSayisi} sayfa`);

  // 5) Botun sunucusuna gönder
  const r = await fetch(`${ayar.api}/api/stok-aktar`, { method: "POST", headers: { "content-type": "application/json", "x-stok-anahtari": ayar.anahtar }, body: JSON.stringify({ program: ayar.program, satirlar }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Sunucu kabul etmedi (${r.status}): ${j.hata || ""}`);
  console.log(j.degismedi ? `Liste değişmemiş (${j.adet} cihaz)` : `Botun stoğu güncellendi: ${j.adet} cihaz`);
} finally {
  await tarayici.close();
}
