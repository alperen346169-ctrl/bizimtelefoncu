// Bizim Telefoncu · panel sunucusu (tüm /api uçları). Platformdan bağımsızdır:
// Supabase (supabase/functions/api) ve Netlify (netlify/functions/api.mjs) aynı kodu çalıştırır.
import C from "./cekirdek.mjs";
import {
  durumGetir, olayEkle, olayOku, olaylarArasi, tumOlaylar, olaylariGeriYukle,
  oturumAc, oturumBul, oturumKapat, pinKilitli, pinHatali, pinDogru, yedekListesi, geceYedegi,
} from "./depo.mjs";
import { bagliKanallar, mesajIsle, botCevabiKapat, gonder, metaWebhook, telegramWebhook, evolutionWebhook, evolutionHazir, instagramSenkron, ekibeSor } from "./kanallar.mjs";
import { env } from "./ortam.mjs";
import { yzHazir, ekspertiz, kimlikOku, asistan, ilanYaz, stokOku } from "./yz.mjs";
const json = (veri, status = 200, ek = {}) => new Response(JSON.stringify(veri), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...ek } });
const hataYanit = (mesaj, status = 400) => json({ hata: mesaj }, status);
const kullaniciYap = (p) => ({ id: p.id, ad: p.ad, rol: p.rol, subeId: p.subeId });
async function govde(req) { try { return await req.json(); } catch { return {}; } }

async function kimlik(req) {
  const a = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const o = await oturumBul(a);
  if (!o) return null;
  const d = await durumGetir();
  const p = d.personel[o.personelId];
  if (!p || !p.aktif) return null;
  return { d, p, kullanici: kullaniciYap(p), anahtar: a };
}

function yedekAnahtariDogru(req) {
  const a = env("YEDEK_ANAHTARI");
  const v = req.headers.get("x-yedek-anahtari") || "";
  return a.length >= 24 && v.length === a.length && v === a;
}

function apiAnahtariDogru(req, d, url) {
  const api = d.ayar.api || {};
  const verilen = req.headers.get("x-api-anahtar") || url.searchParams.get("anahtar") || "";
  return api.aktif && api.anahtar && verilen.length === api.anahtar.length && verilen === api.anahtar;
}

