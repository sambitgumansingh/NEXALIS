alter table teams add column if not exists image_url text;

update teams t set image_url = c.image_url
from (values
  ('avengers','Captain America'),
  ('x-men','Cyclops'),
  ('fantastic-four','Mister Fantastic'),
  ('thunderbolts','Bullseye'),
  ('guardians','Drax the Destroyer'),
  ('defenders','Doctor Strange'),
  ('brotherhood','Blob'),
  ('sinister-six','Doctor Octopus')
) as v(slug, hero)
join characters c on c.name = v.hero
where t.slug = v.slug;
