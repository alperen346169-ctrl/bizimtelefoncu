# Bizim Telefoncu Paneli

Stok, satış, alım, servis, kasa, cari ve mesaj paneli. Netlify'da çalışır, veriler bulutta tutulur, iPhone'a uygulama olarak eklenir.

## Veriler nasıl korunuyor

1. **Her işlem ayrı ve değiştirilemez bir kayıttır.** Kayıtlar yalnızca eklenir, hiçbiri üzerine yazılmaz ya da silinmez. Aynı anda iki kişi işlem yaparsa ikisi de sırayla kaydedilir, hiçbiri kaybolmaz (testte 40 eşzamanlı işlemle denendi).
2. **Hızlı açılış için tutulan özet bozulsa bile** tüm durum işlem kayıtlarından birebir yeniden kurulur.
3. **Her gece 03:00'te otomatik yedek** alınır ve tarih adıyla saklanır. Eski yedekler silinmez.
4. **Yönetici, Ayarlar > Yedek ve bilgi bölümünden yedeği istediği zaman JSON olarak indirebilir.** Bu dosyayla `/api/geri-yukle` üzerinden boş bir siteye her şey aynen geri yüklenir.
5. **Gerçek sitede panel hiçbir zaman demo moduna geçmez.** İnternet yoksa "Sunucuya ulaşılamadı" ekranı çıkar; böylece "kaydettim sandım ama kaydolmamış" durumu yaşanmaz.

## Yayına alma (Netlify)