const UCLAR = {
  // ---- herkese açık: giriş ekranı bilgisi ----
  async "GET saglik"() {
    const d = await durumGetir();
    const subeFoto = Object.values(d.subeler).find((s) => s.foto)?.foto || "";
    return json({
      ok: true, kurulum: d.kurulum, magaza: d.ayar.magaza.ad,
      personel: Object.values(d.personel).filter((p) => p.aktif).map((p) => ({ id: p.id, ad: C.adHitap(p), rol: p.rol })),
      kurulumKoduGerekli: !!env("KURULUM_KODU"), logo: d.ayar.magaza.logo || "", foto: subeFoto,
      kanallar: bagliKanallar(),
      yz: yzHazir(),
      bot: { ekipSablon: !!env("WA_EKIP_SABLON"), instagram: !!env("IG_TOKEN"), evolution: evolutionHazir() },
    });
  },

  async "POST kurulum"(req) {
    const b = await govde(req);
    const kod = env("KURULUM_KODU");
    if (kod && String(b.kurulumKodu || "").trim() !== kod) return hataYanit("Kurulum kodu hatalı.", 403);
    if (!/^\d{4,8}$/.test(String(b.pin || ""))) return hataYanit("PIN 4-8 haneli rakam olmalı.");
    if (!String(b.yoneticiAd || "").trim()) return hataYanit("Yönetici adı gerekli.");
    const pinTuz = C.yeniId("t");
    const pinOzet = await C.pinOzeti(b.pin, pinTuz);
    const yid = C.yeniId("p");
    const { durum } = await olayEkle("kurulum", () => ({
      magazaAd: String(b.magazaAd || "Bizim Telefoncu").trim(),
      subeler: (b.subeler || []).filter((s) => s && String(s.ad || "").trim()).slice(0, 10).map((s) => ({ ad: String(s.ad).trim() })),
      yonetici: { id: yid, ad: String(b.yoneticiAd).trim(), pinOzet, pinTuz },
      ayar: { bot: { panel: b.panelModu === "mesaj" ? "mesaj" : "tam" } },
    }), null);
    const oturum = await oturumAc(yid);
    return json({ oturum, kullanici: kullaniciYap(durum.personel[yid]) });
  },

  async "POST giris"(req) {
    const b = await govde(req);
    const d = await durumGetir();
    const p = d.personel[b.personelId];
    if (!p || !p.aktif) return hataYanit("Kullanıcı bulunamadı.", 401);
    const kilit = await pinKilitli(p.id);
    if (kilit) return hataYanit(`Çok fazla hatalı deneme. ${kilit} dakika sonra tekrar deneyin.`, 429);
    if ((await C.pinOzeti(String(b.pin || ""), p.pinTuz)) !== p.pinOzet) {
      const k = await pinHatali(p.id);
      return hataYanit(k ? `PIN hatalı. Güvenlik için ${k} dakika kilitlendi.` : "PIN hatalı", 401);
    }
    await pinDogru(p.id);
    return json({ oturum: await oturumAc(p.id), kullanici: kullaniciYap(p) });
  },

  async "POST cikis"(req) {
    await oturumKapat((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
    return json({ ok: true });
  },

  // ---- oturum gerekli ----
  async "GET durum"(req, url, k) {
    const { d, kullanici } = k;
    const v = Number(url.searchParams.get("v"));
    const anahtar = url.searchParams.get("k") || "";
    const tam = () => json({ tam: true, durum: C.durumFiltrele(d, kullanici), kullanici });
    if (!url.searchParams.has("v") || !Number.isInteger(v) || v < 0 || v > d.v) return tam();
    if (v === d.v) return anahtar === d.sonAnahtar ? json({ olaylar: [], kullanici }) : tam();
    if (d.v - v > 300) return tam();
    if (v > 0) { const o = await olayOku(v); if (!o || o.id !== anahtar) return tam(); }
    const olaylar = await olaylarArasi(v, d.v);
    // Kendi rolü değiştiyse ya da başka bir yetki değişikliği olduysa tam durum gönder
    if (olaylar.some((o) => o.tip === "personel.kaydet" || o.tip === "ayar.kaydet")) return tam();
    return json({ olaylar: olaylar.map((o) => C.olayFiltrele(o, d, kullanici)), kullanici });
  },

  async "POST olay"(req, url, k) {
    const b = await govde(req);
    const tip = String(b.tip || "");
    if (!tip || tip === "kurulum") return hataYanit("Geçersiz işlem.");
    const kullanici = k.kullanici;
    const pinler = {};
    if (tip === "personel.kaydet" && b.veri?.personel?.pin) {
      const pin = String(b.veri.personel.pin);
      if (!/^\d{4,8}$/.test(pin)) return hataYanit("PIN 4-8 haneli rakam olmalı.");
      pinler.tuz = C.yeniId("t"); pinler.ozet = await C.pinOzeti(pin, pinler.tuz);
    }
    const apiAnahtar = "bt_" + Array.from(crypto.getRandomValues(new Uint8Array(18)), (x) => x.toString(36).padStart(2, "0")).join("");
    const { olay, durum } = await olayEkle(tip, (d) => {
      if (!C.izinVar(kullanici, tip, d)) throw new C.IslemHatasi("Bu işlem için yetkiniz yok.");
      const veri = C.klon(b.veri || {});
      veri._alisIzni = C.alisGorur(d, kullanici); // istemcinin gönderdiğine güvenilmez
      if (tip === "personel.kaydet" && veri.personel) {
        const p = veri.personel;
        delete p.pin; delete p.pinOzet; delete p.pinTuz;
        if (pinler.ozet) { p.pinOzet = pinler.ozet; p.pinTuz = pinler.tuz; }
      }
      if (tip === "api.anahtar") veri.anahtar = veri.kapat ? "" : apiAnahtar;
      return veri;
    }, kullanici.id);
    return json({ olay: C.olayFiltrele(olay, durum, kullanici) });
  },

  async "GET yedek"(req, url) {
    if (!yedekAnahtariDogru(req)) {
      const k = await kimlik(req);
      if (!k) return hataYanit("Oturum süresi doldu, yeniden giriş yapın.", 401);
      if (k.p.rol !== "yonetici") return hataYanit("Yedeği yalnızca yönetici indirebilir.", 403);
    }
    const olaylar = await tumOlaylar();
    return new Response(JSON.stringify({ uygulama: "Bizim Telefoncu", bicim: 1, alinma: new Date().toISOString(), adet: olaylar.length, olaylar }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "content-disposition": `attachment; filename="telefoncu-yedek-${C.gunAnahtari(new Date().toISOString())}.json"` },
    });
  },

  // GitHub Actions her gece bunu çağırır: buluttaki tarihli yedeği alır (ve projeyi uyanık tutar)
  async "POST gece-yedegi"(req) {
    if (!yedekAnahtariDogru(req)) return hataYanit("Yetkisiz.", 401);
    const sonuc = await geceYedegi();
    // Instagram'dan stok okuma açıksa her gece ilanlar da güncellenir
    const d = await durumGetir();
    if (C.botAyar(d).instagram && env("IG_TOKEN")) { try { sonuc.instagram = await instagramSenkron(); } catch (e) { sonuc.instagram = e.message; } }
    return json(sonuc);
  },

  async "GET yedekler"(req, url, k) {
    if (k.p.rol !== "yonetici") return hataYanit("Yetkiniz yok.", 403);
    return json({ gunluk: await yedekListesi() });
  },

  async "POST mesaj-cevap"(req, url, k) {
    const b = await govde(req);
    const m = (k.d.mesajlar || []).find((x) => x.id === b.id);
    if (!m) return hataYanit("Mesaj bulunamadı.", 404);
    const metin = String(b.metin || "").trim();
    if (!metin) return hataYanit("Yanıt boş.");
    try { await gonder(m, metin); } catch (e) { return hataYanit(e.message, 502); }
    await olayEkle("mesaj.cevap", () => ({ id: m.id, metin, yontem: "api" }), k.kullanici.id);
    return json({ ok: true });
  },

  // ---- akıllı asistan (yapay zekâ): /api/yz/{ekspertiz,kimlik,asistan,ilan} ----
  async "POST yz"(req, url, k) {
    const p = url.pathname.split("/").filter(Boolean);
    const is = p[p.indexOf("yz") + 1] || "";
    const b = await govde(req);
    if (is === "ekspertiz") return json(await ekspertiz(b.gorseller));
    if (is === "kimlik") return json(await kimlikOku(b.gorsel));
    if (is === "asistan") { if (!C.kisiIzni(k.d, k.p.id, "rapor")) return hataYanit("Rapor yetkiniz yok.", 403); return json({ cevap: await asistan(k.d, b.soru, { subeId: b.subeId }) }); }
    if (is === "stok") {
      // Panelden yüklenen stok ekranı fotoğrafı / PDF: okunan satırlar önizleme için döner, kaydı panel yapar
      const m = String(b.dosya || "").match(/^data:(image\/(?:jpeg|png|webp|gif)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return hataYanit("Fotoğraf ya da PDF gönderin.");
      return json(await stokOku({ mime: m[1], base64: m[2], aciklama: b.aciklama }));
    }
    if (is === "ilan") { const c = k.d.cihazlar[b.cihazId]; if (!c) return hataYanit("Cihaz bulunamadı.", 404); return json({ metin: await ilanYaz(k.d, c, b.tur) }); }
    return hataYanit("Bilinmeyen işlem.", 404);
  },

  // ---- mesaj asistanı: /api/bot/{instagram,ekibe-sor} ----
  async "POST bot"(req, url, k) {
    const p = url.pathname.split("/").filter(Boolean);
    const is = p[p.indexOf("bot") + 1] || "";
    const b = await govde(req);
    if (is === "instagram") return json({ mesaj: await instagramSenkron() });
    if (is === "ekibe-sor") {
      const m = (k.d.mesajlar || []).find((x) => x.id === b.id);
      if (!m?.ekip || m.durum !== "bekliyor") return hataYanit("Bekleyen ekip sorusu bulunamadı.", 404);
      if (!bagliKanallar().whatsapp) return hataYanit("WhatsApp bağlı değil.", 400);
      return json(await ekibeSor(m.id));
    }
    return hataYanit("Bilinmeyen işlem.", 404);
  },

  // ---- dükkânın stok programından (WinGSM vb.) otomatik okunan liste: scripts/stok-oku.mjs gönderir ----
  async "POST stok-aktar"(req) {
    const a = env("STOK_AKTARIM_ANAHTARI"), v = req.headers.get("x-stok-anahtari") || "";
    if (a.length < 24 || v.length !== a.length || v !== a) return hataYanit("Yetkisiz.", 401);
    const b = await govde(req);
    if (!Array.isArray(b.satirlar)) return hataYanit("satirlar gerekli.");
    const program = String(b.program || "Stok programı").slice(0, 30);
    const d = await durumGetir();
    const satirlar = b.satirlar.slice(0, 5000).map((r) => (Array.isArray(r) ? r.slice(0, 40).map((x) => String(x ?? "").slice(0, 200)) : []));
    const kayitlar = C.tablodanVitrin(satirlar, d);
    if (!kayitlar.length) return hataYanit("Tabloda cihaz bulunamadı; botun stoğu değiştirilmedi.", 422);
    // Okuma yarım kaldıysa (sayfa yüklenmedi, oturum düştü) listeyi silip botu yanıltma
    const onceki = d.vitrinImza?.adet || 0;
    if (onceki >= 10 && kayitlar.length < onceki * 0.3 && !b.zorla) return hataYanit(`Okunan ${kayitlar.length} cihaz önceki listenin (${onceki}) çok altında; okuma hatası olabilir, liste değiştirilmedi.`, 409);
    const imza = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(kayitlar)))), (x) => x.toString(16).padStart(2, "0")).join("");
    if (d.vitrinImza?.imza === imza) return json({ ok: true, adet: kayitlar.length, degismedi: true });
    await olayEkle("vitrin.liste", () => ({ kaynak: "liste", degistir: true, imza, program, kayitlar: kayitlar.map((k) => ({ ...k, kim: `${program} (otomatik)` })) }), null);
    return json({ ok: true, adet: kayitlar.length });
  },

  // ---- yedekten geri yükleme (yalnızca boş sitede, kurulum koduyla) ----
  async "POST geri-yukle"(req) {
    const kod = env("KURULUM_KODU");
    if (!kod) return hataYanit("Geri yükleme için Netlify'da KURULUM_KODU tanımlı olmalı.", 403);
    if (req.headers.get("x-kurulum-kodu") !== kod) return hataYanit("Kurulum kodu hatalı.", 403);
    const b = await govde(req);
    if (!Array.isArray(b.olaylar) || !b.olaylar.length) return hataYanit("Yedek dosyasında işlem yok.");
    const d = await olaylariGeriYukle(b.olaylar);
    return json({ ok: true, adet: d.v });
  },

  // ---- API anahtarıyla: WhatsApp botu / web sitesi ----
  async "GET stok"(req, url) {
    const d = await durumGetir();
    if (!apiAnahtariDogru(req, d, url)) return hataYanit("API anahtarı hatalı ya da API kapalı.", 401);
    const p = url.pathname.split("/").filter(Boolean);
    const kod = p[p.indexOf("stok") + 1];
    const sorgu = Object.fromEntries(url.searchParams);
    if (kod) {
      const c = Object.values(d.cihazlar).find((x) => String(x.kod).toLowerCase() === kod.toLowerCase() && (x.stok === "stokta" || (d.ayar.api.rezervedeGoster && x.stok === "rezerve")));
      return c ? json(C.apiCihaz(d, c, d.ayar.api.fiyatGoster !== false)) : hataYanit("Cihaz stokta yok.", 404);
    }
    const sonuc = C.apiStok(d, sorgu);
    if (sorgu.bicim === "metin") return new Response(C.apiMetin(d, sonuc), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
    return json(sonuc);
  },

  async "POST mesaj-gelen"(req, url) {
    const d = await durumGetir();
    if (!apiAnahtariDogru(req, d, url)) return hataYanit("API anahtarı hatalı ya da API kapalı.", 401);
    const b = await govde(req);
    const kanal = C.KANALLAR[b.kanal] ? b.kanal : "web";
    const metin = String(b.metin || "").trim();
    if (!metin) return hataYanit("Mesaj boş.");
    const { olay, plan, cevapVar } = await mesajIsle({ kanal, telefon: b.telefon, eposta: b.eposta, kullanici: b.kullanici, ad: b.ad, metin, sube: b.sube });
    if (cevapVar) { await botCevabiKapat(olay.id, plan.cevap); return json({ tur: "cevap", cevap: plan.cevap }); }
    // Stok bilinmiyor: müşteriye "bakıp dönüyorum" denir, mesaj panelde bekler
    if (plan.bekletme) return json({ tur: plan.r.tur === "ekibe" || /stok/i.test(plan.neden || "") ? "bekle" : "devret", cevap: plan.bekletme, neden: plan.neden, panele: true });
    return json({ tur: "devret", neden: plan.neden || "Bot anlayamadı", panele: true });
  },
};

