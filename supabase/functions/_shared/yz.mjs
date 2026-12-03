// Yapay zekâ servisi (Claude API). Ortam: ANTHROPIC_API_KEY, isteğe bağlı YZ_MODEL, YZ_GUNLUK_SINIR.
// Görüntüler yalnızca o istek için gönderilir; hiçbir fotoğraf saklanmaz.
import C from "./cekirdek.mjs";
import { env } from "./ortam.mjs";

export const yzHazir = () => !!env("ANTHROPIC_API_KEY");
const sayaclar = {}; // örnek başına kaba günlük sınır (panel işleri ve müşteri sohbeti ayrı)
function sinirKontrol(tur = "panel") {
  const gun = C.gunAnahtari(new Date().toISOString());
  const s = (sayaclar[tur] ||= { gun: "", n: 0 });
  if (s.gun !== gun) { s.gun = gun; s.n = 0; }
  const sinir = tur === "sohbet" ? Number(env("YZ_SOHBET_GUNLUK_SINIR") || 1500) : Number(env("YZ_GUNLUK_SINIR") || 400);
  if (++s.n > sinir) throw new C.IslemHatasi("Günlük yapay zekâ kullanım sınırı doldu.");
}
export async function yzCagir({ sistem, icerik, maxTokens = 1200, model = "", sinir = "panel" }) {
  if (!yzHazir()) throw new C.IslemHatasi("Yapay zekâ bağlı değil (ANTHROPIC_API_KEY tanımlı değil).");
  sinirKontrol(sinir);
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": env("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: model || env("YZ_MODEL") || "claude-sonnet-5-5", max_tokens: maxTokens, system: sistem, messages: [{ role: "user", content: icerik }] }),
  });
  if (!r.ok) throw new Error(`Yapay zekâ hatası ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
}
const jsonCikar = (t) => { const m = String(t).match(/\{[\s\S]*\}/); if (!m) throw new Error("Yapay zekâ cevabı okunamadı."); return JSON.parse(m[0]); };
const gorselBlok = (dataUrl) => {
  const m = String(dataUrl).match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new C.IslemHatasi("Görsel biçimi desteklenmiyor.");
  if (m[2].length > 1_600_000) throw new C.IslemHatasi("Görsel çok büyük.");
  return { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } };
};

export async function ekspertiz(gorseller) {
  if (!Array.isArray(gorseller) || !gorseller.length || gorseller.length > 6) throw new C.IslemHatasi("1–6 görsel gönderin.");
  const modeller = C.IPHONE_MODELLERI.map((m) => `${m.model}: ${m.renkler.map((r) => r.ad).join(", ")}`).join("\n");
  const sistem = `Bir telefon mağazasında ikinci el cihaz alımına yardım ediyorsun. Görseller: iPhone Ayarlar ekranlarının görüntüleri (Genel › Hakkında, Pil Sağlığı, Parçalar ve Servis Geçmişi) ve/veya cihazın fotoğrafları.
Sadece görselde gerçekten görülen bilgiyi yaz; göremediğin alanı null bırak, tahmin etme.
Kozmetik puanı yalnızca cihaz fotoğrafı varsa ver: 10 kusursuz, 9.5 mükemmel, 9 çok temiz, 8.5 temiz, 8 hafif izli, 7.5 kullanım izli, 7 çizikli (en kötü 7).
"Değişen parça": Parçalar ve Servis Geçmişi ekranında "Bilinmeyen parça" ya da "Orijinal Apple parçası" olarak listelenen parçalar. Şu adları kullan: ${C.PARCALAR.join(", ")}.
Model ve renk adını şu listeden seç:\n${modeller}
Yalnızca şu JSON'u döndür: {"model":str|null,"hafiza":"128 GB"|null,"renk":str|null,"imei":str|null,"imei2":str|null,"seriNo":str|null,"pil":int|null,"degisen":[str],"kozmetik":number|null,"kozmetikNot":str|null,"uyarilar":[str]}`;
  return ekspertizDuzenle(jsonCikar(await yzCagir({ sistem, icerik: [...gorseller.map(gorselBlok), { type: "text", text: "Bu cihazın bilgilerini çıkar." }] })));
}
export function ekspertizDuzenle(x) {
  const mb = C.IPHONE_MODELLERI.find((m) => C.sade(m.model) === C.sade(x.model || "")) || [...C.IPHONE_MODELLERI].sort((a, b) => b.model.length - a.model.length).find((m) => C.sade(x.model || "").includes(C.sade(m.model)));
  const renk = mb?.renkler.find((r) => C.sade(r.ad) === C.sade(x.renk || "") || C.sade(x.renk || "").includes(C.sade(r.apple)) || C.sade(x.renk || "").includes(C.sade(r.halk)));
  const hafiza = (String(x.hafiza || "").match(/(\d+)\s*(gb|tb)/i) || []).slice(1);
  const imei = String(x.imei || "").replace(/\D/g, ""), imei2 = String(x.imei2 || "").replace(/\D/g, "");
  const uyarilar = [...(x.uyarilar || [])].map(String).slice(0, 6);
  if (imei && !C.imeiGecerli(imei)) uyarilar.push("Okunan IMEI doğrulanamadı, elle kontrol edin.");
  return { model: mb?.model || x.model || null, hafiza: hafiza.length ? `${hafiza[0]} ${hafiza[1].toUpperCase()}` : null, renk: renk?.ad || x.renk || null,
    imei: imei || null, imei2: imei2 || null, pil: x.pil != null ? Math.max(0, Math.min(100, Math.round(Number(x.pil)))) : null,
    degisen: (x.degisen || []).map((p) => C.PARCALAR.find((q) => C.sade(q) === C.sade(p)) || null).filter(Boolean),
    kozmetik: x.kozmetik != null ? C.kozmetikPuan(x.kozmetik) : null, kozmetikNot: x.kozmetikNot || null, uyarilar };
}
export async function kimlikOku(gorsel) {
  const sistem = `T.C. kimlik kartı ya da ehliyet fotoğrafından yalnızca şu alanları oku ve JSON döndür: {"ad":str|null,"soyad":str|null,"tckn":str|null,"dogumTarihi":"GG.AA.YYYY"|null}. Okuyamadığın alanı null bırak.`;
  const x = jsonCikar(await yzCagir({ sistem, icerik: [gorselBlok(gorsel), { type: "text", text: "Kimlik bilgilerini çıkar." }], maxTokens: 300 }));
  const tckn = String(x.tckn || "").replace(/\D/g, "");
  return { ad: [x.ad, x.soyad].filter(Boolean).join(" ").replace(/\s+/g, " ").trim() || null, tckn: C.tcknGecerli(tckn) ? tckn : null, tcknOkunan: tckn || null, dogumTarihi: x.dogumTarihi || null };
}
export async function asistan(d, soru, { subeId } = {}) {
  const simdi = new Date();
  const bugun = C.rapor(d, { ...C.aralik("bugun", simdi), subeId }), ay = C.rapor(d, { ...C.aralik("ay", simdi), subeId });
  const kisa = (r) => ({ satis: r.satisAdet, cihaz: r.cihazAdet, ciro: r.ciro, brutKar: r.brutKar, gider: r.gider, alim: r.alimAdet, model: Object.fromEntries(Object.entries(r.model).sort((a, b) => b[1].adet - a[1].adet).slice(0, 15)), personel: Object.fromEntries(Object.entries(r.personel).map(([id, x]) => [C.adHitap(d.personel[id]), { adet: x.adet, ciro: Math.round(x.ciro), kar: Math.round(x.kar), prim: Math.round(x.prim) }])) });
  const stok = {}; for (const c of Object.values(d.cihazlar)) if (C.aktifMi(c) && (!subeId || c.subeId === subeId)) { const k = `${c.model} ${c.hafiza} ${C.DURUMLAR[c.durum]}`; (stok[k] ||= { adet: 0, enDusuk: Infinity }).adet++; stok[k].enDusuk = Math.min(stok[k].enDusuk, c.etiket || Infinity); }
  const baglam = { tarih: C.tarihYaz(simdi.toISOString(), true), sube: subeId ? d.subeler[subeId]?.ad : "tüm şubeler", bugun: kisa(bugun), buAy: kisa(ay), stok, talep: C.talepRadari(d, { gun: 7, subeId }, simdi), nakit: C.nakitBakiye(d, subeId) };
  const sistem = "Bir telefon mağazası panelinin asistanısın. Yöneticinin sorusunu yalnızca verilen verilere dayanarak, Türkçe, kısa ve net cevapla (en fazla 5 cümle). Veride olmayan şeyi uydurma; bilmiyorsan söyle. Tutarları TL olarak yaz.";
  return yzCagir({ sistem, icerik: [{ type: "text", text: `VERİ:\n${JSON.stringify(baglam)}\n\nSORU: ${String(soru).slice(0, 500)}` }], maxTokens: 500 });
}
export async function ilanYaz(d, c, tur) {
  const hazir = C.ilanMetinleri(d, c);
  const sistem = `Bir telefon mağazası için ${tur === "sahibinden" ? "sahibinden.com ilanı" : tur === "durum" ? "WhatsApp durumu" : "Instagram gönderisi"} yazıyorsun. Verilen bilgileri değiştirme (fiyat, pil, değişen parça, garanti aynı kalsın), uydurma özellik ekleme. Samimi ama abartısız, "efendim" kullanan bir esnaf dili. Sadece metni döndür.`;
  return yzCagir({ sistem, icerik: [{ type: "text", text: JSON.stringify(tur === "sahibinden" ? hazir.sahibinden : hazir[tur]) }], maxTokens: 700 });
}

