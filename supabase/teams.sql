alter table teams
  add column if not exists slug text,
  add column if not exists name text,
  add column if not exists color text,
  add column if not exists debut text,
  add column if not exists hq text,
  add column if not exists founders text,
  add column if not exists motto text,
  add column if not exists about text;

alter table character_teams add column if not exists status text default 'current';

create temp table seed (slug text, name text, pattern text, color text, debut text, hq text, founders text, motto text, about text);
insert into seed values
('avengers','Avengers','(?<!dark )avengers','#ef4444','The Avengers #1 (1963)','Avengers Mansion','Iron Man, Thor, Hulk, Ant-Man, Wasp','Avengers Assemble!','Earth''s Mightiest Heroes, first united against Loki.'),
('x-men','X-Men','x-men','#facc15','X-Men #1 (1963)','Xavier Institute','Professor X, Cyclops, Jean Grey, Beast, Angel, Iceman','To me, my X-Men!','Mutants who protect a world that fears them.'),
('fantastic-four','Fantastic Four','fantastic four','#38bdf8','Fantastic Four #1 (1961)','Baxter Building','Mister Fantastic, Invisible Woman, Human Torch, Thing','It''s clobberin'' time!','Marvel''s First Family, transformed by cosmic rays.'),
('thunderbolts','Thunderbolts','thunderbolts','#f97316','Incredible Hulk #449 (1997)','Four Freedoms Plaza (early era)','Baron Zemo, Atlas, MACH-1, Meteorite, Songbird, Techno','Justice, like lightning!','Villains posing as heroes, some of whom came to like the job.'),
('guardians','Guardians of the Galaxy','guardians of the galaxy','#a855f7','Marvel Super-Heroes #18 (1969)','Knowhere (modern era)','Vance Astro, Charlie-27, Martinex, Yondu','Protectors of the cosmos','Spacefaring misfits who defend the galaxy.'),
('defenders','Defenders','(?<!secret )defenders','#22c55e','Marvel Feature #1 (1971)','Sanctum Sanctorum','Doctor Strange, Hulk, Namor','The non-team','Loners who team up only when a threat demands it.'),
('brotherhood','Brotherhood of Mutants','brotherhood','#e11d48','X-Men #4 (1964)','Asteroid M','Magneto, Toad, Mastermind, Quicksilver, Scarlet Witch','Mutant supremacy','Magneto''s answer to Xavier''s dream.'),
('sinister-six','Sinister Six','sinister (six|twelve)','#84cc16','Amazing Spider-Man Annual #1 (1964)','No fixed base','Doctor Octopus, Electro, Kraven, Mysterio, Sandman, Vulture','Six against one spider','Spider-Man''s enemies pooling their talents.');

update teams t set slug=s.slug, color=s.color, debut=s.debut, hq=s.hq, founders=s.founders, motto=s.motto, about=s.about
from seed s where lower(t.name)=lower(s.name);

insert into teams (slug,name,color,debut,hq,founders,motto,about)
select slug,name,color,debut,hq,founders,motto,about from seed s
where not exists (select 1 from teams t where lower(t.name)=lower(s.name));

-- one-time fill of memberships from the bios
insert into character_teams (character_id, team_id, status)
select c.id, t.id,
  case when exists (
    select 1 from regexp_split_to_table(split_part(c.bio,'Group affiliation:',2), ';') part
    where part ~* s.pattern and part !~* ('(former|ally|enemy).*' || s.pattern)
  ) then 'current' else 'former' end
from characters c
join seed s on split_part(c.bio,'Group affiliation:',2) ~* s.pattern
join teams t on t.slug = s.slug
where not exists (select 1 from character_teams x where x.character_id=c.id and x.team_id=t.id);

drop table seed;

-- allow the website to read
alter table teams enable row level security;
alter table character_teams enable row level security;
drop policy if exists "public read teams" on teams;
create policy "public read teams" on teams for select using (true);
drop policy if exists "public read character_teams" on character_teams;
create policy "public read character_teams" on character_teams for select using (true);
