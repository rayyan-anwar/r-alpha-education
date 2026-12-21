create or replace function public.can_review_partner_submissions()
returns boolean language sql stable security definer set search_path=''
as $function$ select coalesce(private.has_role('admin') or private.has_role('editor'),false); $function$;
revoke all on function public.can_review_partner_submissions() from public,anon;
grant execute on function public.can_review_partner_submissions() to authenticated;

create or replace function public.can_manage_ad_campaigns()
returns boolean language sql stable security definer set search_path=''
as $function$ select coalesce(private.has_role('admin'),false); $function$;
revoke all on function public.can_manage_ad_campaigns() from public,anon;
grant execute on function public.can_manage_ad_campaigns() to authenticated;
