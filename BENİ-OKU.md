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
| `ANTHROPIC_API_KEY` (isteğe bağlı `YZ_MODEL`, `YZ_GUNLUK_SINIR`) | Akıllı asistanın yapay zekâ özellikleri: ekran görüntüsünden ve kimlikten alım formunu doldurma, serbest soru-cevap, ilan yazdırma. Tanımlı değilse bu özellikler kapalı kalır; fiyat önerisi, talep radarı, müşteri takibi, gün sonu özeti ve hazır sorular yine çalışır. |

Netlify'da **Team login / SSO koruması açıksa kapatılmalı**, yoksa personel siteye giremez ve WhatsApp mesajları ulaşmaz. Ayar yeri: Project configuration > Access & security > Visitor access. Panelin kendi PIN girişi zaten var.

## iPhone'a uygulama olarak ekleme

1. Siteyi iPhone'da **Safari** ile aç.
2. Paylaş düğmesine (kare ve yukarı ok) bas.
3. **Ana Ekrana Ekle**'yi seç.

Telefoncu ikonu ana ekrana gelir ve uygulama tam ekran açılır. Her personel kendi telefonuna ekler, hepsi aynı veriyi görür.

## Geliştirme

```bash
npm install
npm test                        # sunucu testleri (12 senaryo)
node scripts/yerel-sunucu.mjs   # yerel deneme: http://localhost:8888 (veriler bellekte)
```

- `public/index.html`: panel. Ortak iş mantığı (`const C = ...`) da bu dosyadadır.
- `netlify/functions/_lib/cekirdek.mjs`: bu mantığın sunucu kopyasıdır ve **otomatik üretilir** (`npm run cekirdek`). Elle düzenlenmez.
- `netlify/functions/api.mjs`: tüm `/api` uçları, `/meta` ve `/telegram` webhook'ları.
- `netlify/functions/_lib/depo.mjs`: kalıcı kayıt katmanı (Netlify Blobs).
- `netlify/functions/yedek-gece.mjs`: gece yedeği.
