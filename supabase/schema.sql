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
