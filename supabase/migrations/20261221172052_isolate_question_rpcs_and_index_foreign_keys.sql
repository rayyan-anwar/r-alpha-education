-- Keep privileged question workflows out of the exposed public RPC schema.
grant usage on schema private to authenticated;

alter function public.review_partner_question_submission(uuid,text,text) set schema private;
alter function public.save_question_item(uuid,uuid,uuid,text,text,jsonb,jsonb,numeric,numeric,text,text,text,text,text) set schema private;
alter function public.submit_question_attempt(uuid,jsonb,integer) set schema private;
alter function public.submit_question_bank_review(uuid) set schema private;

revoke all on function private.review_partner_question_submission(uuid,text,text) from public, anon;
revoke all on function private.save_question_item(uuid,uuid,uuid,text,text,jsonb,jsonb,numeric,numeric,text,text,text,text,text) from public, anon;
revoke all on function private.submit_question_attempt(uuid,jsonb,integer) from public, anon;
revoke all on function private.submit_question_bank_review(uuid) from public, anon;
grant execute on function private.review_partner_question_submission(uuid,text,text) to authenticated;
grant execute on function private.save_question_item(uuid,uuid,uuid,text,text,jsonb,jsonb,numeric,numeric,text,text,text,text,text) to authenticated;
grant execute on function private.submit_question_attempt(uuid,jsonb,integer) to authenticated;
grant execute on function private.submit_question_bank_review(uuid) to authenticated;

create or replace function public.review_partner_question_submission(p_submission_id uuid,p_decision text,p_note text default null)
returns uuid language sql security invoker set search_path=''
as $function$ select private.review_partner_question_submission(p_submission_id,p_decision,p_note); $function$;
create or replace function public.save_question_item(p_question_id uuid,p_bank_id uuid,p_catalog_node_id uuid,p_prompt text,p_question_type text,p_options jsonb,p_correct_answer jsonb,p_marks numeric default 1,p_negative_marks numeric default 0,p_difficulty text default 'medium',p_explanation text default '',p_source_type text default 'original',p_source_reference text default null,p_source_url text default null)
returns uuid language sql security invoker set search_path=''
as $function$ select private.save_question_item(p_question_id,p_bank_id,p_catalog_node_id,p_prompt,p_question_type,p_options,p_correct_answer,p_marks,p_negative_marks,p_difficulty,p_explanation,p_source_type,p_source_reference,p_source_url); $function$;
create or replace function public.submit_question_attempt(p_bank_id uuid,p_answers jsonb,p_duration_seconds integer default 0)
returns jsonb language sql security invoker set search_path=''
as $function$ select private.submit_question_attempt(p_bank_id,p_answers,p_duration_seconds); $function$;
create or replace function public.submit_question_bank_review(p_bank_id uuid)
returns uuid language sql security invoker set search_path=''
as $function$ select private.submit_question_bank_review(p_bank_id); $function$;

revoke all on function public.review_partner_question_submission(uuid,text,text) from public, anon;
revoke all on function public.save_question_item(uuid,uuid,uuid,text,text,jsonb,jsonb,numeric,numeric,text,text,text,text,text) from public, anon;
revoke all on function public.submit_question_attempt(uuid,jsonb,integer) from public, anon;
revoke all on function public.submit_question_bank_review(uuid) from public, anon;
grant execute on function public.review_partner_question_submission(uuid,text,text) to authenticated;
grant execute on function public.save_question_item(uuid,uuid,uuid,text,text,jsonb,jsonb,numeric,numeric,text,text,text,text,text) to authenticated;
grant execute on function public.submit_question_attempt(uuid,jsonb,integer) to authenticated;
grant execute on function public.submit_question_bank_review(uuid) to authenticated;

create index if not exists ad_campaigns_approved_by_idx on public.ad_campaigns(approved_by);
create index if not exists ad_campaigns_created_by_idx on public.ad_campaigns(created_by);
create index if not exists education_catalog_nodes_created_by_idx on public.education_catalog_nodes(created_by);
create index if not exists partner_question_submissions_catalog_node_idx on public.partner_question_submissions(catalog_node_id);
create index if not exists partner_question_submissions_reviewed_by_idx on public.partner_question_submissions(reviewed_by);
create index if not exists question_banks_created_by_idx on public.question_banks(created_by);
create index if not exists question_banks_reviewed_by_idx on public.question_banks(reviewed_by);
create index if not exists question_items_reviewed_by_idx on public.question_items(reviewed_by);
