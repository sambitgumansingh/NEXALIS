alter table profiles add column if not exists favorite_hero text, add column if not exists favorite_team text,
  add column if not exists favorite_movie text, add column if not exists next_movie text, add column if not exists bio text;
drop policy if exists edit_profile on profiles;
create policy edit_profile on profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists own_log on riddle_log;
create policy own_log on riddle_log for select using (auth.uid() = user_id);

alter table universes add column if not exists heroes text, add column if not exists story text;
insert into universes (designation,name,year,color,about,heroes,story) values
('Earth-811','Days of Future Past',1981,'#64748b','Sentinels rule a ruined future.','Kate Pryde, Wolverine, Rachel Summers','Survivors send a mind back in time to stop the assassination that starts the nightmare.'),
('Earth-8311','Spider-Ham''s world',1983,'#f472b6','A cartoon animal universe.','Peter Porker','A spider becomes a pig-shaped web-slinger.'),
('Earth-10005','Fox X-Men films',2000,'#eab308','The world of the X-Men film series.','Wolverine, Professor X, Magneto','Mutants fight for survival while Xavier and Magneto disagree on how.'),
('Earth-96283','Tobey Maguire''s Spider-Man',2002,'#dc2626','The world of Sam Raimi''s trilogy.','Peter Parker, Mary Jane Watson','A young man learns that great power brings great responsibility.'),
('Earth-121698','Fantastic Four films',2005,'#0ea5e9','The 2005 and 2007 films.','Reed Richards, Sue Storm, Johnny Storm, Ben Grimm','A space mission gives four people strange powers.'),
('Earth-90214','Marvel Noir',2009,'#9ca3af','A 1930s crime-story world.','Spider-Man Noir','Heroes work the shadows during the Great Depression.'),
('Earth-120703','Andrew Garfield''s Spider-Man',2012,'#2563eb','The Amazing Spider-Man films.','Peter Parker, Gwen Stacy','Peter digs into his parents'' past and pays a heavy price.'),
('Earth-1048','Insomniac''s Spider-Man',2018,'#b91c1c','The PlayStation game series.','Peter Parker, Miles Morales','An experienced Peter trains a second Spider-Man.'),
('Earth-828','Fantastic Four: First Steps',2025,'#38bdf8','A retro-future 1960s world.','Reed Richards, Sue Storm, Johnny Storm, Ben Grimm','Marvel''s First Family defends their Earth from Galactus.')
on conflict (designation) do nothing;
update universes u set heroes = v.heroes, story = v.story from (values
('Earth-616','Spider-Man, Avengers, X-Men','Most comic stories happen here.'),
('Earth-928','Miguel O''Hara','Megacorporations run the world of 2099.'),
('Earth-295','Magneto''s X-Men','With Xavier gone, Magneto leads the resistance.'),
('Earth-1610','Miles Morales, Ultimates','Familiar heroes start again in a modern age.'),
('Earth-2149','Zombie Avengers','Hunger turns the strongest heroes into the worst threat.'),
('Earth-199999','Iron Man, Captain America, Thor','The Avengers assemble and face Thanos.'),
('Earth-807128','Old Man Logan','A broken hero crosses a villain-ruled America.'),
('Earth-65','Ghost-Spider','Gwen wears the mask and Peter is the one lost.')
) v(d,heroes,story) where u.designation = v.d;
