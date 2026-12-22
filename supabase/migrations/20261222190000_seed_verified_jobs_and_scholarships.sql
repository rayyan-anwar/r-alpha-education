-- Add official government job and scholarship sources plus current listings.
-- Every listing is saved as a draft; an authorised editor must review before publication.
INSERT INTO public.sources (name, authority_type, url)
SELECT v.name, 'official', v.url
FROM (VALUES
  ('Reserve Bank of India','https://www.rbi.org.in/'),
  ('Andaman Lakshadweep Harbour Works','https://www.ipa.org.in/'),
  ('NHPC Limited','https://www.nhpcindia.com/')
) AS v(name,url)
WHERE NOT EXISTS (SELECT 1 FROM public.sources s WHERE s.name=v.name);

WITH source_map AS (
  SELECT name,id FROM public.sources
),
job_rows(source_name,title,summary,eligibility,location,publication_date,deadline,notice_url,minimum_qualification,age_minimum,age_maximum) AS (
  VALUES
  ('Reserve Bank of India',
   'RBI Officers in Grade A (DR) General, CSG Cadre, Panel Year 2026',
   '40 vacancies. Online application closes 24 December 2026 at 6:00 PM. Online examination scheduled for 18 January 2027.',
   'Indian citizens and other eligible nationality categories under the official notice. Age 21–28 as on 1 December 2026, subject to relaxations. Graduation in any discipline with 55% aggregate (45% for eligible SC/ST/PwBD candidates) OR postgraduate degree with pass class. Read the official notice for all conditions.',
   'India', DATE '2026-12-04', DATE '2026-12-24',
   'https://www.rbi.org.in/scripts/BS_ViewContent.aspx?Id=5241',
   'Graduation with 55% aggregate or postgraduate degree with pass class',21,28),
  ('Andaman Lakshadweep Harbour Works',
   'Junior Engineer (Civil / Mechanical), ALHW Recruitment 2026',
   '28 Group B non-gazetted vacancies: 20 Civil and 8 Mechanical. Applications are through the Indian Ports Association portal. Closing date stated as 7 January 2027 (tentative in the notice).',
   'Diploma in Civil Engineering for JE Civil or Diploma in Mechanical Engineering for JE Mechanical; higher qualification in the same core discipline is also accepted. Indian citizens only. Maximum age 30 years, with applicable relaxations. Island service liability applies.',
   'Andaman & Nicobar Islands and Lakshadweep', DATE '2026-11-27', DATE '2027-01-07',
   'https://smportkolkata.shipping.gov.in/smpk/wp-content/uploads/2026/12/Microsoft-Word-Final-ALHW.pdf',
   'Diploma in Civil or Mechanical Engineering (same-discipline higher qualification accepted)',NULL,30),
  ('NHPC Limited',
   'NHPC Trainee Engineer (Civil / Electrical / Mechanical), Advertisement 07/2026',
   '205 vacancies across NHPC and NHDC. Recruitment uses the best valid GATE 2025 or GATE 2026 score, followed by group discussion and personal interview. Application closes 26 December 2026 at 5:00 PM.',
   'Full-time regular engineering degree in the relevant Civil, Electrical or Mechanical discipline with at least 60% marks (or equivalent grade), plus a valid GATE 2025 or GATE 2026 score in the corresponding paper. Final-year candidates are not eligible. Maximum age 30 years, subject to relaxations.',
   'India', DATE '2026-11-24', DATE '2026-12-26',
   'https://www.nhpcindia.com/assests/pzi_public/job/details_1795520940_9576.pdf',
   'Relevant full-time Engineering degree with 60% marks and valid GATE 2025/2026 score',NULL,30),
  ('Union Public Service Commission',
   'CBI (Deputy Superintendent of Police) Limited Departmental Competitive Examination 2027',
   'Official notice lists 14 anticipated vacancies and an examination in February 2027. Application closes 5 January 2027 at 6:00 PM.',
   'This is a limited departmental competitive examination for eligible personnel within the Central Bureau of Investigation. It is NOT a general-public vacancy. Applicants must meet the detailed departmental eligibility rules in the official notice.',
   'New Delhi', DATE '2026-12-16', DATE '2027-01-05',
   'https://upsc.gov.in/uploads/2026/11/Notif-CBI-DSP-LDCE-2027-Engl-161226.pdf',
   'Departmental eligibility as specified in the official CBI DSP LDCE rules',NULL,NULL)
)
INSERT INTO public.opportunities
  (source_id,title,summary,eligibility,location,publication_date,deadline,status,
   official_notice_url,verified_at,minimum_qualification,age_minimum,age_maximum)
