create or replace function public.protect_coaching_centre_review_fields()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and not private.has_role('admin') then
    if new.name is distinct from old.name
      or new.description is distinct from old.description
      or new.logo_url is distinct from old.logo_url
      or new.contact_email is distinct from old.contact_email
      or new.phone is distinct from old.phone
      or new.website_url is distinct from old.website_url
      or new.address is distinct from old.address
      or new.city is distinct from old.city
      or new.state is distinct from old.state
      or new.pincode is distinct from old.pincode
      or new.delivery_modes is distinct from old.delivery_modes
      or new.exam_categories is distinct from old.exam_categories then
      new.verification_status := 'pending_review';
      new.publication_status := 'unpublished';
      new.reviewer_note := null;
      new.reviewed_by := null;
      new.reviewed_at := null;
      new.featured_until := null;
    else
      new.verification_status := old.verification_status;
      new.publication_status := old.publication_status;
      new.reviewer_note := old.reviewer_note;
      new.reviewed_by := old.reviewed_by;
      new.reviewed_at := old.reviewed_at;
      new.featured_until := old.featured_until;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create or replace function public.protect_coaching_course_status()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and not private.has_role('admin') then
    if new.title is distinct from old.title or new.description is distinct from old.description
      or new.exam_category is distinct from old.exam_category or new.subject is distinct from old.subject
      or new.level is distinct from old.level or new.delivery_mode is distinct from old.delivery_mode
      or new.fee_inr is distinct from old.fee_inr or new.duration is distinct from old.duration then
      new.status := 'pending_review';
    else
      new.status := old.status;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;