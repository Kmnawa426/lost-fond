-- Lost and Found College Portal
-- Run this in Supabase SQL Editor after creating the project.

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost', 'found')),
  item_name text not null,
  description text not null,
  place text not null,
  image_url text,
  id_proof_url text,
  uploader_id uuid references public.users(id) on delete set null,
  uploader_name text,
  contact text not null,
  roll_number text,
  class text,
  status text not null default 'active' check (status in ('pending', 'active', 'claimed', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  claimant_id uuid references public.users(id) on delete set null,
  claimant_name text,
  contact text,
  proof text,
  proof_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.users enable row level security;
alter table public.items enable row level security;
alter table public.claims enable row level security;

drop policy if exists "Users can read profiles" on public.users;
create policy "Users can read profiles"
on public.users for select
using (true);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
on public.users for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Public can read active items" on public.items;
create policy "Public can read active items"
on public.items for select
using (status in ('active', 'claimed', 'resolved') or uploader_id = auth.uid());

drop policy if exists "Authenticated users can create items" on public.items;
create policy "Authenticated users can create items"
on public.items for insert
with check (auth.uid() = uploader_id);

drop policy if exists "Uploader or admin can update items" on public.items;
create policy "Uploader or admin can update items"
on public.items for update
using (
  uploader_id = auth.uid()
  or exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
)
with check (
  uploader_id = auth.uid()
  or exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);

drop policy if exists "Authenticated users can create claims" on public.claims;
create policy "Authenticated users can create claims"
on public.claims for insert
with check (auth.uid() = claimant_id);

drop policy if exists "Claim owners uploaders and admins can read claims" on public.claims;
create policy "Claim owners uploaders and admins can read claims"
on public.claims for select
using (
  claimant_id = auth.uid()
  or exists (
    select 1 from public.items
    where items.id = claims.item_id and items.uploader_id = auth.uid()
  )
  or exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);

drop policy if exists "Admins can update claims" on public.claims;
create policy "Admins can update claims"
on public.claims for update
using (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.users
    where users.id = auth.uid() and users.role = 'admin'
  )
);

-- Storage buckets. If these fail because buckets already exist, continue with policies below.
insert into storage.buckets (id, name, public)
values
  ('item-images', 'item-images', true),
  ('id-proofs', 'id-proofs', false),
  ('claim-proofs', 'claim-proofs', false)
on conflict (id) do nothing;

update storage.buckets
set public = true
where id = 'item-images';

drop policy if exists "Public can read item images" on storage.objects;
create policy "Public can read item images"
on storage.objects for select
using (bucket_id = 'item-images');

drop policy if exists "Authenticated users can upload item images" on storage.objects;
drop policy if exists "Anyone can upload item images" on storage.objects;
create policy "Anyone can upload item images"
on storage.objects for insert
with check (bucket_id = 'item-images');

drop policy if exists "Authenticated users can upload private proofs" on storage.objects;
create policy "Authenticated users can upload private proofs"
on storage.objects for insert
with check (bucket_id in ('id-proofs', 'claim-proofs') and auth.role() = 'authenticated');

drop policy if exists "Users can read own private proofs" on storage.objects;
create policy "Users can read own private proofs"
on storage.objects for select
using (
  bucket_id in ('id-proofs', 'claim-proofs')
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);
