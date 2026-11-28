// Netlify'da çalıştırmak için (isteğe bağlı): aynı sunucu kodu, depo olarak Netlify Blobs.
import { getStore } from "@netlify/blobs";
import { istekIsle } from "../../supabase/functions/_shared/uygulama.mjs";
import { depoUreticiAyarla } from "../../supabase/functions/_shared/depo.mjs";

depoUreticiAyarla((ad) => getStore({ name: ad, consistency: "strong" }));
export default istekIsle;
export const config = { path: ["/api/*", "/meta", "/telegram"] };
