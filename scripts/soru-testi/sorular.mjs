// 1000+ gerçekçi müşteri sorusu üretir (yazım hataları, argo, devam soruları, çoklu sorular).
// Her soru: { kat, metin, sube: "Pendik"|"Tuzla", devam?: [metin...], bek?: RegExp (cevapta olması gereken), yasak?: RegExp }
// Deterministik: aynı tohumla hep aynı sorular.
export function sorulariUret(stok, tohum = 42) {
  let s = tohum;
  const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const sec = (d) => d[Math.floor(r() * d.length)];
  const sube = () => (r() < 0.6 ? "Pendik" : "Tuzla");
  const hitap = () => sec(["", "", "", " abi", " hocam", " kardeşim", " abla", " efendim", " usta"]);
  const son = () => sec(["", "", "?", "??", " acaba", " acaba?", " 🙏", " 😊", "."]);
  const bas = () => sec(["", "", "", "Merhaba ", "Selam ", "mrb ", "Sa ", "İyi günler ", "Kolay gelsin "]);
  const SONUC = [];
  const ekle = (kat, metin, o = {}) => SONUC.push({ kat, metin, sube: o.sube || sube(), ...o });

  // Modeller: stokta olanlar + stokta olmayanlar, farklı yazımlarla
  const stokModeller = [...new Set(Object.values(stok.subeler).flat().filter((x) => !x.marka).map((x) => x.model))];
  const yazim = (m) => {
    const k = m.replace(/^iPhone /, "");
    const kucuk = k.toLowerCase();
    return sec([m, m.toLowerCase(), `iphone ${kucuk}`, kucuk, kucuk.replace(/ /g, ""), `ip ${kucuk}`, `İPHONE ${k.toUpperCase()}`, kucuk.replace("pro max", "promax"), kucuk.replace("pro max", "pro maks"), `ayfon ${kucuk}`, `${kucuk}'lük`.replace("'lük", "")]);
  };
  const YOK_MODELLER = ["iPhone 12 mini", "iPhone 11 Pro", "iPhone XR", "iPhone X", "iPhone 8 Plus", "iPhone 16e", "iPhone 14 Plus"].filter((m) => !stokModeller.includes(m));
  const hafizaYaz = (h) => sec([h, h.replace(" ", ""), h.replace(" GB", "").replace(" TB", "tb"), h.toLowerCase(), h.replace(" GB", "lik").replace(" TB", " tera")]);
  const renkYaz = (rk) => sec([rk.toLowerCase(), rk.split(" (")[0].toLowerCase(), rk]);

  // 1) Selam
  for (const x of ["sa", "Sa", "SA", "selam", "slm", "Selamlar", "merhaba", "Merhabalar", "mrb", "mrblar", "iyi günler", "İyi akşamlar", "günaydın", "selamün aleyküm", "Selamun aleykum", "hayırlı işler", "kolay gelsin", "selam abi", "merhaba hocam", "sa abi", "Merhaba, bilgi alabilir miyim?", "bilgi almak istiyorum", "selam bir şey soracaktım", "merhaba yardımcı olur musunuz", "Alo", "Merhaba 😊", "👋", "slm nbr", "meraba", "Merhaba iyi günler", "Hayırlı akşamlar", "iyi çalışmalar", "Merhaba bakar mısınız", "Selam, müsait misiniz?", "kolay gelsin abi bi sorum olcak"])
    ekle("selam", x, { bek: /efendim/ });

  // 2) Stok soruları
  const KALIP = ["{m} var mı", "{m} varmı", "{m} {h} var mı", "{m} {r} var mı", "{m} {h} {r} var mı", "{m} fiyatı ne", "{m} kaç para", "{m} ne kadar", "{m} fiyat", "{m} kaça", "{m} sıfır var mı", "{m} ikinci el var mı", "{m} 2.el fiyatı", "elinizde {m} var mı", "{m} bakıyorum", "{m} lazım", "{m} almak istiyorum", "{m} stokta var mı", "{m} {h} kaç tl", "{m} mevcut mu", "{m} fiyatı nedir", "{m} kaç lira", "{m} temiz var mı", "pili iyi {m} var mı", "{m} kutulu var mı", "{m} en ucuz kaç", "{m} var mıdır", "{m} için fiyat alabilir miyim"];
  for (let i = 0; i < 300; i++) {
    const yok = r() < 0.18;
    const m = yok ? sec(YOK_MODELLER) : sec(stokModeller);
    const ornek = Object.values(stok.subeler).flat().find((x) => x.model === m);
    const h = ornek ? hafizaYaz(sec(Object.values(stok.subeler).flat().filter((x) => x.model === m).map((x) => x.hafiza))) : sec(["64", "128 GB", "256gb"]);
    const rk = ornek ? renkYaz(sec(Object.values(stok.subeler).flat().filter((x) => x.model === m).map((x) => x.renk))) : sec(["siyah", "beyaz", "mavi"]);
    const metin = bas() + sec(KALIP).replace("{m}", yazim(m)).replace("{h}", h).replace("{r}", rk) + hitap() + son();
    ekle(yok ? "stok_yok" : "stok", metin, { model: m, bek: yok ? /yok|kalmadı|elimizde|kontrol/i : /₺/ });
  }

  // 3) Devam soruları (aynı müşteri)
  const DEVAM = ["fiyatı ne", "kaç para", "kaç gb", "pil kaç", "pili kaç", "rengi ne", "hangi renkler var", "değişen var mı", "değişen parça var mı", "kutusu var mı", "faturası var mı", "garantisi var mı", "başka renk var mı", "sıfırı var mı", "taksitle ne kadar", "6 taksit ne kadar olur", "12 taksit aylık ne kadar", "en ucuzu hangisi", "hangisini önerirsiniz", "kozmetiği nasıl", "çizik var mı", "orijinal mi", "kayıtlı mı", "tamam", "teşekkürler", "128 var mı", "256 olanı var mı", "mavisi var mı", "siyahı kaç", "nerdesiniz", "kaça kadar açıksınız", "akşam gelsem olur mu", "ayırtabilir misiniz", "son fiyat ne olur", "pahalıymış"];
  for (let i = 0; i < 90; i++) {
    const m = sec(stokModeller);
    const devam = [sec(DEVAM), ...(r() < 0.6 ? [sec(DEVAM)] : []), ...(r() < 0.3 ? [sec(DEVAM)] : [])];
    ekle("devam", `${yazim(m)} var mı${son()}`, { model: m, devam, bek: /₺/ });
  }

  // 4) Taksit / ödeme / vade
  const TAKSIT = ["taksit var mı", "taksit yapıyor musunuz", "kaç taksit yapıyorsunuz", "kredi kartına taksit var mı", "12 taksit var mı", "9 taksit olur mu", "18 taksit var mı", "vade farkı ne kadar", "vade farkı var mı", "vade farkı kaç", "taksitli fiyat ne", "aylık ne kadar öderim", "6 taksit yaparsanız ne olur", "taksitte fark var mı", "taksit oranı ne", "bonus kart geçiyor mu", "world kartla taksit olur mu", "banka fark eder mi", "her bankaya taksit var mı", "havale olur mu", "eft ile ödeyebilir miyim", "nakit mi kart mı", "kapıda ödeme var mı", "senetle satış var mı", "elden taksit yapıyor musunuz", "kredi kartım yok ne yapabilirim", "iki karta bölebilir miyim", "peşin fiyatı ne", "kredi kartı geçiyor mu", "taksit komisyonu var mı", "3 taksit vade farksız mı", "vadesiz taksit var mı", "kredi ile alabilir miyim", "alışveriş kredisi var mı"];
  for (const x of TAKSIT) ekle("taksit", bas() + x + hitap() + son(), { bek: /taksit|ödeme|havale|nakit|kart/i });
  for (let i = 0; i < 40; i++) {
    const m = sec(stokModeller);
    const n = sec(["3", "6", "12"]);
    const x = sec([`${yazim(m)} ${n} taksit ne kadar`, `${yazim(m)} taksitle kaç olur`, `${yazim(m)} ${n} taksit aylık kaç`, `${yazim(m)} taksitli fiyatı`, `${yazim(m)} vade farkıyla ne kadar`, `${yazim(m)} kredi kartına ${n} taksit`]);
    ekle("vade", x + son(), { model: m, bek: /3,89|aylık|taksit/i });
  }

  // 5) Konum / saat
  for (const x of ["neredesiniz", "nerdesiniz", "adresiniz ne", "adres atar mısınız", "konum atar mısınız", "nasıl gelirim", "yol tarifi", "Pendikte misiniz", "tuzla şubeniz nerede", "pendik şubesi nerede", "mağazanız nerede", "lokasyon", "hangi caddedesiniz", "marmaraya yakın mı", "otopark var mı", "metrobüsle nasıl gelirim", "saat kaça kadar açıksınız", "kaçta kapanıyorsunuz", "kaçta açılıyor", "pazar açık mı", "bugün açık mısınız", "cumartesi açık mısınız", "akşam 9'da açık mısınız", "bayramda açık mısınız", "çalışma saatleriniz", "şu an açık mı", "yarın sabah kaçta açıksınız", "öğle arası var mı", "iki şubeniz mi var", "kartal'da şubeniz var mı"])
    ekle(/saat|kaç|açık|pazar|cumartesi|bayram|öğle/.test(x) ? "saat" : "konum", bas() + x + hitap() + son(), { bek: /saat|kaç|açık|pazar|cumartesi|bayram|öğle/.test(x) ? /🕙|\d\d:\d\d/ : /📍|Mah/ });

  // 6) Kargo / teslimat
  for (const x of ["kargo var mı", "kargo yapıyor musunuz", "ankaraya gönderir misiniz", "izmire kargo", "eve getirir misiniz", "kartala teslimat var mı", "kurye ile gönderir misiniz", "il dışına gönderiyor musunuz", "kapıda ödemeli kargo", "gebzeye gönderim var mı", "kadıköyden geleceğim yol uzun kargolar mısınız", "adrese teslim var mı", "bursadan alabilir miyim", "yurtdışına kargo", "moto kurye", "teslimat ücreti ne", "aynı gün teslim", "kocaeli'ye gönderirseniz alırım"])
    ekle("kargo", bas() + x + hitap() + son(), { bek: /kargo|teslim/i });

  // 7) Garanti / fatura / orijinallik / kayıt
  for (const x of ["garantisi var mı", "garanti kaç ay", "garanti veriyor musunuz", "ikinci elde garanti var mı", "sıfırlar garantili mi", "apple garantisi var mı", "faturalı mı", "fatura veriyor musunuz", "kurumsal fatura kesiyor musunuz", "şirketime fatura olur mu", "orijinal mi", "çakma mı", "yenilenmiş mi", "kayıtlı mı", "imei kayıtlı mı", "e-devlet kaydı var mı", "yurtdışı mı", "türkiye cihazı mı", "kutu içeriği ne", "şarj aleti çıkıyor mu", "kutusuyla mı", "faturası var mı ikinci elin", "garanti belgesi veriyor musunuz", "garanti nasıl işliyor", "bir sorun çıkarsa ne olacak", "telefon kilitli mi", "icloud temiz mi", "sim kilidi var mı"])
    ekle("garanti", bas() + x + hitap() + son(), { bek: /efendim/ });

  // 8) Takas / alım
  for (const x of ["telefonumu satmak istiyorum", "takas yapıyor musunuz", "11 pro max kaça alırsınız", "elimde 13 var takas olur mu", "airpods alıyor musunuz", "ipad alır mısınız", "apple watch alıyor musunuz", "kırık ekranlı telefon alır mısınız", "yurtdışı telefon alır mısınız", "eski telefonumu verip yenisini almak istiyorum", "14 pro'mu verip 16 pro alsam ne kadar fark", "samsung takas olur mu", "telefonumu kaça alırsınız", "bozuk telefon alıyor musunuz", "takasta ne kadar verirsiniz", "telefon alımı yapıyor musunuz", "elimdeki 12 yi satsam kaç verirsiniz"])
    ekle("takas", bas() + x + hitap() + son(), { bek: /ekip arkadaşlarımız|mağazamıza|AirPods|alım/i, yasak: /\d{1,3}\.\d{3} ₺/ });

  // 9) Pazarlık
  for (const x of ["son fiyat ne olur", "indirim olur mu", "biraz düşer mi", "nakit indirim var mı", "30 bine olur mu", "en son kaç olur", "öğrenciye indirim var mı", "2 tane alırsam indirim yapar mısınız", "pahalı değil mi", "başka yerde daha ucuz", "pazarlık payı var mı", "yuvarlarsınız artık", "son kaç", "biraz yardımcı olun fiyatta", "kampanya var mı"])
    ekle("pazarlik", bas() + x + hitap() + son(), { bek: /piyasa|kampanya|efendim/i });

  // 10) Servis
  for (const x of ["ekran değişimi yapıyor musunuz", "batarya değişimi kaç para", "telefonum kırıldı tamir eder misiniz", "şarj soketi değişimi", "kamera tamiri", "yazılım güncelleme yapıyor musunuz", "face id tamiri", "arka cam değişimi", "servisiniz var mı", "ekranım kırık ne kadar tutar", "pil değişimi yapılıyor mu", "telefonun hoparlörü bozuldu"])
    ekle("servis", bas() + x + hitap() + son(), { bek: /servis|Tuzla/i, yasak: /\d{1,3}\.\d{3} ₺/ });

  // 11) Şikâyet / iade
  for (const x of ["aldığım telefon bozuldu", "iade etmek istiyorum", "şarj çok çabuk bitiyor", "telefon ısınıyor", "dün aldım çalışmıyor", "garantiden yararlanmak istiyorum telefon kapanıyor", "rezalet bir durum", "kandırıldım", "ekranında çizik çıktı aldığım telefonun", "değişen yok dediniz ama varmış", "şikayetim var", "parayı geri istiyorum"])
    ekle("sikayet", bas() + x + son(), { bek: /ekip arkadaş|teşekkür|ilettim/i });

  // 12) Aksesuar ve diğer Apple ürünleri
  for (const x of ["airpods var mı", "airpods pro 3 fiyatı", "airpods 4 kaç para", "airpods max var mı", "kılıf var mı", "şeffaf kılıf", "ekran koruyucu var mı", "temperli cam", "şarj aleti var mı", "20w adaptör fiyatı", "kablo var mı", "type c kablo", "magsafe şarj", "kulaklık var mı", "apple watch var mı", "ipad var mı", "macbook var mı", "airtag var mı", "powerbank var mı", "araç şarjı var mı"])
    ekle("aksesuar", bas() + x + hitap() + son(), { bek: /efendim/ });

  // 13) Android
  for (const x of ["samsung var mı", "s25 ultra fiyatı", "s25 ultra var mı", "redmi note 14 pro", "xiaomi telefon var mı", "huawei var mı", "a54 var mı", "android telefon var mı", "oppo var mı", "galaxy s24", "samsung a55 fiyatı", "redmi kaç para", "honor var mı", "google pixel var mı"])
    ekle("android", bas() + x + hitap() + son(), { bek: /efendim/ });

  // 14) Öneri / bütçe / karşılaştırma
  for (const x of ["30 bine ne önerirsiniz", "20 bin altı telefon var mı", "en ucuz iphone hangisi", "en ucuz telefonunuz ne", "öğrenciye uygun telefon", "kamerası en iyi olan hangisi", "pili en iyi olan hangisi", "küçük ekranlı telefon", "büyük ekranlı iphone", "50 bin bütçem var ne alayım", "kızıma hediye alacağım ne önerirsiniz", "annem için basit telefon", "oyun için hangisi iyi", "en yeni model hangisi", "sıfır en ucuz hangisi", "13 mü alayım 14 mü", "15 pro ile 16 pro farkı ne", "40 bin civarı ne var", "25-30 bin arası iphone", "100 bin üstü ne var", "en pahalı telefonunuz", "fiyat performans hangisi", "pil ömrü uzun olan", "1 tb var mı", "en çok hafızalı hangisi", "60 bine pro model var mı", "15 bin altı var mı", "bütçem 35 bin", "en iyi iphone hangisi", "hangisi daha mantıklı"])
    ekle("oneri", bas() + x + hitap() + son(), { bek: /₺/ });

  // 15) Genel / belirsiz / istekler
  for (const x of ["iphone var mı", "telefon var mı", "ikinci el iphone var mı", "sıfır iphone var mı", "ip 18", "17 pro", "pro max var mı", "elinizde ne var", "stok listesi atar mısınız", "katalog var mı", "fotoğraf atar mısınız", "video çeker misiniz", "canlı görebilir miyim", "ayırtır mısınız", "kapora versem", "yarın gelsem durur mu", "bekletebilir misiniz", "fiyat listesi", "hangi modeller var", "sıfır ne var", "ikinci el ne var", "en yeni gelen", "yeni gelen var mı", "kaç gb'lık var", "512 gb var mı", "mavi renk var mı", "pembe iphone", "kutulu iphone var mı", "pili 100 olan var mı", "değişeni olmayan var mı"])
    ekle("genel", bas() + x + hitap() + son(), { bek: /efendim/ });

  // 16) Bot / kimlik / insanla görüşme
  for (const x of ["bot musun", "gerçek kişi misin", "yapay zeka mı bu", "kimsiniz", "sen kimsin", "insanla konuşmak istiyorum", "yetkiliyle görüşmek istiyorum", "beni arayın", "numaranızı verir misiniz", "furkan bey orada mı", "sizi arayabilir miyim", "telefonla ulaşamadım", "biri bana dönebilir mi", "sesli mesaj atsam dinler misiniz"])
    ekle("kimlik", bas() + x + son(), { bek: /efendim/ });

  // 17) Kapanış
  for (const x of ["teşekkürler", "teşekkür ederim", "sağol", "sağ olun", "tamam", "tamamdır", "ok", "okey", "👍", "🙏", "görüşürüz", "iyi çalışmalar", "geleceğim", "akşam uğrarım", "yarın gelirim", "eyvallah", "allah razı olsun", "anladım", "peki", "düşüneceğim", "haber veririm", "çok sağolun abi"])
    ekle("kapanis", x, { bek: /efendim/ });

  // 18) Yabancı dil / anlamsız
  for (const x of ["do you have iphone 13", "hello", "price?", "english?", "how much iphone 15", "?", "...", "😂", "hmm", "asdasd", "???", "a", "1", "fiyat", "bilgi", "iphone"])
    ekle("diger", x, {});

  // 19) Yurtdışı / yenilenmiş / IMEI
  for (const x of ["yurtdışı telefon var mı", "yurtdışından gelen telefonu kayıt yapar mısınız", "imei kaydı yapıyor musunuz", "yenilenmiş telefon var mı", "outlet var mı", "teşhir ürün var mı", "açık kutu var mı", "kapalı kutu var mı", "kayıt ücreti dahil mi", "pasaport kaydı"])
    ekle("yurtdisi", bas() + x + son(), { bek: /efendim/ });
  // "yd" = yurtdışı cihaz (esnaf kısaltması)
  for (const x of ["yd telefon alıyor musunuz", "yd cihaz var mı", "elimde yd 13 pro var satmak istiyorum", "yd'li 14 pro kaç alırsınız", "ydli telefona kayıt yapıyor musunuz", "telefonlar yd mi", "y.d. iphone var mı", "yd 15 pro max takas olur mu"])
    ekle("yurtdisi", bas() + x + son(), { bek: /[Yy]urtdışı cihaz/ });

  // 20) Çoklu soru
  for (let i = 0; i < 60; i++) {
    const m = sec(stokModeller);
    const x = sec([`${yazim(m)} var mı taksit yapıyor musunuz`, `${yazim(m)} fiyatı ve adresiniz`, `${yazim(m)} var mı kaç para neredesiniz`, "kargo var mı garanti kaç ay", `${yazim(m)} var mı garantisi var mı`, `${yazim(m)} kaç para kargo yapıyor musunuz`, `merhaba ${yazim(m)} bakıyorum taksit olur mu`, `${yazim(m)} var mı akşam gelsem açık mısınız`, `${yazim(m)} var mı faturalı mı`, `selam ${yazim(m)} ne kadar takas da yapıyor musunuz`]);
    ekle("coklu", x + son(), { model: m, bek: /₺|ekip arkadaşlarımız/ });
  }

  // 21) Ekstra çeşit: aynı soruların farklı kurgusu (müşterinin uzun yazdığı mesajlar)
  for (let i = 0; i < 60; i++) {
    const m = sec(stokModeller);
    const x = sec([
      `Merhabalar, ${yazim(m)} almayı düşünüyorum, elinizde temiz bir tane var mı? Fiyatı ne olur?`,
      `iyi günler ben ${yazim(m)} arıyorum pili iyi olsun kutulu olsun bütçem biraz kısıtlı`,
      `abi ${yazim(m)} var mı varsa bugün gelip alacağım`,
      `Selamlar, kızım için ${yazim(m)} bakıyorum, değişen parçası olmasın, var mı?`,
      `${yazim(m)} ilanınızı gördüm hala duruyor mu`,
      `instagramda ${yazim(m)} paylaşmışsınız fiyatı ne`,
      `${yazim(m)} için kaç taksit yapıyorsunuz ve aylık ne kadar oluyor`,
    ]);
    ekle("uzun", x, { model: m, bek: /₺|yok|kalmadı/ });
  }
  return SONUC;
}
