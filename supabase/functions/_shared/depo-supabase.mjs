// Supabase Postgres üzerinde anahtar-değer deposu (tablo: public.kayitlar).
// Sunucu, servis anahtarıyla PostgREST'e bağlanır. Tabloda RLS açıktır ve hiç politika yoktur,
// yani tarayıcıdan ya da herkese açık anahtarla bu tabloya kimse erişemez.
import { env } from "./ortam.mjs";

function baglanti() {
  const url = env("SUPABASE_URL").replace(/\/$/, "");
  let anahtar = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!anahtar) {
    try { const s = JSON.parse(env("SUPABASE_SECRET_KEYS") || "{}"); anahtar = s.default || Object.values(s)[0] || ""; } catch {}
  }
  if (!url || !anahtar) throw new Error("SUPABASE_URL / servis anahtarı tanımlı değil.");
  const basliklar = { apikey: anahtar, "content-type": "application/json" };
  if (anahtar.startsWith("eyJ")) basliklar.authorization = `Bearer ${anahtar}`;
  return { rest: `${url}/rest/v1/kayitlar`, basliklar };
}

const q = encodeURIComponent;

async function kontrol(r, ne) {
  if (r.ok) return r;
  const t = await r.text().catch(() => "");
  throw new Error(`Veritabanı hatası (${ne}, ${r.status}): ${t.slice(0, 300)}`);
}

export function postgrestDepo(fetchFn = (...a) => fetch(...a)) {
  return (depo) => ({
    async get(anahtar, o = {}) {
      const { rest, basliklar } = baglanti();
      const r = await kontrol(await fetchFn(`${rest}?depo=eq.${q(depo)}&anahtar=eq.${q(anahtar)}&select=deger`, { headers: basliklar }), "okuma");
      const satirlar = await r.json();
      if (!satirlar.length) return null;
      const d = satirlar[0].deger;
      return o.type === "json" ? d : JSON.stringify(d);
    },
    async setJSON(anahtar, deger, o = {}) {
      const { rest, basliklar } = baglanti();
      const govde = JSON.stringify({ depo, anahtar, deger });
      if (o.onlyIfNew) {
        // Yalnızca yoksa ekle: aynı anahtar varsa Postgres 409 (benzersizlik ihlali) döner
        const r = await fetchFn(rest, { method: "POST", headers: { ...basliklar, prefer: "return=minimal" }, body: govde });
        if (r.status === 409) return { modified: false };
        await kontrol(r, "ekleme");
        return { modified: true };
      }
      await kontrol(await fetchFn(`${rest}?on_conflict=depo,anahtar`, { method: "POST", headers: { ...basliklar, prefer: "resolution=merge-duplicates,return=minimal" }, body: govde }), "yazma");
      return { modified: true };
    },
    async delete(anahtar) {
      const { rest, basliklar } = baglanti();
      await kontrol(await fetchFn(`${rest}?depo=eq.${q(depo)}&anahtar=eq.${q(anahtar)}`, { method: "DELETE", headers: basliklar }), "silme");
    },
    async list({ prefix = "" } = {}) {
      const { rest, basliklar } = baglanti();
      const blobs = [];
      // PostgREST bir seferde en fazla 1000 satır verir; sayfa sayfa oku
      for (let bas = 0; ; bas += 1000) {
        const filtre = prefix ? `&anahtar=like.${q(prefix.replace(/[%_*\\]/g, "\\$&") + "*")}` : "";
        const r = await kontrol(await fetchFn(`${rest}?depo=eq.${q(depo)}${filtre}&select=anahtar&order=anahtar.asc&offset=${bas}&limit=1000`, { headers: basliklar }), "listeleme");
        const satirlar = await r.json();
        blobs.push(...satirlar.map((s) => ({ key: s.anahtar })));
        if (satirlar.length < 1000) break;
      }
      return { blobs };
    },
  });
}
