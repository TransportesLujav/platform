-- Ejecutar en Supabase → SQL Editor (después de 001 y 002)

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text not null default '',
  email text not null default '',
  phone text not null default '',
  rfc text not null default '',
  city text not null default '',
  state text not null default '',
  notes text not null default '',
  logo_url text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_name_idx on public.clients (name);
create index if not exists clients_created_at_idx on public.clients (created_at desc);

alter table public.clients enable row level security;

drop policy if exists "Authenticated users can read clients" on public.clients;
create policy "Authenticated users can read clients"
  on public.clients
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can create clients" on public.clients;
create policy "Authenticated users can create clients"
  on public.clients
  for insert
  to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "Authenticated users can update clients" on public.clients;
create policy "Authenticated users can update clients"
  on public.clients
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admins can delete clients" on public.clients;
create policy "Admins can delete clients"
  on public.clients
  for delete
  to authenticated
  using (public.is_admin());
