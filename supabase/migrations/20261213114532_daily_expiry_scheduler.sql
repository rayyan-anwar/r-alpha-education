create extension if not exists pg_cron with schema pg_catalog;

select cron.unschedule(jobid)
from cron.job
where jobname = 'r-alpha-education-daily-expiry';

select cron.schedule(
  'r-alpha-education-daily-expiry',
  '15 0 * * *',
  $job$
    update public.opportunities
    set status = 'expired', updated_at = now()
    where status in ('published', 'tentative')
      and deadline is not null
      and deadline < (now() at time zone 'Asia/Kolkata')::date;

    update public.scholarships
    set status = 'expired', updated_at = now()
    where status in ('published', 'tentative')
      and deadline is not null
      and deadline < (now() at time zone 'Asia/Kolkata')::date;
  $job$
);
