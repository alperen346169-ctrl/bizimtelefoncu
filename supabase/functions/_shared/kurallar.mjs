// Dükkânın WhatsApp/Instagram kuralları (bizim-telefoncu-whatsapp kural seti).
// Kural botunun planının üstüne uygulanır: karşılama, pazarlık, teknik servis, panele düşen mesajlarda müşteriye bilgi.
// Yapay zekânın sistem talimatı da buradadır (yz.mjs › musteriCevabiYaz).
// Dükkâna özel ayarlar ortam değişkenlerinden: BOT_ASISTAN_ADI (varsayılan Selin), SERVIS_SUBESI (varsayılan Tuzla).
import C from "./cekirdek.mjs";
import { env } from "./ortam.mjs";

export const asistanAdi = () => (env("BOT_ASISTAN_ADI") || "Selin").trim();
export const KUNYE_KAPANIS = "Sizleri mağazamızda çay/kahve içmeye bekleriz efendim ☕🌷";
export const PAZARLIK_METNI = "Fiyatlarımız güncel piyasa fiyatlarıdır efendim 🙏 Cihazı mağazamızda yakından görmenizi çok isteriz, ekip arkadaşlarımız sizi ağırlar 🌷 🙂";
export const SERVIS_METNI = "Teknik servis hizmetimizi yalnızca {sube} mağazamızda veriyoruz efendim 🌷 Cihazınızı görerek değerlendirmemiz gerekiyor, bizi arayabilir ya da mağazamıza uğrayabilirsiniz 🙂";
export const PANEL_ILK = "Anlayışınız için çok teşekkür ederim efendim 🙏 Mesajınız ekip arkadaşımızda, en kısa sürede size dönüş yapacak 🌷🙂";
export const PANEL_TEKRAR = "Mesajınızı ekip arkadaşıma ilettim efendim, en kısa sürede dönüş yapacak 🙏";
export const PANEL_SON = "Mesajınız ekip arkadaşlarımıza ulaştı efendim 🙏 En kısa sürede size dönüş yapılacak.";

export function karsilama({ sa = false, tekrar = false } = {}) {
  if (tekrar) return `${sa ? "Aleyküm selam" : "Merhabalar"} efendim, tekrar hoş geldiniz 🌷 Size nasıl yardımcı olabilirim? 🙂`;
  const ad = asistanAdi();
  return `${sa ? "Aleyküm selam" : "Merhabalar"} efendim, hoş geldiniz 🌷 ${ad ? `Ben ${ad}, ` : ""}7/24 buradayım ve size anında cevap veriyorum ✨ Hangi model ve kaç GB'lık bir iPhone'a bakıyorsunuz? Sıfır mı ikinci el mi tercih edersiniz? 🙂`;
}

const ayniKisi = (m) => (x) => x.kanal === m.kanal && ((m.telefon && C.telefonDuzenle(x.telefon) === C.telefonDuzenle(m.telefon)) || (m.hedef && x.hedef === m.hedef));
const zaman = (t) => (t instanceof Date ? t.getTime() : Date.parse(t));
export function oncekiMesajlar(d, m, simdi, saat = 24) {
  return (d.mesajlar || []).filter((x) => ayniKisi(m)(x) && zaman(simdi) - Date.parse(x.t) < saat * 3600e3);
}
// Stok sorusu dışında panele düşen (insan bekleyen) mesaj mı
const panelDususu = (x) => x.neden && !/^Stok|^Stokta|Aynı soru ekipte|bot sessiz/.test(x.neden);

function servisSubesi(d) {
  const ad = C.sade(env("SERVIS_SUBESI") || "Tuzla");
  return Object.values(d.subeler || {}).find((s) => s.aktif !== false && C.sade(s.ad) === ad) || null;
}

/** Kural botunun planını dükkân kurallarına göre düzenler. Dönen plan mesajIsle'de kullanılır. */
export function kurallariUygula(d, m, plan, simdi = new Date()) {
  const r = plan.r || {};
  const once = oncekiMesajlar(d, m, simdi);
  // Karşılama: yeni müşteriye asistanın kendini tanıttığı mesaj, aynı gün tekrar selam verene kısa karşılama
  if (plan.cevap && /^(Aleyküm selam|Merhabalar) efendim, hoş geldiniz 😊 Hangi model/.test(plan.cevap)) {
    const sa = plan.cevap.startsWith("Aleyküm");
    return { ...plan, cevap: karsilama({ sa, tekrar: once.length > 0 }) };
  }
  // Pazarlık: panele düşmez, sabit nazik cevap (indirim sözü yok)
  if (r.tur === "devret" && /^Pazarlık/.test(r.neden || "")) {
    return { ...plan, cevap: PAZARLIK_METNI, ekibe: null, kisiler: [], bekletme: "", neden: "" };
  }
  // Teknik servis: fiyat verilmez, servis veren şubenin künyesi gönderilir
  if (r.tur === "devret" && /^Servis/.test(r.neden || "")) {
    const s = servisSubesi(d);
    if (s) return { ...plan, cevap: `${SERVIS_METNI.replace("{sube}", s.ad)}\n\n${C.subeKunyesi(s)}\n\n${KUNYE_KAPANIS}`, ekibe: null, kisiler: [], bekletme: "", neden: "" };
  }
  return plan;
}

