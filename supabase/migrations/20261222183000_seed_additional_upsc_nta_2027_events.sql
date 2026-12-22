-- Add remaining confirmed UPSC 2027 events and NTA 2027 examination/application milestones.
-- Records remain drafts until an authorised editor completes the editorial review.
WITH src AS (
  SELECT
    (SELECT id FROM public.sources WHERE name='Union Public Service Commission' ORDER BY created_at LIMIT 1) AS upsc_id,
    (SELECT id FROM public.sources WHERE name='National Testing Agency' ORDER BY created_at LIMIT 1) AS nta_id
),
items(source_id, title, exam_name, event_type, event_date, date_status, notice_url, publication_date) AS (
  SELECT src.upsc_id, v.title, v.exam_name, v.event_type, v.event_date::date, 'confirmed',
         'https://upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf', DATE '2026-05-20'
  FROM src CROSS JOIN (VALUES
    ('Combined Geo-Scientist (Main) Examination, 2027','Combined Geo-Scientist (Main) Examination, 2027','Examination · 2 days','2027-06-19'),
    ('Civil Services (Main) Examination, 2027','Civil Services (Main) Examination, 2027','Examination · 5 days','2027-08-20'),
    ('NDA and Naval Academy Examination (II), 2027','National Defence Academy and Naval Academy Examination (II), 2027','Examination · 1 day','2027-09-19'),
    ('Combined Defence Services Examination (II), 2027','Combined Defence Services Examination (II), 2027','Examination · 1 day','2027-09-19'),
    ('Indian Forest Service (Main) Examination, 2027','Indian Forest Service (Main) Examination, 2027','Examination · 7 days','2027-11-21'),
    ('S.O. / Steno (GD-B/GD-I) LDCE, 2027','S.O. / Steno (GD-B/GD-I) LDCE, 2027','Examination · 2 days','2027-12-18')
  ) AS v(title,exam_name,event_type,event_date)
  UNION ALL
  SELECT src.nta_id, v.title, v.exam_name, v.event_type, v.event_date::date, v.date_status, v.notice_url, v.publication_date::date
  FROM src CROSS JOIN (VALUES
    ('SHRESHTA (NETS) 2027','SHRESHTA (NETS) 2027','Examination · 2:00 PM–5:00 PM','2027-01-10','confirmed','https://nta.ac.in/Download/Notice/Notice_20261114192445.pdf','2026-11-14'),
    ('SHRESHTA (NETS) 2027 · Admit card availability','SHRESHTA (NETS) 2027','Admit card availability','2027-01-03','confirmed','https://nta.ac.in/Download/Notice/Notice_20261114192445.pdf','2026-11-14'),
    ('JEE (Main) 2027 Session 1','Joint Entrance Examination (Main) 2027 Session 1','Examination window · 20–24 and 28 January','2027-01-20','confirmed','https://nta.ac.in/Download/Notice/Notice_20261127124848.pdf','2026-11-27'),
    ('CMAT 2027','Common Management Admission Test 2027','Examination · 3 hours','2027-02-11','confirmed','https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf','2026-11-23'),
    ('CMAT 2027 · Revised application deadline','Common Management Admission Test 2027','Application deadline · 11:50 PM','2026-12-23','confirmed','https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf','2026-12-20'),
    ('CMAT 2027 · Fee transaction deadline','Common Management Admission Test 2027','Fee transaction deadline · 11:50 PM','2026-12-24','confirmed','https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf','2026-12-20'),
    ('CMAT 2027 · Late application window closes','Common Management Admission Test 2027','Late application deadline · 11:50 PM','2026-12-28','confirmed','https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf','2026-12-20'),
    ('CMAT 2027 · Application correction window closes','Common Management Admission Test 2027','Application correction deadline · 11:50 PM','2026-12-31','confirmed','https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf','2026-12-20'),
    ('CMAT 2027 · Admit card availability','Common Management Admission Test 2027','Admit card availability','2027-02-04','confirmed','https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf','2026-11-23'),
    ('CMAT 2027 · Provisional answer-key challenge window','Common Management Admission Test 2027','Answer-key challenge window · opens','2027-02-19','confirmed','https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf','2026-11-23'),
    ('CMAT 2027 · Result declaration','Common Management Admission Test 2027','Result declaration','2027-02-25','confirmed','https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf','2026-11-23'),
    ('CUET (PG) 2027 · Regular application deadline','Common University Entrance Test (PG) 2027','Application deadline · 11:50 PM','2027-01-11','confirmed','https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf','2026-12-21'),
    ('CUET (PG) 2027 · Late application window closes','Common University Entrance Test (PG) 2027','Late application deadline · 11:50 PM','2027-01-15','confirmed','https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf','2026-12-21'),
    ('CUET (PG) 2027 · Correction window closes','Common University Entrance Test (PG) 2027','Application correction deadline · 11:50 PM','2027-01-18','confirmed','https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf','2026-12-21'),
    ('CUET (PG) 2027 · Examination begins','Common University Entrance Test (PG) 2027','Examination window begins · shift on admit card','2027-03-02','tentative','https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf','2026-12-21'),
    ('CUET (PG) 2027 · Admit card availability','Common University Entrance Test (PG) 2027','Admit card availability','2027-02-23','confirmed','https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf','2026-12-21')
  ) AS v(title,exam_name,event_type,event_date,date_status,notice_url,publication_date)
)
INSERT INTO public.exam_events
  (source_id,title,exam_name,event_type,event_date,date_status,official_notice_url,publication_date,verified_at,status)
SELECT i.source_id,i.title,i.exam_name,i.event_type,i.event_date,i.date_status,i.notice_url,i.publication_date,now(),'draft'
FROM items i
WHERE i.source_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM public.exam_events e
  WHERE e.source_id=i.source_id AND e.title=i.title
    AND e.event_date IS NOT DISTINCT FROM i.event_date
);
