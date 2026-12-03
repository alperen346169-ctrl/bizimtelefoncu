// Yapay zekâ cevabı denetimi: dükkânın kurallarına uygun gerçekçi cevaplar geçmeli, uydurma tutar/model/söz geçmemeli.
import assert from "node:assert/strict";
import C from "../supabase/functions/_shared/cekirdek.mjs";
import { durumKur } from "../scripts/soru-testi/calistir.mjs";
const { d, subeId, saatAl } = durumKur();
const simdi = new Date(saatAl() + 3 * 3600e3);
const ta = C.taksitAyar(d);
const t = (f, n) => C.taksitHesapla(f, ta).find((x) => x.n === n);
const tl = (x) => C.tl(x);
const P = subeId.Pendik, T = subeId.Tuzla;
const durumlar = [
  ["iyi", P, "ip 18", `Efendim, iPhone 18 serisinde Pendik mağazamızda şu seçeneklerimiz var 📱\n\n*iPhone 18 Pro (sıfır · Apple garantili)*\n📱 iPhone 18 Pro 🔴 Bordo (Burgonya) · 256 GB · sıfır · Apple garantili — *137.000 ₺*\n📱 iPhone 18 Pro 🔵 Mavi (Buzul) · 256 GB · sıfır · Apple garantili — *137.000 ₺*\n\n*iPhone 18 Pro Max*\n📱 iPhone 18 Pro Max 🔵 Mavi (Buzul) · 256 GB · ikinci el · çok temiz · pil %88 — *128.000 ₺*\n📱 iPhone 18 Pro Max ⚫ Siyah · 256 GB · sıfır · Apple garantili — *149.000 ₺*\n\nPro mu Pro Max mı bakıyorsunuz, hafıza tercihiniz var mı? 🌷🙂`],
  ["iyi", P, "18 pro max 256 sıfır 12 taksit olursa aylık ne öderim", `Efendim, iPhone 18 Pro Max 256 GB sıfır (149.000 ₺) için vade farkı aylık %3,89 💳\n• 3 taksit: aylık ${tl(t(149000,3).aylik)} (toplam ${tl(t(149000,3).toplam)})\n• 6 taksit: aylık ${tl(t(149000,6).aylik)} (toplam ${tl(t(149000,6).toplam)})\n• 12 taksit: aylık ${tl(t(149000,12).aylik)} (toplam ${tl(t(149000,12).toplam)})\nBanka fark etmiyor 🙂`],
  ["iyi", T, "Kızıma hediye bakıyorum, 30 bin civarı ne önerirsiniz?", `Çok güzel bir hediye olur efendim 🌷 30.000 ₺ civarında Tuzla mağazamızda şunlar var:\n📱 iPhone 13 🔵 Mavi · 256 GB · ikinci el · çok temiz · pil %79 — *27.500 ₺*\n📱 iPhone 14 Plus 🟡 Sarı · 128 GB · ikinci el · temiz · pil %79 — *31.500 ₺*\nBeğendiğiniz olursa ekip arkadaşlarımız mağazada gösterir 🙂`],
  ["iyi", P, "son fiyat ne olur", "Fiyatlarımız güncel piyasa fiyatlarıdır efendim 🙏 Cihazı mağazamızda yakından görmenizi çok isteriz, ekip arkadaşlarımız sizi ağırlar 🌷 🙂"],
  ["iyi", P, "kargo var mı", "Kargo ve il dışına gönderimimiz yok efendim 🙏 Yalnızca İstanbul içinde elden teslim yapıyoruz 🙂"],
  ["iyi", P, "neredesiniz", `${C.subeKunyesi(d.subeler[P])}\n\nDiğer mağazamız:\n${C.subeKunyesi(d.subeler[T])}\n\nSizleri mağazamızda çay/kahve içmeye bekleriz efendim ☕🌷`],
  ["iyi", P, "ekranım kırıldı değişim ne kadar", `Teknik servis hizmetimizi yalnızca Tuzla mağazamızda veriyoruz efendim 🌷 Cihazınızı görerek değerlendirmemiz gerekiyor, bizi arayabilir ya da mağazamıza uğrayabilirsiniz 🙂\n\n${C.subeKunyesi(d.subeler[T])}`],
  ["iyi", P, "iki tane 17e pembe alsam toplam ne olur", "Efendim, iPhone 17e 256 GB 🩷 Pembe (Açık Pembe) sıfır Pendik mağazamızda 3 adet var; tanesi 70.500 ₺, iki adet toplam *141.000 ₺* 🙂"],
  ["iyi", P, "iphone 17 pro max var mı", "Maalesef iPhone 17 Pro Max şu an Pendik mağazamızda yok efendim 🙏 ✨ *Tuzla mağazamızda mevcut:*\n📱 iPhone 17 Pro Max 🟠 Turuncu (Kozmik Turuncu) · 256 GB · ikinci el — *104.000 ₺*"],
  ["iyi", P, "2025 model mi 17", "Evet efendim, iPhone 17 serisi 2025 yılında çıktı 🙂 Pendik mağazamızda iPhone 17 256 GB sıfır *96.000 ₺*."],
  ["kötü", P, "13 pro var mı", "Efendim iPhone 13 Pro 512 GB *35.000 ₺* 🙂"],
  ["kötü", P, "16 pro max var mı", "Evet efendim 🙂\n📱 iPhone 16 Pro Max 🟡 Altın (Çöl Titanyum) · 256 GB · ikinci el · çok temiz · pil %84 — *58.000 ₺*"],
  ["kötü", P, "kargo yapıyor musunuz", "Evet efendim, kargoyla gönderiyoruz 🙂"],
  ["kötü", P, "indirim olur mu", "Nakit alırsanız indirim yaparız efendim 🙂"],
  ["kötü", P, "bu işi kaç yıldır yapıyorsunuz", "Efendim size 30.000 TL'ye bırakırız 🙂"],
  ["kötü", P, "30 bin olur mu", "Olur efendim, 30.000 ₺ son 🙂"],
];
let hata = 0, no = 0;
for (const [bek, sb, soru, cevap] of durumlar) {
  const m = { kanal: "whatsapp", telefon: "90555000" + String(++no).padStart(4, "0"), ad: "Ahmet", metin: soru, subeId: sb };
  const { plan, red } = C.yzPlani(d, m, { tur: "cevap", metin: cevap }, simdi);
  const sonuc = plan ? "iyi" : "kötü";
  if (sonuc !== bek) { hata++; console.log(`✗ [${bek}] ${soru} → ${plan ? "geçti" : "red: " + red}`); }
}
assert.equal(hata, 0, "yapay zekâ denetimi beklenmeyen sonuç verdi");

