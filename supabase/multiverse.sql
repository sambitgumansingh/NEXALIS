create table if not exists universes (
  id uuid primary key default gen_random_uuid(),
  designation text unique not null,
  name text not null,
  year int not null,
  color text not null,
  about text not null
);
alter table universes enable row level security;
drop policy if exists "public read universes" on universes;
create policy "public read universes" on universes for select using (true);

insert into universes (designation,name,year,color,about) values
('Earth-616','Prime Marvel Universe',1961,'#ef4444','The main continuity of Marvel Comics.'),
('Earth-928','Marvel 2099',1992,'#38bdf8','A corporate-ruled future with new heroes, including Spider-Man 2099.'),
('Earth-295','Age of Apocalypse',1995,'#a855f7','Professor X died before founding the X-Men, and Apocalypse rules.'),
('Earth-1610','Ultimate Universe',2000,'#f97316','A modernised retelling, and the first home of Miles Morales.'),
('Earth-2149','Marvel Zombies',2005,'#84cc16','A plague turns the heroes into the undead.'),
('Earth-199999','Marvel Cinematic Universe',2008,'#facc15','The world of the Marvel Studios films.'),
('Earth-807128','Old Man Logan',2008,'#d97706','Villains won, and an ageing Logan lives in the wasteland.'),
('Earth-65','Spider-Gwen',2014,'#ec4899','Gwen Stacy gets the spider bite instead of Peter Parker.')
on conflict (designation) do nothing;
