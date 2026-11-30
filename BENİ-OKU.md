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
| `ANTHROPIC_API_KEY` (isteğe bağlı `YZ_MODEL`, `YZ_GUNLUK_SINIR`) | Akıllı asistanın yapay zekâ özellikleri: ekran görüntüsünden ve kimlikten alım formunu doldurma, serbest soru-cevap, ilan yazdırma. Tanımlı değilse bu özellikler kapalı kalır; fiyat önerisi, talep radarı, müşteri takibi, gün sonu özeti ve hazır sorular yine çalışır. |

Netlify'da **Team login / SSO koruması açıksa kapatılmalı**, yoksa personel siteye giremez ve WhatsApp mesajları ulaşmaz. Ayar yeri: Project configuration > Access & security > Visitor access. Panelin kendi PIN girişi zaten var.

## Mesaj asistanı (stok başka programdaysa)

Dükkân stokta WinGSM gibi kendi programını kullanıyorsa panel **“Yalnızca mesaj asistanı”** olarak çalışır (ilk kurulumda ya da Ayarlar › Mesaj asistanı'ndan seçilir). Bot o programa bağlanmaz, API gerekmez; stoğu ekipten öğrenir:

1. **Bilmediğini ekibe sorar.** Müşteri botun bilmediği bir cihazı sorunca bot müşteriye “bakıp dönüyorum” der ve soruyu Ayarlar'daki ekip numaralarına WhatsApp'tan `#numara` ile sorar. Ekipten biri soruyu “Yanıtla” deyip `var 32500` ya da `yok` yazar; bot müşteriye kurallara uygun cevabı gönderir ve bilgiyi 24 saat (ayarlanabilir) hatırlar. Pazarlık, şikâyet gibi mesajlar da ekibe iletilir; bunlara bot kendisi cevap vermez.
2. **Stok listesi:** ekip stok ekranının fotoğrafını ya da Excel (.xlsx), CSV, PDF listesini botun numarasına atar. Fotoğraf ve PDF için `ANTHROPIC_API_KEY` gerekir; Excel ve CSV yapay zekâsız okunur. Yarım saatten sonra gelen yeni liste eskisinin yerine geçer, aynı anda atılan ekran görüntüleri birleşir.
3. **Komutlar** (ekip numarasından): `geldi 13 pro 128 mavi pil 89 32500` · `satıldı 13 pro mavi` · `14 pro bitti` · `fiyat 13 pro 128 31500` · `stok` · `bekleyen` · `yardım`. Cevabın başına `!` konursa bot metni aynen iletir.
4. **Instagram:** `IG_TOKEN` tanımlıysa ve ayar açıksa gece yedeğiyle birlikte gönderi açıklamalarından stok okunur (Botun stoğu sayfasından elle de çalıştırılabilir; “satıldı” yazan gönderiler alınmaz).

**Stok programından otomatik okuma (ekip hiçbir şey yapmaz):** program (WinGSM vb.) internetten açılan bir siteyse okuyucu her 15 dakikada dükkânın kendi hesabıyla programa girer, stok listesini okur (sayfa sayfa) ve `/api/stok-aktar` ile botun stoğuna yazar. Dükkânda hiçbir bilgisayarın açık kalması gerekmez. Yalnızca okur, programda hiçbir şeyi değiştirmez. Alış fiyatı ve IMEI kaydedilmez. Kod: `stok-okuyucu/`.

Önce kontrol: telefonda Wi-Fi kapalıyken (mobil veriyle) programın giriş sayfası açılıyorsa buluttan okunabilir. Adres `192.168…`, `10.…` ya da `localhost` ise program yalnızca dükkânın ağında çalışıyordur; buluttan okunamaz.

**Railway'de (önerilen, Evolution ile aynı yerde):**
- Railway projesinde *New › GitHub Repo* › bu depo. Servisin *Settings › Root Directory* alanına `stok-okuyucu` yazılır; Dockerfile kendiliğinden bulunur. *Region* olarak Avrupa seçilir.
- *Variables*: `STOK_GIRIS_ADRESI`, `STOK_KULLANICI`, `STOK_SIFRE`, `STOK_LISTE_ADRESI`, `BOT_API`, `STOK_AKTARIM_ANAHTARI` (aşağıdaki açıklamalarla aynı). İsteğe bağlı: `OKUMA_ARALIGI_DAKIKA` (15), `CALISMA_SAATLERI` (`08-23`, Türkiye saati; gün boyu için `00-24`).
- *Deployments › View logs*: her okumada “Okundu: N satır … botun stoğu güncellendi” ya da hata satırı görünür. Okuma başarısız olursa 3 dakika sonra yeniden dener; botta eski liste kalır.
- Daha ucuzu: `TEK_SEFER=1` değişkeni ve *Settings › Cron Schedule* `*/15 5-19 * * *` (UTC) ile servis yalnızca okurken çalışır.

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
