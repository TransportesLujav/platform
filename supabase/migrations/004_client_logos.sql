-- Logo de empresa + bucket de storage (después de 003_clients.sql)

alter table public.clients
  add column if not exists logo_url text not null default '';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'client-logos',
  'client-logos',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated users can read client logos" on storage.objects;
create policy "Authenticated users can read client logos"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'client-logos');

drop policy if exists "Public can read client logos" on storage.objects;
create policy "Public can read client logos"
  on storage.objects
  for select
  to public
  using (bucket_id = 'client-logos');

drop policy if exists "Authenticated users can upload client logos" on storage.objects;
create policy "Authenticated users can upload client logos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'client-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Authenticated users can update own client logos" on storage.objects;
create policy "Authenticated users can update own client logos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'client-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'client-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Authenticated users can delete own client logos" on storage.objects;
create policy "Authenticated users can delete own client logos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'client-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Admins can delete any client logo" on storage.objects;
create policy "Admins can delete any client logo"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'client-logos'
    and public.is_admin()
  );
