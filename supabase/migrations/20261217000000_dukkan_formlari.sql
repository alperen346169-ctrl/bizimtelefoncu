-- Yeni dükkân soru formu (public/dukkan-formu.html) cevapları.
-- Botun verisinden (public.kayitlar) tamamen ayrıdır.
-- Herkese açık anahtarla yalnızca EKLENEBİLİR: okuma, güncelleme ve silme yok.
-- Cevapları yalnızca proje sahibi (Supabase paneli ya da servis anahtarı) görür.
create table if not exists public.dukkan_formlari (
  id bigint generated always as identity primary key,
  olusturma timestamptz not null default now(),
  dukkan text not null check (char_length(dukkan) between 1 and 200),
  cevaplar jsonb not null check (jsonb_typeof(cevaplar) = 'object' and octet_length(cevaplar::text) < 100000)
);

alter table public.dukkan_formlari enable row level security;
revoke all on public.dukkan_formlari from anon, authenticated;
grant insert (dukkan, cevaplar) on public.dukkan_formlari to anon, authenticated;

drop policy if exists "form gonderilebilir" on public.dukkan_formlari;
create policy "form gonderilebilir" on public.dukkan_formlari
  for insert to anon, authenticated with check (true);
