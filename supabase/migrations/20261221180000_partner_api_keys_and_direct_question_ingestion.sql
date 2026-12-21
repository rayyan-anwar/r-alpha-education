create table if not exists private.partner_api_keys (
  id uuid primary key default gen_random_uuid(),
  key_hash text not null unique check (key_hash ~ '^[a-f0-9]{64}$'),
  provider_name text not null check (char_length(provider_name) between 2 and 120),
  provider_website text not null check (provider_website ~ '^https://'),
  contact_email text not null check (char_length(contact_email) between 5 and 254),
  created_by uuid not null references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
alter table private.partner_api_keys enable row level security;
revoke all on table private.partner_api_keys from public, anon, authenticated;

create or replace function private.create_partner_api_key(p_key_hash text,p_provider_name text,p_provider_website text,p_contact_email text)
returns uuid language plpgsql security definer set search_path=''
as $fn$
declare actor uuid := auth.uid(); new_id uuid;
begin
 if actor is null or not private.has_role('admin') then raise exception 'admin role required'; end if;
 if p_key_hash !~ '^[a-f0-9]{64}$' or char_length(p_provider_name) not between 2 and 120 or p_provider_website !~ '^https://' or char_length(p_contact_email) not between 5 and 254 then raise exception 'invalid partner key details'; end if;
 insert into private.partner_api_keys(key_hash,provider_name,provider_website,contact_email,created_by)
 values(p_key_hash,left(trim(p_provider_name),120),p_provider_website,left(trim(p_contact_email),254),actor) returning id into new_id;
 return new_id;
end; $fn$;

create or replace function private.list_partner_api_keys()
returns table(id uuid,provider_name text,provider_website text,contact_email text,active boolean,created_at timestamptz,last_used_at timestamptz)
language plpgsql security definer set search_path=''
as $fn$
begin
 if auth.uid() is null or not private.has_role('admin') then raise exception 'admin role required'; end if;
 return query select k.id,k.provider_name,k.provider_website,k.contact_email,k.active,k.created_at,k.last_used_at from private.partner_api_keys k order by k.created_at desc limit 100;
end; $fn$;

create or replace function private.revoke_partner_api_key(p_key_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $fn$
begin
 if auth.uid() is null or not private.has_role('admin') then raise exception 'admin role required'; end if;
 update private.partner_api_keys set active=false where id=p_key_id;
 return found;
end; $fn$;

create or replace function private.submit_partner_question_pack_with_key(p_key_hash text,p_title text,p_catalog_node_id uuid,p_source_url text,p_licence_type text,p_questions jsonb)
returns uuid language plpgsql security definer set search_path=''
as $fn$
declare partner private.partner_api_keys%rowtype; submission_id uuid;
begin
 if p_key_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid API key'; end if;
 select * into partner from private.partner_api_keys where key_hash=p_key_hash and active=true for update;
 if not found then raise exception 'invalid or revoked API key'; end if;
 if (select count(*) from public.partner_question_submissions s where s.submitted_by=partner.created_by and s.created_at > now()-interval '1 hour') >= 20 then raise exception 'partner submission rate limit exceeded'; end if;
 if char_length(trim(p_title)) not between 3 and 180 or p_source_url !~ '^https://' or p_licence_type not in ('owned','written_permission','public_domain','official_reuse_policy') or jsonb_typeof(p_questions)<>'array' or jsonb_array_length(p_questions) not between 1 and 200 or octet_length(p_questions::text)>700000 then raise exception 'invalid question pack metadata'; end if;
 if not exists(select 1 from public.education_catalog_nodes n where n.id=p_catalog_node_id) then raise exception 'unknown education category'; end if;
 if exists (select 1 from jsonb_array_elements(p_questions) q where jsonb_typeof(q)<>'object' or coalesce(length(trim(q->>'prompt')),0)=0 or length(q->>'prompt')>12000 or jsonb_typeof(q->'options')<>'array' or jsonb_array_length(q->'options') not between 2 and 8 or coalesce(q->>'correct_answer','')='' or not exists(select 1 from jsonb_array_elements_text(q->'options') o where o=q->>'correct_answer')) then raise exception 'one or more questions have invalid prompts, options, or answer keys'; end if;
 insert into public.partner_question_submissions(submitted_by,provider_name,provider_website,contact_email,title,catalog_node_id,source_url,licence_type,licence_confirmed,questions)
 values(partner.created_by,partner.provider_name,partner.provider_website,partner.contact_email,trim(p_title),p_catalog_node_id,p_source_url,p_licence_type,true,p_questions) returning id into submission_id;
 update private.partner_api_keys set last_used_at=now() where id=partner.id;
 return submission_id;
end; $fn$;

revoke all on function private.create_partner_api_key(text,text,text,text) from public,anon,authenticated;
revoke all on function private.list_partner_api_keys() from public,anon,authenticated;
revoke all on function private.revoke_partner_api_key(uuid) from public,anon,authenticated;
revoke all on function private.submit_partner_question_pack_with_key(text,text,uuid,text,text,jsonb) from public,anon,authenticated;
grant usage on schema private to anon,authenticated;
grant execute on function private.create_partner_api_key(text,text,text,text) to authenticated;
grant execute on function private.list_partner_api_keys() to authenticated;
grant execute on function private.revoke_partner_api_key(uuid) to authenticated;
grant execute on function private.submit_partner_question_pack_with_key(text,text,uuid,text,text,jsonb) to anon,authenticated;

create or replace function public.create_partner_api_key(p_key_hash text,p_provider_name text,p_provider_website text,p_contact_email text)
returns uuid language sql security invoker set search_path=''
as $fn$ select private.create_partner_api_key(p_key_hash,p_provider_name,p_provider_website,p_contact_email); $fn$;
create or replace function public.list_partner_api_keys()
returns table(id uuid,provider_name text,provider_website text,contact_email text,active boolean,created_at timestamptz,last_used_at timestamptz)
language sql security invoker set search_path=''
as $fn$ select * from private.list_partner_api_keys(); $fn$;
create or replace function public.revoke_partner_api_key(p_key_id uuid)
returns boolean language sql security invoker set search_path=''
as $fn$ select private.revoke_partner_api_key(p_key_id); $fn$;
create or replace function public.submit_partner_question_pack_with_key(p_key_hash text,p_title text,p_catalog_node_id uuid,p_source_url text,p_licence_type text,p_questions jsonb)
returns uuid language sql security invoker set search_path=''
as $fn$ select private.submit_partner_question_pack_with_key(p_key_hash,p_title,p_catalog_node_id,p_source_url,p_licence_type,p_questions); $fn$;
revoke all on function public.create_partner_api_key(text,text,text,text) from public,anon;
revoke all on function public.list_partner_api_keys() from public,anon;
revoke all on function public.revoke_partner_api_key(uuid) from public,anon;
revoke all on function public.submit_partner_question_pack_with_key(text,text,uuid,text,text,jsonb) from public;
grant execute on function public.create_partner_api_key(text,text,text,text) to authenticated;
grant execute on function public.list_partner_api_keys() to authenticated;
grant execute on function public.revoke_partner_api_key(uuid) to authenticated;
grant execute on function public.submit_partner_question_pack_with_key(text,text,uuid,text,text,jsonb) to anon,authenticated;