SELECT sm.id,j.title,j.summary,j.eligibility,j.location,j.publication_date,j.deadline,'draft',
       j.notice_url,now(),j.minimum_qualification,j.age_minimum,j.age_maximum
FROM job_rows j JOIN source_map sm ON sm.name=j.source_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.opportunities o
  WHERE o.title=j.title AND o.source_id=sm.id
);

WITH nsp AS (
  SELECT id FROM public.sources WHERE name='National Scholarship Portal' ORDER BY created_at LIMIT 1
),
scholarship_rows(title,summary,eligibility,deadline,notice_url,minimum_qualification,eligible_categories) AS (
  VALUES
  ('PM-USP Central Sector Scheme of Scholarship for College and University Students (CSSS), AY 2026–27',
   'Fresh applications are open on the National Scholarship Portal. Student application deadline: 31 December 2026. One Time Registration (OTR) is required.',
   'For eligible college and university students meeting the merit, income and other conditions in the official scheme guidelines. Verify the detailed eligibility and institution requirements on NSP before applying.',
   DATE '2026-12-31','https://scholarships.gov.in/All-Scholarships',
   'College or university enrolment; scheme-specific merit and income conditions apply',
   ARRAY['College students','University students']),
  ('PM YASASVI Top Class Education in Schools for OBC, EBC and DNT Students, AY 2026–27',
   'Fresh applications are open on NSP. Student application deadline: 31 December 2026. NSP currently advises students from Rajasthan, Keralam and Karnataka to wait for the portal to open for those states.',
   'For eligible OBC, EBC and DNT school students under the official PM YASASVI scheme. State-specific application availability applies; check NSP announcements and scheme guidelines.',
   DATE '2026-12-31','https://scholarships.gov.in/student-announcements',
   'School enrolment; OBC/EBC/DNT category and scheme conditions apply',
   ARRAY['OBC','EBC','DNT','School students']),
  ('Scholarship for Top Class Education for Students with Disabilities, AY 2026–27',
   'Fresh applications are open on NSP. Student application deadline: 31 December 2026. Students must complete the required UDID consent step before applying.',
   'For eligible students with disabilities admitted to institutions covered by the scheme. UDID portal consent is required as stated in the NSP announcement. Check the official scheme guidelines for disability, institution and income conditions.',
   DATE '2026-12-31','https://scholarships.gov.in/All-Scholarships',
   'Enrolment in an eligible course/institution; disability documentation and UDID consent required',
   ARRAY['Students with disabilities']),
  ('Post Matric Scholarship for Students with Disabilities, AY 2026–27',
   'Student applications are open on NSP through 31 December 2026. Verification deadlines for institutes and officers may differ from the student deadline.',
   'For eligible students with disabilities pursuing post-matric or post-secondary studies under the official scheme. UDID consent and all scheme-specific eligibility conditions must be checked on NSP.',
   DATE '2026-12-31','https://scholarships.gov.in/All-Scholarships',
   'Post-matric or post-secondary enrolment; disability documentation required',
   ARRAY['Students with disabilities']),
  ('National Means-cum-Merit Scholarship (NMMS), AY 2026–27',
   'Student applications are open on NSP through 31 December 2026. Institute and officer verification deadlines are separate.',
   'For eligible school students selected under the NMMS process and meeting the official family-income, school and academic requirements. Check the current scheme guidelines and state selection process.',
   DATE '2026-12-31','https://scholarships.gov.in/All-Scholarships',
   'School student; selection and income criteria apply',
   ARRAY['School students']),
  ('Free Coaching for SCs, OBCs and beneficiaries of PM CARES Children Scheme, AY 2026–27',
   'Student applications are open on NSP through 31 December 2026. Confirm the current course, beneficiary and verification rules in the scheme guidelines.',
   'For eligible SC and OBC candidates and beneficiaries of the PM CARES Children Scheme under the official free-coaching scheme. Specific category, income and course conditions apply.',
   DATE '2026-12-31','https://scholarships.gov.in/All-Scholarships',
   'As specified by the scheme for SC/OBC candidates and PM CARES Children beneficiaries',
   ARRAY['SC','OBC','PM CARES Children beneficiaries'])
)
INSERT INTO public.scholarships
  (source_id,title,summary,eligibility,publication_date,deadline,status,
   official_notice_url,verified_at,minimum_qualification,eligible_categories)
SELECT nsp.id,s.title,s.summary,s.eligibility,DATE '2026-12-22',s.deadline,'draft',
       s.notice_url,now(),s.minimum_qualification,s.eligible_categories
FROM scholarship_rows s CROSS JOIN nsp
WHERE NOT EXISTS (
  SELECT 1 FROM public.scholarships x
  WHERE x.title=s.title AND x.source_id=nsp.id
);
