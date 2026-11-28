// Supabase Edge Function: panelin sunucusu. Adres: https://<proje>.supabase.co/functions/v1/api/...
import { istekIsle } from "../_shared/uygulama.mjs";
import { depoUreticiAyarla } from "../_shared/depo.mjs";
import { postgrestDepo } from "../_shared/depo-supabase.mjs";

depoUreticiAyarla(postgrestDepo());
Deno.serve(istekIsle);