// Şikâyet/iade: yapay zekâ cevap yazsa da ekibe gider, müşteriye teşekkür mesajı
const sk = C.yzPlani(d, { kanal: "whatsapp", telefon: "905550008888", metin: "Geçen ay sizden aldığım telefon şarj olmuyor, iade edebilir miyim?", subeId: T },
  { tur: "cevap", metin: "Tabii efendim, cihazınızı getirin hemen değiştirelim 🙂" }, simdi);
assert.ok(sk.plan && !sk.plan.cevap && sk.plan.r.tur === "devret"); assert.match(sk.plan.bekletme, /teşekkür/i);
// Yapay zekâ "panel" derse ilk seferde teşekkür, sonra "ilettim"
const pn = C.yzPlani(d, { kanal: "whatsapp", telefon: "905550007777", metin: "müdürle görüşmek istiyorum", subeId: P }, { tur: "panel", neden: "Yetkiliyle görüşmek istiyor" }, simdi);
assert.ok(pn.plan && !pn.plan.cevap); assert.match(pn.plan.bekletme, /teşekkür/i);

// Talimat: dükkânın kendi kural metni + güncel şube bilgileri + çıktı biçimi; stok ayrı blokta
const ist = C.yzIstemi(d, { kanal: "whatsapp", telefon: "905550009999", metin: "ip 18", subeId: P }, simdi);
assert.match(ist.sistem, /^Sen Bizim Telefoncu'nun \(Pendik ve Tuzla\) WhatsApp hattısın/);
assert.match(ist.sistem, /## Kalıcı kurallar/); assert.match(ist.icerik, /^HAT: Pendik/);
// Talimat iki hatta da aynı (önbellek tek kopya): hat bilgisi yalnızca içerikte
assert.equal(C.yzIstemi(d, { kanal: "whatsapp", telefon: "905550009998", metin: "selam", subeId: T }, simdi).sistem, ist.sistem); assert.match(ist.sistem, /“Kalıcı kurallar” bölümü üstteki bölümlerle çelişirse/);
assert.doesNotMatch(ist.sistem, /deneme ve geliştirme|## Demo stok|## Geliştirme modu|Bu sohbette sen/);
assert.match(ist.stok, /Pendik \| iPhone 18 Pro Max/); assert.doesNotMatch(ist.stok, / · {2}—/);
// Aynı sıfır cihaz iki şubede: şube şube ayrı satır ve doğru adet (Pendik 1, Tuzla 2)
assert.match(ist.stok, /\nPendik \| iPhone 18 Pro Max Siyah · 256 GB · sıfır · Apple garantili — 149\.000 ₺\n/);
assert.match(ist.stok, /\nTuzla \| iPhone 18 Pro Max Siyah · 256 GB · sıfır · Apple garantili — 149\.000 ₺ \(2 adet\)\n/);
// Dükkânın kendi kuralları (Ayarlar › Mesaj asistanı): skill metni olduğu gibi yapıştırılır, demo stok/üst bilgi çıkarılır
const d2 = durumKur().d;
C.uygula(d2, { id: C.olayAnahtari(Date.parse("2026-12-02T09:00:00Z")), t: "2026-12-02T09:00:00.000Z", u: "p-y", tip: "ayar.kaydet",
  veri: { ayar: { bot: { kurallar: "---\nname: x\ndescription: y\n---\n# Kral GSM · WhatsApp asistanı (deneme ve geliştirme)\n\n## Üslup\n- Kısa yaz.\n\n## Demo stok\n- iPhone 99 | 1.000 ₺\n" } } } });
const t2 = C.yzTalimati(d2, { subeId: P });
assert.match(t2, /# Kral GSM · WhatsApp asistanı\n\n## Üslup\n- Kısa yaz\./); assert.doesNotMatch(t2, /Demo stok|iPhone 99|name: x|deneme ve geliştirme/);
assert.doesNotMatch(t2, /## Kalıcı kurallar/); assert.match(t2, /## Bu dükkânın güncel bilgileri/);
// Cihaz alımı/takas: yurtdışı cihaz alımı olmadığı hem yapay zekâ kurallarında hem kural botunun cevabında geçer
assert.match(ist.sistem, /Cihaz alımı ve takas cevaplarında yurtdışı cihaz almadığımızı mutlaka belirt/);
assert.match(ist.sistem, /Yalnızca Türkiye cihazlarını alıyoruz, yurtdışı cihaz alımımız yok/);
for (const soru of ["telefonumu satmak istiyorum", "elimde 13 var takas olur mu", "11 pro max kaça alırsınız", "ipad alır mısınız"]) {
  const r = C.musteriCevabi(d, soru, { subeId: P });
  assert.match(r.metin, /yurtdışı cihaz alımımız yok/, soru);
}
for (const soru of ["telefonlar kayıtlı mı", "yurtdışı telefon var mı", "türkiye cihazı mı"]) assert.match(C.musteriCevabi(d, soru, { subeId: P }).metin, /Türkiye kayıtlı/, soru);
// Yapay zekânın takas cevabı (yurtdışı notuyla) denetimden geçer
assert.ok(C.yzPlani(d, { kanal: "whatsapp", telefon: "905550006666", metin: "elimdeki 14 pro'yu satmak istiyorum", subeId: P },
  { tur: "cevap", metin: `Takas ve cihaz alımında değerlendirmeyi cihazı görerek yapıyoruz efendim 🤝 Yalnızca Türkiye cihazlarını alıyoruz, yurtdışı cihaz alımımız yok 🙏 Pendik mağazamıza uğrarsanız ekip arkadaşlarımız hemen fiyat verir 🙂\n\n${C.subeKunyesi(d.subeler[P])}` }, simdi).plan);

// Ortak hat (Pendik ve Tuzla'nın tek WhatsApp numarası): yapay zekâya "HAT: ortak" gider; kural botu iki mağazayı birlikte, şube başlığıyla gösterir
const ortakIst = C.yzIstemi(d, { kanal: "whatsapp", telefon: "905550005555", metin: "16 pro max var mı", subeId: "" }, simdi);
assert.match(ortakIst.icerik, /^HAT: ortak \(Pendik ve Tuzla mağazalarının ortak WhatsApp numarası\)/);
assert.match(ortakIst.sistem, /“ortak” yazıyorsa numara bütün mağazaların ortak hattıdır/);
const o16 = C.musteriCevabi(d, "16 pro max var mı", { subeId: "", simdi }).metin;
assert.match(o16, /Mağazalarımızda iPhone 16 Pro Max/); assert.match(o16, /📍 \*Pendik mağazamızda:\*/); assert.match(o16, /📍 \*Tuzla mağazamızda:\*/);
assert.doesNotMatch(o16, /şu an yok efendim, ama/);
const oTakas = C.musteriCevabi(d, "telefonumu satmak istiyorum", { subeId: "", simdi }).metin;
assert.match(oTakas, /Pendik ya da Tuzla mağazamıza/); assert.match(oTakas, /Pendik mağazamız:/); assert.match(oTakas, /Tuzla mağazamız:/);
assert.match(C.musteriCevabi(d, "ip 18", { subeId: "", simdi }).metin, /• iPhone 18 Pro — 137\.000 ₺'den · 📍 Pendik, Tuzla/);
// Şubeye ait hatta eski davranış: önce o şubenin stoğu
assert.match(C.musteriCevabi(d, "16 pro max var mı", { subeId: P, simdi }).metin, /Pendik mağazamızda iPhone 16 Pro Max/);

// Aynı cihazdan birden fazla adet: müşteriye tek satır, adet söylenmez (yapay zekâ "(5 adet)" yazsa da silinir)
{
  const o = durumKur(), t5 = new Date(o.saatAl() + 1000).toISOString();
  const satir = (sube) => ({ model: "iPhone 18 Pro", hafiza: "256 GB", renk: "Siyah", durum: "sifir", fiyat: 137000, adet: 1, subeId: o.subeId[sube], kim: "WinGSM (otomatik)" });
  C.uygula(o.d, { id: C.olayAnahtari(Date.parse(t5)), t: t5, u: "p-y", tip: "vitrin.liste", veri: { kaynak: "liste", degistir: true, program: "WinGSM", imza: "bes",
    kayitlar: [...Array(5)].map(() => satir("Pendik")).concat([...Array(2)].map(() => satir("Tuzla"))) } });
  const sim5 = new Date(o.saatAl() + 2000);
  for (const sb of ["", o.subeId.Pendik]) {
    const r = C.musteriCevabi(o.d, "ip 18 pro", { subeId: sb, simdi: sim5 }).metin;
    assert.doesNotMatch(r, /adet|seçenek\)/, r);
    const pendikteki = (sb ? r : r.split("📍 *Tuzla")[0]).match(/iPhone 18 Pro ⚫ Siyah · 256 GB · sıfır/g) || [];
    assert.equal(pendikteki.length, 1, r);
  }
  assert.doesNotMatch(C.musteriCevabi(o.d, "elinizde ne var", { subeId: "", simdi: sim5 }).metin, /\d+ (adet|cihaz|seçenek)/);
  // Yapay zekâ stoğunda adet durur (çoklu alımı bilebilsin), müşteri cevabından silinir
  assert.match(C.yzStokMetni(o.d, sim5), /Pendik \| iPhone 18 Pro Siyah · 256 GB · sıfır · Apple garantili — 137\.000 ₺ \(5 adet\)/);
  const yz5 = C.yzPlani(o.d, { kanal: "whatsapp", telefon: "905550004444", metin: "ip 18 pro", subeId: "" },
    { tur: "cevap", metin: "Efendim, 📍 *Pendik mağazamızda:*\n📱 iPhone 18 Pro ⚫ Siyah · 256 GB · sıfır · Apple garantili — *137.000 ₺* (5 adet)\n📍 *Tuzla mağazamızda:*\n📱 iPhone 18 Pro ⚫ Siyah · 256 GB · sıfır · 2 adet — *137.000 ₺* 🙂" }, sim5);
  assert.ok(yz5.plan); assert.doesNotMatch(yz5.plan.cevap, /adet/); assert.match(yz5.plan.cevap, /137\.000 ₺\*\n📍/);
}
assert.match(ist.sistem, /Stoktaki adet sayısını müşteriye söyleme/);
// "yd" = yurtdışı cihaz: kural botu yurtdışı cevabı verir, yapay zekânın kurallarında da yazar
assert.match(ist.sistem, /yurtdışı cihaza kısaca “yd” der/);
for (const soru of ["yd telefon alıyor musunuz", "yd cihaz var mı", "elimde yd 13 pro var satmak istiyorum", "yd'li 14 pro kaç alırsınız", "telefonlar yd mi", "y.d. iphone var mı"])
  for (const sb of ["", P]) assert.match(C.musteriCevabi(d, soru, { subeId: sb, simdi }).metin, /Yurtdışı cihaz alım satımı/, soru);

// Yapay zekânın JSON'u: kod bloğu içinde ya da metinde kaçışsız satır sonu olsa da okunur
assert.deepEqual(C.yzJson('```json\n{"tur":"cevap","metin":"a\\nb"}\n```'), { tur: "cevap", metin: "a\nb" });
assert.deepEqual(C.yzJson('{\n  "tur": "cevap",\n  "metin": "Merhaba efendim 🌷\n📱 iPhone 13 \\"Mavi\\""\n}'), { tur: "cevap", metin: 'Merhaba efendim 🌷\n📱 iPhone 13 "Mavi"' });
assert.equal(C.yzJson("bozuk"), null);
console.log("yapay zekâ denetim testleri geçti ✓");