// Stok listesi (program ekranı fotoğrafı, Excel çıktısı, PDF) ya da tek cihaz fotoğrafı → botun stoğu satırları.
// Görsel yalnızca bu istek için gönderilir, saklanmaz.
export async function stokOku({ mime, base64, aciklama = "" }) {
  if (!base64) throw new C.IslemHatasi("Dosya boş.");
  const pdf = mime === "application/pdf";
  if (!pdf && !/^image\/(jpeg|png|webp|gif)$/.test(mime)) throw new C.IslemHatasi("Bu dosya türü okunamıyor; fotoğraf, PDF ya da Excel (.xlsx) gönderin.");
  if (base64.length > (pdf ? 14_000_000 : 6_500_000)) throw new C.IslemHatasi("Dosya çok büyük.");
  const modeller = C.IPHONE_MODELLERI.map((m) => m.model).join(", ");
  const sistem = `Bir telefon mağazasının stok listesini okuyorsun. Gelen şey bir stok programının ekran görüntüsü, Excel/PDF çıktısı, elle yazılmış fiyat listesi ya da tek bir cihazın fotoğrafı/Ayarlar ekranı olabilir.
Yalnızca gerçekten gördüğün bilgiyi yaz; göremediğin alanı null bırak, tahmin etme, cihaz uydurma.
Her cihaz satırı bir kayıttır; adet sütunu varsa "adet"e yaz. Toplam/ara toplam satırlarını ve başlıkları alma.
Alış ve satış fiyatı ayrı sütunlardaysa yalnızca SATIŞ fiyatını "fiyat" olarak yaz; tek fiyat varsa onu yaz. Fiyatı TL tam sayı olarak yaz (32.500 → 32500).
iPhone model adlarını şu biçimde yaz: ${modeller}. Pil sağlığı yüzde olarak "pil". "Sıfır/kapalı kutu" → "sifir", "ikinci el/2. el" → "ikinciel", "yenilenmiş" → "yenilenmis".
Değişen parça açıkça yazıyorsa ${C.PARCALAR.join(", ")} adlarıyla "degisen" listesine yaz; "değişen yok" yazıyorsa boş liste; bilgi yoksa null.
Yalnızca şu JSON'u döndür: {"tur":"liste"|"tek","kayitlar":[{"model":str,"marka":str|null,"hafiza":"128 GB"|null,"renk":str|null,"durum":"sifir"|"ikinciel"|"yenilenmis"|null,"pil":int|null,"fiyat":int|null,"adet":int|null,"degisen":[str]|null}]}`;
  const blok = pdf ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } } : { type: "image", source: { type: "base64", media_type: mime, data: base64 } };
  const x = jsonCikar(await yzCagir({ sistem, icerik: [blok, { type: "text", text: `Bu stoğu oku.${aciklama ? ` Gönderenin notu: "${String(aciklama).slice(0, 300)}"` : ""}` }], maxTokens: 6000 }));
  const kayitlar = (Array.isArray(x.kayitlar) ? x.kayitlar : []).slice(0, 300).map((k) => {
    const yazi = C.cihazBilgisiCoz([k.model, k.hafiza].filter(Boolean).join(" "));
    return { model: yazi.model || String(k.model || "").trim(), marka: k.marka || yazi.marka || "", hafiza: k.hafiza || yazi.hafiza || "", renk: k.renk || "", durum: C.DURUMLAR[k.durum] ? k.durum : "",
      pil: Number.isFinite(Number(k.pil)) && k.pil != null ? Math.round(Number(k.pil)) : null, fiyat: Math.max(0, Math.round(Number(k.fiyat) || 0)), adet: k.adet == null ? 1 : Math.max(0, Math.round(Number(k.adet) || 0)),
      degisen: Array.isArray(k.degisen) ? k.degisen : null };
  }).filter((k) => k.model && k.adet > 0);
  return { tur: x.tur === "tek" ? "tek" : "liste", kayitlar };
}

