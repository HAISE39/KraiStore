-- Skema database KraiStore untuk Supabase.
-- Jalankan seluruh isi file ini di Supabase Dashboard > SQL Editor > New query > Run.

create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text not null,
  description text not null default '',
  icon text not null default 'package',
  icon_image text,
  created_at bigint not null default 0,
  position integer not null default 0
);

create table if not exists public.products (
  id text primary key,
  product_id text not null unique,
  name text not null,
  slug text not null,
  category_id text not null references public.categories (id) on delete restrict,
  price integer not null check (price > 0),
  short_description text not null default '',
  description text not null default '',
  main_image text not null,
  preview_images jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'draft')),
  created_at bigint not null default 0,
  updated_at bigint not null default 0,
  position integer not null default 0
);

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'KraiStore',
  description text not null default '',
  logo_url text not null default '',
  hero_description text not null default '',
  theme_color text not null default '#8B5CF6',
  updated_at bigint not null default 0
);

create table if not exists public.store_meta (
  id text primary key,
  next_product_sequence integer not null default 1,
  updated_at bigint not null default 0
);

-- Akses hanya lewat route API server yang memakai service role key.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;
alter table public.store_meta enable row level security;

-- Bucket penyimpanan gambar produk. Bucket publik agar gambar bisa tampil di web.
insert into storage.buckets (id, name, public)
values ('kraistore', 'kraistore', true)
on conflict (id) do update set public = true;

-- ============================================================
-- Sistem Redeem Code
-- ============================================================

create table if not exists public.redeem_codes (
  id text primary key,
  code text not null unique,
  product_id text,
  product_name text not null default '',
  download_url text not null,
  max_claims integer not null default 1 check (max_claims > 0),
  claim_count integer not null default 0 check (claim_count >= 0),
  created_at bigint not null default 0,
  updated_at bigint not null default 0
);

create table if not exists public.redeem_claims (
  id text primary key,
  purchase_id text not null unique,
  receipt_no text not null unique,
  code text not null,
  product_id text,
  product_name text not null default '',
  user_id text not null,
  download_url text not null,
  created_at bigint not null default 0
);

alter table public.redeem_codes enable row level security;
alter table public.redeem_claims enable row level security;

create index if not exists redeem_claims_user_id_idx on public.redeem_claims (user_id);
create index if not exists redeem_claims_created_at_idx on public.redeem_claims (created_at desc);

create sequence if not exists public.purchase_number_seq start 1;

-- Klaim kode redeem secara atomik: memeriksa batas klaim, menaikkan jumlah
-- klaim, lalu membuat data pembelian (ID pembelian + nomor resi) sekaligus.
create or replace function public.claim_redeem_code(p_code text, p_user_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_code public.redeem_codes%rowtype;
  v_number bigint;
  v_purchase_id text;
  v_receipt_no text;
  v_claim_id text;
  v_now bigint;
  v_user_id text;
  v_clean_code text;
begin
  v_clean_code := upper(btrim(coalesce(p_code, '')));
  v_user_id := btrim(coalesce(p_user_id, ''));

  if v_user_id = '' or length(v_user_id) > 80 then
    return jsonb_build_object('ok', false, 'code', 'invalid_input', 'message', 'User ID wajib diisi (maksimal 80 karakter).');
  end if;

  select * into v_code from public.redeem_codes where code = v_clean_code for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'not_found', 'message', 'Kode redeem tidak ditemukan.');
  end if;

  if v_code.claim_count >= v_code.max_claims then
    return jsonb_build_object('ok', false, 'code', 'limit_reached', 'message', 'Batas klaim kode redeem ini sudah habis.');
  end if;

  v_number := nextval('public.purchase_number_seq');
  v_purchase_id := 'PUR-' || lpad(v_number::text, 6, '0');
  v_receipt_no := 'RCP-' || lpad(v_number::text, 6, '0');
  v_now := (extract(epoch from now()) * 1000)::bigint;
  v_claim_id := 'clm-' || v_purchase_id;

  update public.redeem_codes
     set claim_count = claim_count + 1, updated_at = v_now
   where id = v_code.id;

  insert into public.redeem_claims (
    id, purchase_id, receipt_no, code, product_id, product_name, user_id, download_url, created_at
  ) values (
    v_claim_id, v_purchase_id, v_receipt_no, v_code.code, v_code.product_id, v_code.product_name, v_user_id, v_code.download_url, v_now
  );

  return jsonb_build_object(
    'ok', true,
    'claim', jsonb_build_object(
      'id', v_claim_id,
      'purchase_id', v_purchase_id,
      'receipt_no', v_receipt_no,
      'code', v_code.code,
      'product_id', v_code.product_id,
      'product_name', v_code.product_name,
      'user_id', v_user_id,
      'download_url', v_code.download_url,
      'created_at', v_now
    )
  );
end;
$$;

revoke all on function public.claim_redeem_code(text, text) from public, anon, authenticated;
grant execute on function public.claim_redeem_code(text, text) to service_role;
