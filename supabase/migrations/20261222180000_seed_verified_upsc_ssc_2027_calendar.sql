-- Seed verified UPSC 2027 and SSC 2026-27 calendar entries as drafts.
-- An authorised editor/admin must review each record before publication.
WITH upsc AS (
  SELECT id FROM public.sources WHERE name = 'Union Public Service Commission' ORDER BY created_at ASC LIMIT 1
),
ssc AS (
  SELECT id FROM public.sources WHERE name = 'Staff Selection Commission' ORDER BY created_at ASC LIMIT 1
),
items(source_id, title, exam_name, event_type, event_date, date_status, notice_url, publication_date) AS (
  SELECT upsc.id, v.title, v.exam_name, 'Examination', v.event_date::date, 'confirmed',
         'https://www.upsc.gov.in/examination-calendar/', DATE '2026-05-20'
  FROM upsc CROSS JOIN (VALUES
    ('Combined Geo-Scientist (Preliminary) Examination, 2027', 'Combined Geo-Scientist (Preliminary) Examination, 2027', '2027-01-10'),
    ('Engineering Services (Preliminary) Examination, 2027', 'Engineering Services (Preliminary) Examination, 2027', '2027-01-31'),
    ('CBI (DSP) LDCE, 2027', 'CBI (DSP) LDCE, 2027', '2027-02-27'),
    ('CISF AC(EXE) LDCE-2027', 'CISF AC(EXE) LDCE-2027', '2027-03-14'),
    ('NDA and Naval Academy Examination (I), 2027', 'National Defence Academy and Naval Academy Examination (I), 2027', '2027-04-11'),
    ('Combined Defence Services Examination (I), 2027', 'Combined Defence Services Examination (I), 2027', '2027-04-11'),
    ('Civil Services (Preliminary) Examination, 2027', 'Civil Services (Preliminary) Examination, 2027', '2027-05-23'),
    ('Indian Forest Service (Preliminary) Examination, 2027', 'Indian Forest Service (Preliminary) Examination, 2027', '2027-05-23'),
    ('Engineering Services (Main) Examination, 2027', 'Engineering Services (Main) Examination, 2027', '2027-06-18'),
    ('Indian Economic Service - Indian Statistical Service Examination, 2027', 'Indian Economic Service - Indian Statistical Service Examination, 2027', '2027-06-18'),
    ('Central Armed Police Forces (ACs) Examination, 2027', 'Central Armed Police Forces (ACs) Examination, 2027', '2027-07-04'),
    ('Combined Medical Services Examination, 2027', 'Combined Medical Services Examination, 2027', '2027-07-18')
  ) AS v(title, exam_name, event_date)
  UNION ALL
  SELECT ssc.id,
         'Constables (GD) Examination, 2027: tentative examination window',
         'Constables (GD) in CAPFs, NIA, SSF and Rifleman (GD) in Assam Rifles Examination, 2027',
         'Tentative examination window', NULL, 'notice_only',
         'https://ssc.gov.in/for-candidates/examination-calendar', DATE '2026-09-01'
  FROM ssc
)
INSERT INTO public.exam_events
  (source_id, title, exam_name, event_type, event_date, date_status,
   official_notice_url, publication_date, verified_at, status)
SELECT i.source_id, i.title, i.exam_name, i.event_type, i.event_date, i.date_status,
       i.notice_url, i.publication_date, now(), 'draft'
FROM items i
WHERE i.source_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.exam_events e
    WHERE e.exam_name = i.exam_name
      AND e.event_type = i.event_type
      AND e.event_date IS NOT DISTINCT FROM i.event_date
      AND e.source_id = i.source_id
  );