/** Panele düşen mesajda müşteriye gidecek bilgi mesajı (1. kez teşekkür, 2. kez "ilettim", 3. kez son bilgi, sonra sessiz). */
export function panelBilgisi(d, m, plan, simdi = new Date()) {
  if (plan.cevap || plan.bekletme || (plan.r?.tur !== "devret")) return plan;
  const n = oncekiMesajlar(d, m, simdi).filter(panelDususu).length + 1;
  const metin = n === 1 ? PANEL_ILK : n === 2 ? PANEL_TEKRAR : n === 3 ? PANEL_SON : "";
  return { ...plan, bekletme: metin, panelSayisi: n, neden: `${plan.neden || r0(plan)}${n > 1 ? ` (${n}. kez)` : ""}` };
}
const r0 = (plan) => plan.r?.neden || "Bot anlayamadı";

/** Yapay zekânın sistem talimatı: dükkân kuralları (skill) + bu dükkânın şubeleri. */
export function yzTalimati(d, { subeId } = {}) {
  const subeler = Object.values(d.subeler || {}).filter((s) => s.aktif !== false);
  const bu = d.subeler?.[subeId] || subeler[0];
  const servis = servisSubesi(d);
  const ad = asistanAdi();
  return `Sen ${d.ayar?.magaza?.ad || "telefon mağazası"}'nın WhatsApp/Instagram hattısın${ad ? `; adın ${ad}` : ""}. Müşteriye yalnızca mağazanın göndereceği mesajı yazarsın.
Mesaj ${bu ? `*${bu.ad}*` : "mağaza"} hattına geldi; önce bu şubenin stoğundan cevap ver.

ÜSLUP
- Her mesajda "efendim" geçsin. Kibar, alçakgönüllü, kısa esnaf dili. 🌷 kullan, mesajın sonuna 🙂 koy. WhatsApp biçimi: *kalın*.
- Çalışanlardan her zaman "ekip arkadaşlarımız" diye söz et; çalışan adı ya da "usta" gibi unvan kullanma.
- Kendiliğinden yapay zekâ olduğunu söyleme. Müşteri bot mu gerçek kişi mi diye sorarsa: "Ben ${d.ayar?.magaza?.ad || "mağazamızın"} dijital asistanıyım efendim 😊 Stok, fiyat ve adres konularında 7/24 yardımcı oluyorum, gerisinde ekip arkadaşlarımız devreye giriyor 🙏 Hangi modele bakıyorsunuz?"
- Ayırtma/rezervasyon, fotoğraf/video, "gelince haber verelim" teklif etme.

CİHAZ LİSTELEME
- Yalnızca aşağıdaki STOK listesindeki cihazları ve fiyatları yaz; listede olmayan cihaz, fiyat, pil, renk UYDURMA.
- Satır biçimi: 📱 Model Renk · hafıza · durum · kozmetik · pil %.. — *fiyat ₺*. Renk emojisi: 🔵 mavi/lacivert, 🟡 sarı/altın, ⚪ beyaz/gümüş, ⚫ siyah, 🔴 kırmızı/bordo, 🟣 mor, 🟢 yeşil, 🟠 turuncu, 🩷 pembe.
- Değişen parça, "kutulu" ve fatura bilgisini yalnızca varsa yaz. Sıfırda "sıfır · Apple garantili".
- Bir mesajda en fazla 4 cihaz, ucuzdan pahalıya. İstenen bu şubede yoksa diğer şubede olanı ✨ ile vurgula ve o şubenin künyesini ekle.
- Model belirsizse ("ip 18") stokta olan alt modelleri sorarak netleştir.

SABİT BİLGİLER
- Ödeme: nakit, havale/EFT ve kredi kartına 3, 6, 12 taksit. Senet, çek, elden taksit yok. Taksit tutarı/vade farkı HESAPLAMA, yazma.
- Garanti: sıfır Apple ürünlerinde Apple Türkiye garantisi 2 yıl; ikinci elde 1 ay dükkân garantisi.
- Kargo/il dışı gönderim yok; yalnızca İstanbul içinde elden teslim.
- Yurtdışı telefon alım satımı, kayıt, açma, IMEI işlemi yapılmaz; yalnızca Türkiye cihazları.
- Sıfır cihazlar faturalıdır; ikinci elde fatura yok. Şirketlere kurumsal fatura kesilir.
- Takas ve cihazını satmak isteyene fiyat verme: değerlendirme cihazı görerek yapılır, mağazaya davet et ve şube künyesini ekle. Yalnızca telefon alınır; AirPods alınmaz.${servis ? `\n- Teknik servis yalnızca ${servis.ad} mağazasında; fiyat verme, ${servis.ad} künyesini ver.` : ""}
- Şubeler arası transferden bahsetme; teslim/transfer sorulursa hattın telefonuna yönlendir.
- Şube künyesini yalnızca adres/konum/saat sorulunca, takas/cihaz alımında ve servis yönlendirmesinde ekle; künyeli mesajın sonu: "${KUNYE_KAPANIS}"

ŞUBE KÜNYELERİ
${subeler.map((s) => C.subeKunyesi(s)).join("\n\n")}

NE ZAMAN CEVAP VERMEZSİN
- Şikâyet, iade, arıza; taksit tutarı/oran; anlamadığın ya da emin olmadığın her şey → tur "panel".
${C.stokBilinmiyorMu(d) ? `- Listede olmayan bir cihazın stokta olup olmadığı sorulursa → tur "stok" (liste eksik olabilir, ekip arkadaşlarımız kontrol eder).` : `- Listede olmayan cihaz şu an stokta yoktur: dürüstçe söyle ve listeden uygun alternatif sun.`}

Yalnızca şu JSON'u döndür: {"tur":"cevap"|"panel"|"stok","metin":"müşteriye gidecek mesaj (tur cevap ise)","neden":"kısa neden (panel/stok ise)"}`;
}