const ACIK = new Set(["POST stok-aktar", "GET saglik", "POST kurulum", "POST giris", "POST cikis", "POST geri-yukle", "GET stok", "POST mesaj-gelen", "GET yedek", "POST gece-yedegi"]);

// Panel başka adresten (GitHub Pages) çağırdığı için tarayıcıya izin başlıkları gerekir
function corsEkle(req, res) {
  const izinli = env("IZINLI_KOKEN").split(",").map((x) => x.trim()).filter(Boolean);
  const koken = req.headers.get("origin");
  if (!koken || !izinli.length || !(izinli.includes(koken) || izinli.includes("*"))) return res;
  const h = new Headers(res.headers);
  h.set("access-control-allow-origin", koken);
  h.set("vary", "origin");
  h.set("access-control-allow-headers", "authorization, content-type, x-api-anahtar, x-kurulum-kodu");
  h.set("access-control-allow-methods", "GET, POST, OPTIONS");
  h.set("access-control-expose-headers", "content-disposition");
  h.set("access-control-max-age", "86400");
  return new Response(res.body, { status: res.status, headers: h });
}

export async function istekIsle(req) {
  if (req.method === "OPTIONS") return corsEkle(req, new Response(null, { status: 204 }));
  return corsEkle(req, await yonlendir(req));
}

