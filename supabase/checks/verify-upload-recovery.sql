-- Read-only checks. No Storage object or CMS content is modified.
with checks as (
  select 'upload_recovery_migration' as check_name, exists(select 1 from supabase_migrations.schema_migrations where version='20261114000100') as passed
  union all select 'upload_intents_private_rls', count(*)=1 and bool_and(c.relrowsecurity) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private' and c.relname='cms_uploads'
  union all select 'upload_intents_no_direct_access', not exists(select 1 from (values('anon'),('authenticated'),('service_role')) r(name) where has_table_privilege(r.name,'private.cms_uploads','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))
  union all select 'upload_candidates_service_only', has_function_privilege('service_role','public.list_cms_upload_cleanup()','EXECUTE') and not has_function_privilege('authenticated','public.list_cms_upload_cleanup()','EXECUTE') and not has_function_privilege('anon','public.list_cms_upload_cleanup()','EXECUTE')
  union all select 'upload_rpc_hardened', count(*)=5 and bool_and(p.prosecdef and 'search_path=""'=any(p.proconfig) and not has_function_privilege('anon',p.oid,'EXECUTE')) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where (n.nspname='public' and p.proname in ('begin_cms_upload','claim_cms_upload_cleanup','list_cms_upload_cleanup')) or (n.nspname='private' and p.proname in ('can_insert_cms_upload','can_delete_cms_upload'))
  union all select 'upload_deletion_policy', count(*)=1 and bool_and(cmd='DELETE' and qual like '%can_delete_cms_upload%') from pg_policies where schemaname='storage' and tablename='objects' and policyname='cms_images_delete_failed_upload'
  union all select 'upload_intent_insert_policy', count(*)=1 and bool_and(with_check like '%can_insert_cms_upload%') from pg_policies where schemaname='storage' and tablename='objects' and policyname='cms_images_insert'
  union all select 'upload_intent_audited', exists(select 1 from pg_trigger where tgrelid='private.cms_uploads'::regclass and tgname='audit_cms_uploads' and not tgisinternal)
) select check_name,passed from checks order by check_name;