Site: `bizim-telefoncu-panel` (https://bizim-telefoncu-panel.netlify.app)

Netlify ortam değişkenleri:

| Değişken | Ne işe yarar |
|---|---|
| `KURULUM_KODU` | İlk kurulumda istenir. Siteyi başkası senden önce kurmasın diye var. **Tanımlı.** |
| `WA_TOKEN`, `WA_SUBELER`, `META_DOGRULAMA`, `META_UYGULAMA_SIRRI` | WhatsApp Cloud API bağlantısı. `WA_SUBELER` örneği: `numaraKimligi1:Pendik,numaraKimligi2:Tuzla` |
| `IG_TOKEN`, `KANAL_SUBE_INSTAGRAM` | Instagram mesajları |
| `FB_SAYFA_TOKEN`, `KANAL_SUBE_MESSENGER` | Facebook Messenger |
| `TG_TOKEN`, `TG_GIZLI`, `KANAL_SUBE_TELEGRAM` | Telegram botu |
| `WA_EKIP_SABLON` (isteğe bağlı `WA_SABLON_DIL`, varsayılan `tr`) | Mesaj asistanı: 24 saat penceresi kapalıyken ekibe soru gönderilen onaylı WhatsApp şablonunun adı (aşağıya bakın) |
| `IG_GRAPH` | Instagram gönderilerini okuma adresi (varsayılan `https://graph.instagram.com`) |
| `EVOLUTION_URL`, `EVOLUTION_ANAHTAR`, `EVOLUTION_ORNEK`, `EVOLUTION_WEBHOOK_ANAHTARI` (isteğe bağlı `EVOLUTION_SUBELER`, `EVOLUTION_GECIKME_MS`, `BOT_SUSMA_DK`) | WhatsApp'ı Evolution API ile (dükkân numarası QR ile) bağlar; aşağıya bakın |
| `YZ_SOHBET_MODEL` (varsayılan `claude-haiku-5-5`, en ucuz; daha iyi cevap için `claude-sonnet-5-5`, yaklaşık 20 katı fiyat), `YZ_SOHBET_GUNLUK_SINIR` (varsayılan 1500) | Müşteri mesajlarını cevaplayan yapay zekâ modeli ve günlük sınırı. Botun adı (Selin), teknik servis şubesi (Tuzla) ve yapay zekânın kuralları (skill metni) panelden değişir: Ayarlar › Mesaj asistanı |
| `ANTHROPIC_API_KEY` (isteğe bağlı `YZ_MODEL`, `YZ_GUNLUK_SINIR`) | Akıllı asistanın yapay zekâ özellikleri: ekran görüntüsünden ve kimlikten alım formunu doldurma, serbest soru-cevap, ilan yazdırma. Tanımlı değilse bu özellikler kapalı kalır; fiyat önerisi, talep radarı, müşteri takibi, gün sonu özeti ve hazır sorular yine çalışır. |

Netlify'da **Team login / SSO koruması açıksa kapatılmalı**, yoksa personel siteye giremez ve WhatsApp mesajları ulaşmaz. Ayar yeri: Project configuration > Access & security > Visitor access. Panelin kendi PIN girişi zaten var.

## WhatsApp'ı Evolution API ile bağlama (Meta'sız, QR ile)

Dükkânın kendi numarası telefonda WhatsApp Business'ta açık kalır; bot aynı numaradan cevap verir. Resmi olmayan bir yoldur: WhatsApp toplu/istenmeyen mesajda numarayı kapatabilir. Bu yüzden bot yalnızca gelen mesaja cevap verir, toplu mesaj atmaz, cevaptan önce birkaç saniye "yazıyor…" gösterir.

1. Railway'de Evolution API v2 şablonunu kur (Postgres + Redis ile). Global API anahtarını (`AUTHENTICATION_API_KEY`) bir kenara not et.
2. Evolution yöneticisinde bir örnek (instance) aç, örn. `bizimtelefoncu`; QR'ı dükkânın WhatsApp hattının telefonundan *Bağlı cihazlar › Cihaz bağla* ile okut. Bizim Telefoncu'da hat Pendik ve Tuzla'ya **ortak**: tek örnek yeter. (Her şubenin ayrı numarası olan bir dükkânda her numara için ayrı örnek açılır.)
3. Her örneğin webhook ayarı: adres `https://iivxwebijqgqmvvcwosd.supabase.co/functions/v1/api/evolution?anahtar=<EVOLUTION_WEBHOOK_ANAHTARI>`, olay **MESSAGES_UPSERT**, *Webhook by events* kapalı.
4. Supabase › Edge Functions › Secrets: `EVOLUTION_URL` (Railway adresi), `EVOLUTION_ANAHTAR` (global API anahtarı), `EVOLUTION_ORNEK` (`bizimtelefoncu`), `EVOLUTION_WEBHOOK_ANAHTARI` (en az 16 karakterlik rastgele metin), `ANTHROPIC_API_KEY`. **Ortak hatta `EVOLUTION_SUBE` ve `EVOLUTION_SUBELER` girilmez**: mesaj bir şubeye bağlanmaz, bot iki mağazanın stoğunu birlikte, her cihazın hangi mağazada olduğunu yazarak gösterir; konum ve takasta iki mağazanın künyesini verir. (Şubeye ait numaralarda: `EVOLUTION_SUBELER` = `pendik:Pendik,tuzla:Tuzla`.)
5. Sunucuyu yeniden yayınla: `supabase functions deploy api --project-ref iivxwebijqgqmvvcwosd --no-verify-jwt`.

Nasıl davranır:
- Gelen her metin mesajını önce yapay zekâ (Claude, `YZ_SOHBET_MODEL`) cevaplar. Talimatı dükkânın kendi kural metnidir (bizim-telefoncu-whatsapp skill'i, kelimesi kelimesine; panelden kendi metninizi de yapıştırabilirsiniz), üstüne her mesajda panelden güncel şube künyeleri, taksit oranı ve stok eklenir. Stoğa her mesajda en son listeden (WinGSM okuyucusu birkaç dakikada bir + ekibin öğrettikleri) bakar. Talimat ve stok API'ye önbellekli bloklarda gider (değişmedikçe ucuza okunur).
- Cevap gönderilmeden kodla denetlenir: tutarlar stok fiyatı ya da taksit tutarı olmalı, cihaz satırındaki fiyat o modelin fiyatı olmalı, stokta olmayan model "var" denemez, ayırtma/indirim/kargo sözü verilemez. Geçmeyen cevabın yerine kural botunun cevabı gider; şikâyet/iade/arıza ve iki karta bölme her durumda ekibe düşer. Yapay zekâya ulaşılamazsa kural botu cevaplar.
- Yedekteki kural botu 1000'i aşkın gerçekçi müşteri sorusuyla denenir (`scripts/soru-testi/`, `test/soru.test.mjs`): selam, stok, devam soruları ("pili kaç", "değişen var mı", "6 taksit ne kadar"), bütçeye göre öneri, taksit/vade, konum/saat, kargo, garanti/fatura, takas, pazarlık, servis, şikâyet, aksesuar, Android. Üslup: mütevazı ve sade, "efendim" mesajda bir kez, emoji kararında. Rapor için: `node scripts/soru-testi/calistir.mjs` → `scripts/soru-testi/cikti/rapor.md`.
- Taksit: kredi kartına 3, 6, 12 taksit; vade farkı aylık %3,89 × taksit sayısı, banka fark etmez (panelde Ayarlar › Botun cevaplarında kullanılanlar). Cihaz belliyse bot aylık ve toplam tutarı yazar.
- Kurallar (çekirdekte, panel önizlemesi ve canlı deneme sayfası da aynısını kullanır; yapay zekâ talimatı ve denetimi de çekirdekte: `yzIstemi`, `yzPlani`, `yzCevapDenetle`; denetim testi `test/yz-denetim.test.mjs`): cihaz satırlarında renk emojisi, değişen parça yalnızca varsa; yeni müşteriye Selin tanıtımı, aynı gün tekrar selamda kısa karşılama; pazarlıkta sabit nazik cevap (panele düşmez); teknik serviste yalnızca servis şubesinin künyesi; şikâyet/iade/anlaşılmayan mesajda 1. kez teşekkür, 2. kez "ilettim", 3. kez son bilgi, sonrasında sessiz.
- Personel dükkânın telefonundan bir müşteriye yazınca bot o sohbette `BOT_SUSMA_DK` (varsayılan 60) dakika susar; o müşterinin paneldeki bekleyen mesajları "telefondan cevaplandı" olarak kapanır. Botun kendi mesajları bu sayılmaz.
- Ekip numaraları (Ayarlar › Mesaj asistanı) dükkân numarasına yazınca komut/stok dosyası/soru cevabı olarak işlenir; Meta'daki 24 saat kuralı burada yoktur.

## Mesaj asistanı (stok başka programdaysa)

Dükkân stokta WinGSM gibi kendi programını kullanıyorsa panel **“Yalnızca mesaj asistanı”** olarak çalışır (ilk kurulumda ya da Ayarlar › Mesaj asistanı'ndan seçilir). Bot o programa bağlanmaz, API gerekmez; stoğu ekipten öğrenir:

1. **Bilmediğini ekibe sorar.** Müşteri botun bilmediği bir cihazı sorunca bot müşteriye “bakıp dönüyorum” der ve soruyu Ayarlar'daki ekip numaralarına WhatsApp'tan `#numara` ile sorar. Ekipten biri soruyu “Yanıtla” deyip `var 32500` ya da `yok` yazar; bot müşteriye kurallara uygun cevabı gönderir ve bilgiyi 24 saat (ayarlanabilir) hatırlar. Pazarlık, şikâyet gibi mesajlar da ekibe iletilir; bunlara bot kendisi cevap vermez.
2. **Stok listesi:** ekip stok ekranının fotoğrafını ya da Excel (.xlsx), CSV, PDF listesini botun numarasına atar. Fotoğraf ve PDF için `ANTHROPIC_API_KEY` gerekir; Excel ve CSV yapay zekâsız okunur. Yarım saatten sonra gelen yeni liste eskisinin yerine geçer, aynı anda atılan ekran görüntüleri birleşir.
3. **Komutlar** (ekip numarasından): `geldi 13 pro 128 mavi pil 89 32500` · `satıldı 13 pro mavi` · `14 pro bitti` · `fiyat 13 pro 128 31500` · `stok` · `bekleyen` · `yardım`. Cevabın başına `!` konursa bot metni aynen iletir.
4. **Instagram:** `IG_TOKEN` tanımlıysa ve ayar açıksa gece yedeğiyle birlikte gönderi açıklamalarından stok okunur (Botun stoğu sayfasından elle de çalıştırılabilir; “satıldı” yazan gönderiler alınmaz).

**Stok programından otomatik okuma (ekip hiçbir şey yapmaz):** program (WinGSM vb.) internetten açılan bir siteyse okuyucu birkaç dakikada bir (varsayılan 5) dükkânın kendi hesabıyla programa girer, stok listesini okur (sayfa sayfa) ve `/api/stok-aktar` ile botun stoğuna yazar. Dükkânda hiçbir bilgisayarın açık kalması gerekmez. Yalnızca okur, programda hiçbir şeyi değiştirmez. Alış fiyatı ve IMEI kaydedilmez. Kod: `stok-okuyucu/`.

Önce kontrol: telefonda Wi-Fi kapalıyken (mobil veriyle) programın giriş sayfası açılıyorsa buluttan okunabilir. Adres `192.168…`, `10.…` ya da `localhost` ise program yalnızca dükkânın ağında çalışıyordur; buluttan okunamaz.

**Railway'de (önerilen, Evolution ile aynı yerde):**
- Railway projesinde *New › GitHub Repo* › bu depo. Servisin *Settings › Root Directory* alanına `stok-okuyucu` yazılır; Dockerfile kendiliğinden bulunur. *Region* olarak Avrupa seçilir.
- *Variables*: `STOK_GIRIS_ADRESI`, `STOK_KULLANICI`, `STOK_SIFRE`, `STOK_LISTE_ADRESI`, `BOT_API`, `STOK_AKTARIM_ANAHTARI` (aşağıdaki açıklamalarla aynı). İsteğe bağlı: `OKUMA_ARALIGI_DAKIKA` (5), `CALISMA_SAATLERI` (`08-23`, Türkiye saati; gün boyu için `00-24`).
- *Deployments › View logs*: her okumada “Okundu: N satır … botun stoğu güncellendi” ya da hata satırı görünür. Okuma başarısız olursa 3 dakika sonra yeniden dener; botta eski liste kalır.
- Daha ucuzu: `TEK_SEFER=1` değişkeni ve *Settings › Cron Schedule* `*/5 5-19 * * *` (UTC) ile servis yalnızca okurken çalışır.

**GitHub'da (ücretsiz, ama zamanlanmış işler gecikebilir ve sunucular yurt dışında):** `.github/workflows/stok-oku.yml` 09:00–23:00 arası 15 dakikada bir çalışır.
- GitHub › Settings › Secrets and variables › Actions › *New repository secret*: `STOK_GIRIS_ADRESI` (giriş sayfası), `STOK_KULLANICI`, `STOK_SIFRE` (mümkünse yalnızca stok görebilen ayrı kullanıcı), `STOK_LISTE_ADRESI` (girişten sonra stok listesinin adresi), `BOT_API` (`https://iivxwebijqgqmvvcwosd.supabase.co/functions/v1`), `STOK_AKTARIM_ANAHTARI` (en az 24 karakterlik rastgele bir metin).
- Aynı `STOK_AKTARIM_ANAHTARI` Supabase › Edge Functions › Secrets'a da girilir.
- İlk denemede Actions › *Stok oku* › *Run workflow*. Okuma yarım kalırsa (önceki listenin %30'undan az cihaz) liste değiştirilmez; aynı liste tekrar yazılmaz.
- Bu açıkken Ayarlar › Mesaj asistanı'nda “Stok listem eksiksiz” işaretlenir; bot listede olmayanı ekibe sormadan “yok” der.
- Program giriş için SMS/doğrulama kodu istiyorsa otomatik giriş yapılamaz.

Meta kuralları:
- Bot bir ekip numarasına ancak o numara son 24 saat içinde bota yazdıysa serbest mesaj atabilir. Garantili yol: Meta'da onaylı bir *utility* şablonu açıp adını `WA_EKIP_SABLON` olarak tanımlamak. Gövde iki değişkenli olmalı, örnek: `Müşteri sorusu #{{1}}: {{2}} · Cevabınızı bu mesajı yanıtlayarak yazın.`
- Aynı numarayı hem WhatsApp Business uygulamasında hem botta kullanma (coexistence) Türkiye numaralarında henüz açık olmayabilir; bot için ayrı bir hat açmak en sorunsuz yoldur.

**Canlı deneme sayfası** (dükkânlara göstermek için): https://alperen346169-ctrl.github.io/bizimtelefoncu/bot-deneme.html — sonuna `?dukkan=Dükkân+Adı` eklenirse o dükkânın adıyla açılır.

**Yeni dükkân soru formu** (botu başka bir dükkâna kurmadan önce doldurulur): https://alperen346169-ctrl.github.io/bizimtelefoncu/dukkan-formu.html — cevaplar Supabase'de `dukkan_formlari` tablosuna düşer (Supabase › Table Editor). Tabloya herkese açık anahtarla yalnızca kayıt eklenebilir; okuma, değiştirme ve silme yoktur. Botun verisinden (`kayitlar`) ayrıdır.

## iPhone'a uygulama olarak ekleme

1. Siteyi iPhone'da **Safari** ile aç.
2. Paylaş düğmesine (kare ve yukarı ok) bas.
3. **Ana Ekrana Ekle**'yi seç.

Telefoncu ikonu ana ekrana gelir ve uygulama tam ekran açılır. Her personel kendi telefonuna ekler, hepsi aynı veriyi görür.

## Geliştirme

```bash
npm install
npm test                        # sunucu testleri + mesaj asistanı senaryoları
node scripts/yerel-sunucu.mjs   # yerel deneme: http://localhost:8888 (veriler bellekte)
```

- `public/index.html`: panel. Ortak iş mantığı (`const C = ...`) da bu dosyadadır.
- `netlify/functions/_lib/cekirdek.mjs`: bu mantığın sunucu kopyasıdır ve **otomatik üretilir** (`npm run cekirdek`). Elle düzenlenmez.
- `netlify/functions/api.mjs`: tüm `/api` uçları, `/meta` ve `/telegram` webhook'ları.
- `netlify/functions/_lib/depo.mjs`: kalıcı kayıt katmanı (Netlify Blobs).
- `netlify/functions/yedek-gece.mjs`: gece yedeği.
