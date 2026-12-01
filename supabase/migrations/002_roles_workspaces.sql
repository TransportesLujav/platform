-- Ejecutar en Supabase → SQL Editor (después de 001_profiles.sql)

alter table public.profiles
  add column if not exists role text not null default 'user'
    check (role in ('admin', 'user'));

alter table public.profiles
  add column if not exists workspaces text[] not null default '{}'::text[];

alter table public.profiles
  drop constraint if exists profiles_workspaces_max_three;

alter table public.profiles
  add constraint profiles_workspaces_max_three
  check (cardinality(workspaces) <= 3);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Primer usuario existente: si no hay admin, el más antiguo pasa a admin
update public.profiles p
set role = 'admin'
where p.id = (
  select id
  from public.profiles
  order by created_at asc
  limit 1
)
and not exists (
  select 1 from public.profiles where role = 'admin'
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_count integer;
  assigned_role text := 'user';
begin
  select count(*) into admin_count from public.profiles where role = 'admin';
  if admin_count = 0 then
    assigned_role := 'admin';
  end if;

  insert into public.profiles (id, email, full_name, avatar_url, role, workspaces)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, 'usuario'), '@', 1)
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture',
      new.raw_user_meta_data ->> 'avatar'
    ),
    assigned_role,
    '{}'::text[]
  )
  on conflict (id) do update
    set
      email = excluded.email,
      full_name = excluded.full_name,
      avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
      updated_at = now();

  return new;
end;
$$;