async function yonlendir(req) {
  const url = new URL(req.url);
  // Yol "/api/saglik" (Netlify) ya da "/api/saglik" (Supabase: /functions/v1/api/saglik)
  const parcalar = url.pathname.split("/").filter(Boolean);
  const i = parcalar.indexOf("api");
  const uc = i >= 0 ? parcalar[i + 1] || "" : parcalar[0] || "";
  try {
    if (uc === "meta") return await metaWebhook(req);
    if (uc === "telegram") return await telegramWebhook(req);
    if (uc === "evolution") return await evolutionWebhook(req);
    const ad = `${req.method} ${uc}`;
    const f = UCLAR[ad];
    if (!f) return hataYanit("Bulunamadı.", 404);
    if (ACIK.has(ad)) return await f(req, url);
    const k = await kimlik(req);
    if (!k) return hataYanit("Oturum süresi doldu, yeniden giriş yapın.", 401);
    return await f(req, url, k);
  } catch (e) {
    if (e instanceof C.IslemHatasi || e?.name === "IslemHatasi") return hataYanit(e.message, 400);
    console.error("Sunucu hatası:", e);
    return hataYanit(e?.message?.startsWith("Sistem çok yoğun") ? e.message : "Sunucu hatası. İşlem kaydedilmedi, lütfen tekrar deneyin.", 500);
  }
}
