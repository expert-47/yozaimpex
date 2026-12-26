-- Backfill the real public contact details without overwriting other stored
-- content or valid contact details already entered in Admin > Site & SEO.
-- Safe to rerun after supabase/schema.sql and supabase/seo-migration.sql.

insert into public.site_content (id, data)
values (
  'global',
  '{"contactPhone":"07474 209954","contactAddress":"167–169 Great Portland Street, 5th Floor, London, W1W 5PF"}'::jsonb
)
on conflict (id) do nothing;

update public.site_content
set data = jsonb_set(data, '{contactPhone}', '"07474 209954"'::jsonb),
    updated_at = now()
where id = 'global'
  and (
    nullif(btrim(data->>'contactPhone'), '') is null
    or data->>'contactPhone' like '+00%'
    or data->>'contactPhone' like '%000 000%'
    or data->>'contactPhone' = '+00 000 000 0000'
  );

update public.site_content
set data = jsonb_set(data, '{contactAddress}', '"167–169 Great Portland Street, 5th Floor, London, W1W 5PF"'::jsonb),
    updated_at = now()
where id = 'global'
  and (
    nullif(btrim(data->>'contactAddress'), '') is null
    or data->>'contactAddress' ~* 'sample[[:space:]]*street|your[[:space:]]+city|placeholder'
  );
