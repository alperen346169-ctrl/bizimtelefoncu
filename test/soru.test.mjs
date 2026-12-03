// Müşteri botu: 1000+ gerçekçi soruyla (tools/soru-testi) toplu deneme. Kural botunun anlamadığı ya da
// kurallara uymayan (efendim sayısı, emoji, beklenen bilgi, yasak içerik) cevap oranı düşük kalmalı.
//   node test/soru.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { calistir, durumKur, konusma } from "../scripts/soru-testi/calistir.mjs";

// Hem şubeye ait hat (Pendik/Tuzla numarası) hem iki mağazanın ortak hattı (subeId boş) denenir
for (const [tohum, ortak] of [[42, false], [7, false], [42, true], [7, true]]) {
  const sonuc = calistir({ tohum, ortak });
  assert.ok(sonuc.length >= 1000, `en az 1000 mesaj denenmeli (${sonuc.length})`);
  const hata = sonuc.filter((x) => x.tur === "HATA");
  assert.equal(hata.length, 0, "bot hata vermemeli: " + hata.map((x) => x.metin + " → " + x.sorun).join(" | "));
  const anlamadi = sonuc.filter((x) => x.sorun.includes("anlamadı"));
  assert.ok(anlamadi.length <= sonuc.length * 0.005, `anlamadığı mesaj çok: ${anlamadi.length} (${anlamadi.slice(0, 5).map((x) => x.metin).join(" | ")})`);
  const sorunlu = sonuc.filter((x) => x.sorun.length && !/^Hello/.test(x.giden));
  assert.ok(sorunlu.length <= sonuc.length * 0.02, `sorunlu cevap çok: ${sorunlu.length} (${sorunlu.slice(0, 5).map((x) => `${x.metin} → ${x.sorun}`).join(" | ")})`);
  for (const x of sonuc) assert.ok((x.giden.match(/efendim/gi) || []).length <= 2, `fazla "efendim": ${x.metin} → ${x.giden}`);
  console.log(`soru testi (tohum ${tohum}${ortak ? ", ortak hat" : ""}): ${sonuc.length} mesaj, ${sonuc.length - sorunlu.length} sorunsuz, ${anlamadi.length} anlaşılamadı`);
}
// Çok mesajlı gerçekçi konuşmalar: devam soruları önceki cihaza göre cevaplanır
{
  const o = durumKur();
  const [selam, butce, kiyas, pil, taksit, veda] = konusma(o, "905551110001", "Pendik", ["Selamün aleyküm", "kızıma iphone bakıyorum 30 bin civarı ne önerirsiniz", "13 mü alayım 14 mü", "14ün pili kaç", "6 taksit olursa aylık ne öderim", "tamam akşam uğrarım"]);
  assert.match(selam.giden, /^Aleyküm selam efendim, hoş geldiniz 🌷 Ben Selin/);
  assert.match(butce.giden, /30\.000 ₺ civarı/); assert.ok((butce.giden.match(/📱 iPhone/g) || []).length >= 3);
  assert.match(kiyas.giden, /\*iPhone 13\*/); assert.match(kiyas.giden, /\*iPhone 14\*/);
  assert.match(pil.giden, /iPhone 14 pil durumları/); assert.doesNotMatch(pil.giden, /Kredi kartına/);
  assert.match(taksit.giden, /6 taksitte aylık tutarlar/); assert.match(taksit.giden, /iPhone 14/);
  assert.match(veda.giden, /Memnuniyetle bekleriz/);
  const [, degisen, fatura, adres, sag] = konusma(o, "905551110002", "Tuzla", ["merhaba 16 pro max var mı", "değişen var mı", "faturası var mı", "neredesiniz", "teşekkürler"]);
  assert.match(degisen.giden, /değişen parça durumu/); assert.match(degisen.giden, /değişen: arka kapak/); assert.match(degisen.giden, /değişen parça yok/);
  assert.match(fatura.giden, /faturalıdır/);
  assert.match(adres.giden, /^Adres bilgilerimiz efendim 📍\n\n📍 \*Tuzla/);
  assert.match(sag.giden, /^Rica ederiz efendim/);
  const [yalniz] = konusma(o, "905551110003", "Pendik", ["değişen var mı"]);
  assert.match(yalniz.giden, /Hangi cihaz için soruyorsunuz/);
  for (const x of [selam, butce, kiyas, pil, taksit, veda, degisen, fatura, adres, sag, yalniz]) assert.equal((x.giden.match(/efendim/gi) || []).length, 1, x.metin + " → " + x.giden);
}
console.log("soru testleri geçti ✓");
