// Netlify'da çalıştırılırsa: her gece Türkiye saatiyle 03:00 (UTC 00:00) yedek.
import { getStore } from "@netlify/blobs";
import { geceYedegi, depoUreticiAyarla } from "../../supabase/functions/_shared/depo.mjs";

depoUreticiAyarla((ad) => getStore({ name: ad, consistency: "strong" }));
export default async () => { const r = await geceYedegi(); console.log(`Gece yedeği: ${r.gun} · ${r.v} işlem`); };
export const config = { schedule: "0 0 * * *" };
