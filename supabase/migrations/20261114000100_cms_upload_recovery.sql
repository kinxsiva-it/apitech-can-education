begin;
-- Intents precede Storage writes, so even a process crash leaves a recoverable ID.
create table private.cms_uploads (
  id uuid primary key,
  owner_id uuid not null references auth.users(id),
  path text not null unique,
  state text not null default 'uploading' check (state in ('uploading','registered','cleanup')),
  created_at timestamptz not null default now(),
  check (path = owner_id::text || '/' || id::text || '.webp')
);
alter table private.cms_uploads enable row level security;
revoke all on private.cms_uploads from public,anon,authenticated,service_role;
create index cms_uploads_recovery on private.cms_uploads(created_at) where state <> 'registered';
create trigger audit_cms_uploads after insert or update on private.cms_uploads for each row execute function private.audit_change();

create function public.begin_cms_upload(p_id uuid) returns uuid language plpgsql security definer set search_path='' as $$
begin
  perform private.require_admin();
  if p_id is null then raise exception 'Invalid upload ID' using errcode='22023'; end if;
  insert into private.cms_uploads(id,owner_id,path) values(p_id,auth.uid(),auth.uid()::text||'/'||p_id::text||'.webp');
  return p_id;
end; $$;

create function private.can_insert_cms_upload(p_path text) returns boolean language sql stable security definer set search_path='' as $$
  select private.is_active_admin() and exists (
    select 1 from private.cms_uploads where path=p_path and owner_id=auth.uid() and state='uploading');
$$;
revoke all on function private.can_insert_cms_upload(text) from public,anon,authenticated;
grant execute on function private.can_insert_cms_upload(text) to authenticated;
drop policy cms_images_insert on storage.objects;
create policy cms_images_insert on storage.objects for insert to authenticated
  with check(bucket_id='cms-images' and private.can_insert_cms_upload(name));

create or replace function public.register_cms_asset(p_id uuid,p_path text,p_bytes integer) returns uuid language plpgsql security definer set search_path='' as $$
declare job private.cms_uploads;
begin
  perform private.require_admin();
  -- Registration and cleanup compete for the same row lock. A cleanup tombstone
  -- prevents any late/retried registration from racing with Storage deletion.
  select * into job from private.cms_uploads where id=p_id for update;
  if not found or job.owner_id <> auth.uid() or job.path is distinct from p_path then
    raise exception 'Invalid upload' using errcode='22023';
  end if;
  if job.state='registered' and exists(select 1 from public.cms_assets where id=p_id and path=p_path and bytes=p_bytes) then return p_id; end if;
  if job.state <> 'uploading' then raise exception 'Upload is no longer active' using errcode='55000'; end if;
  if not exists(select 1 from storage.objects where bucket_id='cms-images' and name=p_path) then
    raise exception 'Missing upload' using errcode='22023';
  end if;
  insert into public.cms_assets(id,path,bytes,created_by) values(p_id,p_path,p_bytes,auth.uid());
  update private.cms_uploads set state='registered' where id=p_id;
  return p_id;
end; $$;

create function public.claim_cms_upload_cleanup(p_id uuid) returns text language plpgsql security definer set search_path='' as $$
declare job private.cms_uploads; worker boolean := current_setting('role',true)='service_role';
begin
  if not worker then perform private.require_admin(); end if;
  select * into job from private.cms_uploads where id=p_id for update;
  if not found then return null; end if;
  if not worker and job.owner_id <> auth.uid() then raise exception 'Not upload owner' using errcode='42501'; end if;
  if job.state='registered' or exists(select 1 from public.cms_assets where id=p_id or path=job.path) then return null; end if;
  if worker and job.state='uploading' and job.created_at > now()-interval '15 minutes' then return null; end if;
  if job.state <> 'cleanup' then update private.cms_uploads set state='cleanup' where id=p_id; end if;
  return job.path;
end; $$;

create function private.can_delete_cms_upload(p_path text) returns boolean language sql stable security definer set search_path='' as $$
  select private.is_active_admin() and exists (
    select 1 from private.cms_uploads u where u.path=p_path and u.owner_id=auth.uid() and u.state='cleanup'
      and not exists(select 1 from public.cms_assets a where a.id=u.id or a.path=u.path));
$$;
revoke all on function private.can_delete_cms_upload(text) from public,anon,authenticated;
grant execute on function private.can_delete_cms_upload(text) to authenticated;
create policy cms_images_delete_failed_upload on storage.objects for delete to authenticated
  using(bucket_id='cms-images' and private.can_delete_cms_upload(name));

-- Read-only candidate listing. No bucket-wide deletion, no user-supplied paths.
create function public.list_cms_upload_cleanup() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',q.id)), '[]'::jsonb) from (
    select u.id from private.cms_uploads u where
      (u.state='uploading' and u.created_at < now()-interval '15 minutes') or
      (u.state='cleanup' and exists(select 1 from storage.objects o where o.bucket_id='cms-images' and o.name=u.path))
    order by u.created_at,u.id limit 50
  ) q;
$$;
revoke all on function public.begin_cms_upload(uuid), public.claim_cms_upload_cleanup(uuid), public.list_cms_upload_cleanup() from public,anon,authenticated,service_role;
grant execute on function public.begin_cms_upload(uuid) to authenticated;
grant execute on function public.claim_cms_upload_cleanup(uuid) to authenticated,service_role;
grant execute on function public.list_cms_upload_cleanup() to service_role;
commit;
