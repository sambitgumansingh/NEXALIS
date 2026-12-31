insert into teams (slug,name,color,debut,hq,founders,motto,about)
select 'eternals','Eternals','#14b8a6','The Eternals #1 (1976)','Olympia','Ikaris, Thena, Ajak, Sersi, Makkari','Guardians of humanity','An ancient, powerful offshoot of humanity created by the Celestials.'
where not exists (select 1 from teams where slug='eternals');

insert into character_teams (character_id, team_id, status)
select c.id, t.id, 'current'
from characters c join teams t on t.slug='eternals'
where (split_part(c.bio,'Group affiliation:',2) ~* '\meternals\M'
       or c.name in ('Ikaris','Sersi','Thena','Ajak','Makkari','Gilgamesh'))
  and not exists (select 1 from character_teams x where x.character_id=c.id and x.team_id=t.id);

update teams set image_url = (
  select c.image_url from character_teams x
  join characters c on c.id=x.character_id
  where x.team_id=teams.id limit 1
) where slug='eternals';
