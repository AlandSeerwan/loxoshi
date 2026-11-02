-- DEVELOPMENT ONLY: four sample clubs, clearly labelled as demo data.
-- Run in the Supabase SQL Editor after 0002. Safe to run twice. Contains no student data.
insert into public.clubs (name, category, short_description, description)
select v.name, v.category, v.short_description, v.description
from (values
  ('Demo Movie Club',       'Arts',        'Demo club: film nights and discussion.',          'DEMO DATA. A sample club for the movie lovers of the prototype.'),
  ('Demo Engineering Club', 'Academic',    'Demo club: projects and builds.',                 'DEMO DATA. A sample club for engineering projects.'),
  ('Demo Sports Club',      'Sports',      'Demo club: friendly games and training.',         'DEMO DATA. A sample club for sports fans.'),
  ('Demo Medical Club',     'Academic',    'Demo club: health topics and study sessions.',    'DEMO DATA. A sample club for medical students.')
) as v(name, category, short_description, description)
where not exists (select 1 from public.clubs c where lower(c.name) = lower(v.name));