// Ekipten gelen serbest notu müşteriye gidecek nazik bir mesaja çevirir (bilgiyi değiştirmeden)
export async function cevapDuzenle(m, ham) {
  const sistem = `Bir telefon mağazasının WhatsApp/Instagram asistanısın. Mağaza çalışanının müşteriye yazdığı kısa notu, müşteriye gönderilecek nazik bir mesaja çevir.
Kurallar: mesajda "efendim" geçsin; samimi ama abartısız esnaf dili; en fazla 3 cümle; emoji serbest.
Notta geçen fiyat, model, pil, saat gibi bilgileri DEĞİŞTİRME; notta olmayan hiçbir bilgi, söz ya da vaat (indirim, ayırtma, kargo, garanti) EKLEME.
Sadece müşteriye gidecek metni döndür.`;
  const t = await yzCagir({ sistem, icerik: [{ type: "text", text: `Müşterinin mesajı: "${String(m?.metin || "").slice(0, 500)}"\nÇalışanın notu: "${String(ham).slice(0, 500)}"` }], maxTokens: 300 });
  return String(t || "").replace(/^["“]|["”]$/g, "").trim();
}

// ---------------- Müşteri sohbeti: her metin mesajını önce yapay zekâ cevaplar ----------------
// Talimat = dükkânın kendi kural metni (bizim-telefoncu-whatsapp skill'i) + güncel şube bilgileri + çıktı biçimi (C.yzIstemi).
// Talimat ve stok ayrı önbellekli bloklarda gider: değişmedikçe API önbelleğinden çok daha ucuza okunur.
// Cevap gönderilmeden çekirdekte denetlenir (C.yzPlani); geçmezse kural botunun cevabı gider.
// Model: YZ_SOHBET_MODEL. Varsayılan Claude Haiku 5.5 (en ucuz: milyon token 0,10 $ giriş / 0,50 $ çıkış, 100 bin token'a kadar).
// Daha iyi cevap için claude-sonnet-5-5 (yaklaşık 20 katı fiyat) ya da claude-opus-5-5.
export const SOHBET_MODELI = () => env("YZ_SOHBET_MODEL") || "claude-haiku-5-5";
// Önbellek 1 saat (mesajlar seyrek gelse de talimat ve stok sıcak kalır); API kabul etmezse 5 dakikalık önbellekle tekrar denenir.
let saatlikOnbellek = true;
export async function musteriCevabiYaz(d, m, simdi = new Date()) {
  const ist = C.yzIstemi(d, m, simdi);
  const istek = (ttl) => {
    const cc = ttl ? { type: "ephemeral", ttl } : { type: "ephemeral" };
    return yzCagir({ sistem: [{ type: "text", text: ist.sistem, cache_control: cc }, { type: "text", text: ist.stok, cache_control: cc }],
      icerik: [{ type: "text", text: ist.icerik }], maxTokens: 1500, model: SOHBET_MODELI(), sinir: "sohbet" });
  };
  let ham;
  try { ham = await istek(saatlikOnbellek ? "1h" : ""); }
  catch (e) {
    if (!saatlikOnbellek || !/ 400:.*(ttl|cache_control)/i.test(e.message)) throw e;
    saatlikOnbellek = false;
    ham = await istek("");
  }
  return C.yzJson(ham);
}
