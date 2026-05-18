-- ============================================================
-- HONEY BOO CONTENT HUB — DATABASE SCHEMA
-- Jalankan ini di Supabase SQL Editor
-- ============================================================

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nama text not null,
  role text not null default 'member' check (role in ('admin','member')),
  avatar_initials text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "User bisa lihat profil sendiri" on public.profiles for select using (auth.uid() = id);
create policy "Admin bisa lihat semua profil" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "User bisa update profil sendiri" on public.profiles for update using (auth.uid() = id);

-- Tasks
create table public.tasks (
  id bigint generated always as identity primary key,
  judul text not null,
  kategori text default 'Reels / Video',
  platform text default 'TikTok',
  assigned_to uuid references public.profiles(id),
  assigned_by uuid references public.profiles(id),
  due_date date,
  selesai boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.tasks enable row level security;
create policy "Member lihat task sendiri" on public.tasks for select using (
  assigned_to = auth.uid() or assigned_by = auth.uid() or
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Member buat task sendiri" on public.tasks for insert with check (
  assigned_to = auth.uid() or
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Member update task sendiri" on public.tasks for update using (
  assigned_to = auth.uid() or
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Member hapus task sendiri" on public.tasks for delete using (
  assigned_to = auth.uid() or
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Performance Log
create table public.performance (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id),
  judul text not null,
  platform text,
  kategori text,
  tanggal_posting date,
  views integer default 0,
  likes integer default 0,
  saves integer default 0,
  komentar integer default 0,
  engagement_rate numeric(5,2) default 0,
  catatan text,
  created_at timestamptz default now()
);
alter table public.performance enable row level security;
create policy "Member lihat performa sendiri" on public.performance for select using (
  user_id = auth.uid() or
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Member input performa sendiri" on public.performance for insert with check (user_id = auth.uid());
create policy "Member update performa sendiri" on public.performance for update using (user_id = auth.uid());
create policy "Member hapus performa sendiri" on public.performance for delete using (user_id = auth.uid());

-- Briefs (tersimpan permanen)
create table public.briefs (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id),
  produk text not null,
  platform text,
  tujuan text,
  tone text,
  hasil_brief text,
  created_at timestamptz default now()
);
alter table public.briefs enable row level security;
create policy "Member lihat brief sendiri" on public.briefs for select using (
  user_id = auth.uid() or
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Member buat brief" on public.briefs for insert with check (user_id = auth.uid());
create policy "Member hapus brief sendiri" on public.briefs for delete using (user_id = auth.uid());

-- Shared Dashboard (announcements & promo info)
create table public.dashboard_posts (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id),
  tipe text default 'info' check (tipe in ('info','promo','brief','pengumuman')),
  judul text not null,
  isi text not null,
  platform_target text[],
  created_at timestamptz default now()
);
alter table public.dashboard_posts enable row level security;
create policy "Semua member bisa lihat post" on public.dashboard_posts for select using (auth.uid() is not null);
create policy "Semua member bisa buat post" on public.dashboard_posts for insert with check (auth.uid() is not null);
create policy "Hanya pembuat yang bisa hapus" on public.dashboard_posts for delete using (user_id = auth.uid());

-- Brand Guideline
create table public.brand_guideline (
  id bigint generated always as identity primary key,
  key_message text,
  hashtag_standar text,
  tone_of_voice text[],
  updated_by uuid references public.profiles(id),
  updated_at timestamptz default now()
);
alter table public.brand_guideline enable row level security;
create policy "Semua bisa lihat brand guideline" on public.brand_guideline for select using (auth.uid() is not null);
create policy "Hanya admin yang bisa update" on public.brand_guideline for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Trigger: auto-update updated_at pada tasks
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;
create trigger tasks_updated_at before update on public.tasks
for each row execute function update_updated_at();

-- Trigger: auto-create profile saat user register
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nama, role, avatar_initials)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nama', split_part(new.email,'@',1)),
    coalesce(new.raw_user_meta_data->>'role', 'member'),
    upper(left(coalesce(new.raw_user_meta_data->>'nama', split_part(new.email,'@',1)), 2))
  );
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Seed: brand guideline default
insert into public.brand_guideline (key_message, hashtag_standar, tone_of_voice)
values (
  'Honey Boo hadir untuk mama muda Indonesia yang butuh produk stylish tanpa harus mahal. Fungsional, kekinian, dan worth it.',
  '#honeyboo #diaperbag #coolerbag #mamaindonesia #mamauda #momlife #stylishmom #babygear #momessentials',
  ARRAY['Warm & friendly', 'Relatable mama muda', 'Practical & helpful', 'Affordable-chic']
);
