// Her gece Türkiye saatiyle 03:00'te (UTC 00:00; Türkiye'de yaz saati yok) tüm durumun
// tarihli bir kopyasını "yedekler" deposuna koyar. Eski yedekler silinmez.
import { geceYedegi } from "./_lib/depo.mjs";

export default async () => {
  const r = await geceYedegi();
  console.log(`Gece yedeği alındı: ${r.gun} · ${r.v} işlem`);
};

export const config = { schedule: "0 0 * * *" };
