-- Panelin tüm verisi bu tabloda anahtar-değer olarak durur.
-- depo='olaylar' satırları işlem kayıtlarıdır: yalnızca eklenir, asla güncellenmez ya da silinmez.
create table if not exists public.kayitlar (
  depo text not null,
  anahtar text not null,
  deger jsonb not null,
  olusturma timestamptz not null default now(),
  primary key (depo, anahtar)
);

-- Tarayıcıdan ya da herkese açık anahtarla erişim yok: RLS açık, politika yok.
-- Yalnızca sunucu (servis anahtarı) okuyup yazar.
alter table public.kayitlar enable row level security;
revoke all on public.kayitlar from anon, authenticated;

-- İkinci güvenlik kilidi: işlem kayıtları veritabanı seviyesinde değiştirilemez ve silinemez.
create or replace function public.olay_degismez() returns trigger language plpgsql as $$
begin
  if old.depo = 'olaylar' then
    raise exception 'İşlem kayıtları değiştirilemez ve silinemez';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

drop trigger if exists olay_degismez on public.kayitlar;
create trigger olay_degismez before update or delete on public.kayitlar
  for each row execute function public.olay_degismez();
