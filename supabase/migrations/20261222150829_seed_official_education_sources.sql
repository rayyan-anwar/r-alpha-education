insert into public.sources (name, authority_type, url)
select seed.name, seed.authority_type, seed.url
from (values
  ('Union Public Service Commission','official','https://upsc.gov.in/'),
  ('Staff Selection Commission','official','https://ssc.gov.in/'),
  ('National Testing Agency','official','https://nta.ac.in/'),
  ('Railway Recruitment Boards','official','https://www.rrbcdg.gov.in/'),
  ('Institute of Banking Personnel Selection','official','https://www.ibps.in/'),
  ('Central Board of Secondary Education','official','https://www.cbse.gov.in/'),
  ('Council for the Indian School Certificate Examinations','official','https://cisce.org/'),
  ('Central Teacher Eligibility Test','official','https://ctet.nic.in/'),
  ('Uttar Pradesh Public Service Commission','official','https://uppsc.up.nic.in/'),
  ('Uttar Pradesh Subordinate Services Selection Commission','official','https://upsssc.gov.in/'),
  ('National Scholarship Portal','official','https://scholarships.gov.in/'),
  ('Uttar Pradesh Scholarship Portal','official','https://scholarship.up.gov.in/'),
  ('University Grants Commission','official','https://www.ugc.gov.in/'),
  ('All India Council for Technical Education','official','https://www.aicte-india.org/'),
  ('National Career Service','official','https://www.ncs.gov.in/'),
  ('Employment News','official','https://employmentnews.gov.in/'),
  ('Sarkari Result','discovery','https://www.sarkariresult.com/'),
  ('FreeJobAlert','discovery','https://www.freejobalert.com/')
) as seed(name, authority_type, url)
where not exists (select 1 from public.sources existing where existing.name = seed.name);

