begin;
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

drop table if exists seed;
alter table teams add column if not exists image_url text;
create temp table seed (slug text, name text, pattern text, color text, debut text, hq text, founders text, motto text, about text);
insert into seed values
('avengers','Avengers','(?<!dark )avengers','#ef4444','The Avengers #1 (1963)','Avengers Mansion','Iron Man, Thor, Hulk, Ant-Man, Wasp','Avengers Assemble!','Earth''s Mightiest Heroes, first united against Loki.'),
('x-men','X-Men','x-men','#facc15','X-Men #1 (1963)','Xavier Institute','Professor X, Cyclops, Jean Grey, Beast, Angel, Iceman','To me, my X-Men!','Mutants who protect a world that fears them.'),
('fantastic-four','Fantastic Four','fantastic four','#38bdf8','Fantastic Four #1 (1961)','Baxter Building','Mister Fantastic, Invisible Woman, Human Torch, Thing','It''s clobberin'' time!','Marvel''s First Family, transformed by cosmic rays.'),
('thunderbolts','Thunderbolts','thunderbolts','#f97316','Incredible Hulk #449 (1997)','Four Freedoms Plaza (early era)','Baron Zemo, Atlas, MACH-1, Meteorite, Songbird, Techno','Justice, like lightning!','Villains posing as heroes, some of whom came to like the job.'),
('guardians','Guardians of the Galaxy','guardians of the galaxy','#a855f7','Marvel Super-Heroes #18 (1969)','Knowhere (modern era)','Vance Astro, Charlie-27, Martinex, Yondu','Protectors of the cosmos','Spacefaring misfits who defend the galaxy.'),
('defenders','Defenders','(?<!secret )defenders','#22c55e','Marvel Feature #1 (1971)','Sanctum Sanctorum','Doctor Strange, Hulk, Namor','The non-team','Loners who team up only when a threat demands it.'),
('brotherhood','Brotherhood of Mutants','brotherhood','#e11d48','X-Men #4 (1964)','Asteroid M','Magneto, Toad, Mastermind, Quicksilver, Scarlet Witch','Mutant supremacy','Magneto''s answer to Xavier''s dream.'),
('sinister-six','Sinister Six','sinister (six|twelve)','#84cc16','Amazing Spider-Man Annual #1 (1964)','No fixed base','Doctor Octopus, Electro, Kraven, Mysterio, Sandman, Vulture','Six against one spider','Spider-Man''s enemies pooling their talents.'),
('eternals','Eternals','','#14b8a6','The Eternals #1 (1976)','Olympia','Ikaris, Thena, Ajak, Sersi, Makkari','Guardians of humanity','An ancient offshoot of humanity created by the Celestials.');

update teams t set slug=s.slug, color=s.color, debut=s.debut, hq=s.hq, founders=s.founders, motto=s.motto, about=s.about
from seed s where lower(t.name)=lower(s.name);

insert into teams (slug,name,color,debut,hq,founders,motto,about)
select slug,name,color,debut,hq,founders,motto,about from seed s
where not exists (select 1 from teams t where lower(t.name)=lower(s.name));

-- one-time fill of memberships from the bios

-- add roster characters your seed script skipped
insert into characters (name,alias,category,species,intelligence,strength,speed,durability,energy_projection,combat_skills,bio,image_url)
select * from (values
('Angel','Warren Kenneth Worthington III','Hero','Human / Enhanced',5,1,4,5,2,3,'First appearance: X-Men #54-56 (1969). Place of birth: Centerport, Long Island, New York. Group affiliation: X-Men, Mutantes Sans Fronti?res, Hellfire Club; formerly Secret Defenders, X-Factor/X-Terminators, Horsemen of Apocalypse, Defenders, Death''s champions, Champions of Los Angeles.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/24-angel.jpg'),
('Ant-Man','Hank Pym','Hero','Human',7,2,2,2,3,3,'First appearance: Tales to Astonish #27 (January, 1962) (as Hank Pym)  Tales to Astonish #35 (September, 1962) (as Ant-Man). Place of birth: Elmsford, New York. Group affiliation: Avengers Academy, Secret Avengers; formerly Mighty Avengers, Avengers (founding member), Defenders, Future Iron Man''s Team.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/30-ant-man.jpg'),
('Ant-Man II','Scott Lang','Hero','Human',6,2,2,3,4,3,'First appearance: Avengers Vol 1 #181 (March, 1979). Place of birth: Coral Gables, Florida. Group affiliation: Ant-Man Security Solutions; formerly Future Foundation (leader), Fantastic Four (leader), Defenders, Avengers, Heroes For Hire, Stark Industries.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/31-ant-man-ii.jpg'),
('Atlas','Erik Josten','Hero','Mutant',5,6,2,7,7,4,'First appearance: Incredible Hulk #449. Place of birth: Milwaukee, Wisconsin. Group affiliation: Thunderbolts, formerly Revengers, Defenders (New Jersey Initiative team), Masters of Evil, Maggia, Grim Reaper''s Lethal Legion, Mandarin''s Minions, Emissaries of Evil; former partner of Citizen V (Dallas Riordan) and Swordsman, Count Nefaria''s Lethal Legi.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/48-atlas.jpg'),
('Banshee','Sean Cassidy','Hero','Human',4,1,5,3,5,5,'First appearance: X-Men #28 (January, 1967). Place of birth: Cassidy Keep, Ireland. Group affiliation: Currently X-Corps, formerly Generation X, Factor Three, X-Men.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/61-banshee.jpg'),
('Beast','Henry Philip McCoy','Hero','Mutant',7,4,3,5,4,6,'First appearance: X-MEN Vol. 1 #1, (in furry ape form) AMAZING ADVENTURES #11, (in current feline form) NEW X-MEN Vol. 1 #114. Place of birth: Dunfee, Illinois. Group affiliation: Secret Avengers, S.W.O.R.D.; formerly X-Men (founding member); X-Club (founding member); Initiative; 198; X-Treme X-Men; Acolytes (while mind-controlled); Queen''s Vengeance; X-Factor/X-Terminators (founding member); Rejects; Defenders, Avengers.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/75-beast.jpg'),
('Bishop','Lucas Bishop','Hero','Mutant',5,1,2,6,7,5,'First appearance: Uncanny X-Men #282 (November, 1991). Place of birth: A mutant relocation camp in an undisclosed location on an alternate 21st Century Earth. Group affiliation: "Clean City"; formerly Stryfe; X-Men; X.S.E. (Storm''s team); X-Treme X-Men; X.S.E. (Hecate''e''s team); The Twelve.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/92-bishop.jpg'),
('Black Panther','T''Challa','Hero','Human',7,2,3,5,3,7,'First appearance: Fantastic Four Vol. 1 #52 (1966). Place of birth: Wakanda, Africa. Group affiliation: Formerly Fantastic Four, Secret Avengers, Avengers, Pendragons, Queen''s Vengeance, former Fantastic Force financier.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/106-black-panther.jpg'),
('Black Widow','Natasha Romanoff','Hero','Human',6,1,3,3,3,7,'First appearance: Tales of Suspense #52. Place of birth: -. Group affiliation: Secret Avengers; formerly Thunderbolts (as Yelena Belova), Nick Fury, Mighty Avengers, S.H.I.E.L.D., Avengers, Champions of Los Angeles, Lady Liberators, KGB, "Marvel Knights", partner of Daredevil, Hawkeye, Boris Turgenov, Logan.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/107-black-widow.jpg'),
('Blob','Frederick J. Dukes','Villain','Human / Enhanced',1,6,2,7,2,6,'First appearance: X-Men #3 (1964). Place of birth: Lubbock, Texas. Group affiliation: X-Cell, formerly X-Corps, Magneto''s army, Brotherhood Of Evil Mutants, Freedom Force, Factor Three, former partner of Unus.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/119-blob.jpg'),
('Bullseye','Lester','Villain','Human',4,1,2,5,2,5,'First appearance: Daredevil #131 (March, 1976). Place of birth: -. Group affiliation: Formerly Dark Avengers, Thunderbolts, employee of Kingpin, Purple Man, Eric Slaughter, Mysterio; formerly US Army.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/141-bullseye.jpg'),
('Cable','Nathan Summers','Hero','Mutant',7,4,2,4,7,6,'First appearance: New Mutants #86 (as Cable). Place of birth: Unrevealed location in the 20th Century United States. Group affiliation: X-Force, (former) X-Men, Clan Askani, Clan Chosen, Six Pack (formerly Wild Pack II).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/145-cable.jpg'),
('Captain America','Steve Rogers','Hero','Human',5,2,3,4,5,7,'First appearance: Captain America Comics #1 (March 1941). Place of birth: Manhattan, New York City, New York. Group affiliation: Secret Avengers (Black OPS Unit Formerly,The Avengers, Secret Avengers (Civil War), New Avengers, formerly The Invaders, Secret Defenders The Redeemers; formerly partner of Bucky, Golden Girl, Rick Jones, Falcon, Demolition-Man and Nomad (Jack Monroe).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/149-captain-america.jpg'),
('Captain Marvel','Carol Danvers','Hero','Human-Kree',6,7,5,7,7,7,'First appearance: Ms. Marvel #1. Place of birth: Boston, Massachusetts. Group affiliation: currently Avengers, former companion to the X-Men (as Carol Danvers), former member of the Starjammers (as Binary), Former Avenger (as Ms. Marvel).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/157-captain-marvel.jpg'),
('Colossus','Piotr Nikolaievitch Rasputin','Hero','Mutant',5,6,3,7,4,6,'First appearance: Giant-Size X-Men #1 (May, 1975). Place of birth: Ust-Ordynski Collective, near Lake Baikal, Siberia, Russia. Group affiliation: X-Men; formerly Excalibur, Acolytes, Defender.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/185-colossus.jpg'),
('Crystal','Crystallia Amaquelin','Hero','Inhuman',5,2,1,1,5,4,'First appearance: Fantastic Four #45 (1965). Place of birth: Attilan. Group affiliation: Inhumans (Royal Family); formerly Fantastic Four, Avengers, Queen''s Vengeance.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/191-crystal.jpg'),
('Cyclops','Scott Summers','Hero','Mutant',6,1,2,3,6,6,'First appearance: X-Men #1 (September, 1963). Place of birth: Anchorage, Alaska. Group affiliation: X-Men (leader, founding member); formerly X-Force (founder); Corsairs (squad leader); The Twelve; X-Factor/X-Terminators (founding member); 198.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/196-cyclops.jpg'),
('Daredevil','Matt Murdock','Hero','Human',6,1,2,3,5,7,'First appearance: Daredevil #1 (April, 1964). Place of birth: New York City, New York. Group affiliation: none; Formerly: partner of Black Widow (Natasha Romanoff), Defenders, S.H.I.E.L.D., Marvel Knights, Secret Avengers (Civil War), Hand leader..','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/201-daredevil.jpg'),
('Dazzler','Alison Blaire','Hero','Mutant',5,1,3,5,7,4,'First appearance: X-Men #130 (1980). Place of birth: Gardendale, Long Island, New York. Group affiliation: Formerly Excalibur, X-Babies (guardian), Mojoverse Rebellion, X-Men, Cat''s Laughing, Gladiators.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/211-dazzler.jpg'),
('Doctor Octopus','Otto Octavius','Villain','Human',7,4,3,3,4,5,'First appearance: Amazing Spider-Man #3 (July 1963). Place of birth: Schenectady, New York. Group affiliation: Thunderbolts Army; Former leader of the Sinister Six and the Masters of Evil V; Former partner of Green Goblin.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/225-doctor-octopus.jpg'),
('Doctor Strange','Stephen Strange','Hero','Human',7,1,1,6,7,5,'First appearance: Strange Tales #110 (July, 1963). Place of birth: Philadelphia, Pennsylvania. Group affiliation: Defenders, underground Avengers; formerly the Order, Midnight Sons; former disciple of the Ancient One.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/226-doctor-strange.jpg'),
('Drax the Destroyer','Arthur Sampson Douglas','Hero','Human / Altered',4,6,2,6,4,5,'First appearance: Iron Man #55 (February, 1973). Place of birth: Burbank, California. Group affiliation: Guardians of the Galaxy; formerly Infinity Watch, Secret Defenders, United Front, Selects of the Phalanx.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/234-drax-the-destroyer.jpg'),
('Electro','Maxwell Dillon','Villain','Human',5,1,4,4,5,5,'First appearance: Amazing Spider-Man #9 (1964). Place of birth: -. Group affiliation: Sinister Six formerly Emissaries of Evil, Frightful Four and Sinister Twelve.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/237-electro.jpg'),
('Emma Frost','Emma Frost','Hero','Human / Enhanced',6,5,3,7,7,3,'First appearance: UNCANNY X-MEN #132. Place of birth: Boston, Massachusetts. Group affiliation: Active member of the X-Men, Instructor for Generation X, The Inner Circle of the Hellfire Club.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/241-emma-frost.jpg'),
('Falcon','Sam Wilson','Hero','Human',3,1,4,2,2,5,'First appearance: Captain America #117 (September, 1969). Place of birth: New York, New York. Group affiliation: Mighty Avengers, Avengers, S.H.I.E.L.D.; partner of Redwing; formerly Heroes For Hire, partner of Captain America, Secret Avengers, S.H.I.E.L.D. Super-Agents (leader), Defenders, ally of Secret Warriors , Defenders for a Day.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/251-falcon.jpg'),
('Forge','Forge','Hero','Human / Enhanced',5,1,1,2,2,4,'First appearance: Uncanny X-Men #184. Place of birth: Unrevealed, presumably in the American West. Group affiliation: X-Factor.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/268-forge.jpg'),
('Gambit','Remy Etienne LeBeau','Hero','Mutant',5,1,2,2,4,6,'First appearance: (as Gambit) Uncanny X-Men #266 (1990), (as Death) X-Men #184 (2006). Place of birth: New Orleans, Louisiana. Group affiliation: X-Men (Team Wolverine); formerly Marauders, Horsemen of Apocalypse, Chevaliers, X-Treme X-Men, Thieves & Unified Guild''s of New Orleans, Crimson Pirates.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/274-gambit.jpg'),
('Gamora','Gamora Zen Whoberi Ben Titan','Hero','Zen-Whoberian',6,6,3,6,4,7,'First appearance: Strange Tales #180 (June, 1975). Place of birth: Planet Zen Whoberi, Silican System, Milky Way. Group affiliation: Guardians of the Galaxy ; formerly Phalanx''s Selects, Graces (Leader), Infinity Watch ; United Front ; former minion of Thanos; ally of Adam Warlock and Pip the Troll.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/275-gamora.jpg'),
('Groot','Groot','Hero','Flora Colossus',6,6,3,5,7,5,'First appearance: Tales to Astonish #13 (November, 1960). Place of birth: -. Group affiliation: Guardians of the Galaxy, Unnamed Kree covert ops team, formerly Galactic Council, Howling Commandos.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/303-groot.jpg'),
('Havok','Alexander Summers','Hero','Mutant',5,1,2,5,5,4,'First appearance: X-MEN #58. Place of birth: Honolulu, Hawaii. Group affiliation: Uncanny Avengers; formerly X-Men, Starjammers, X-Factor Investigations, Six , Brotherhood, X-Factor, Dark Descendants, Genoshan Magistrates, Defenders for a Day.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/311-havok.jpg'),
('Hawkeye','Clint Barton','Hero','Human',4,1,2,1,3,6,'First appearance: Tales of Suspense #57 (September, 1964). Place of birth: Waverly, Iowa. Group affiliation: Avengers, Thunderbolts, Avengers West Coast, Great Lakes Avengers, Shadows, Chain Gang, former partner of the Black Widow.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/313-hawkeye.jpg'),
('Hercules','Heracles','Cosmic God','Demi-God',5,7,4,6,7,7,'First appearance: -. Place of birth: Thebes, Greece. Group affiliation: Formerly God Squad, Council of Godheads, Olympia Corp., Mighty Avengers, Renegades, Secret Avengers, Avengers, Champions of Los Angeles, Defenders, Heroes for Hire, Damage Control, Olympian Gods, Argonauts, Defenders for a Day.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/325-hercules.jpg'),
('Hulk','Bruce Banner','Hero','Human / Radiation',7,7,5,7,7,6,'First appearance: Incredible Hulk #1 (May, 1962). Place of birth: Dayton, Ohio. Group affiliation: Defenders, former leader of the new Hulkbusters, member of the Avengers, Pantheon, Titans Three, the Order, Hulkbusters of Counter-Earth-Franklin, alternate Fantastic Four.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/332-hulk.jpg'),
('Human Torch','Johnny Storm','Hero','Human / Radiation',5,1,5,5,7,3,'First appearance: Fantastic Four #1 (1961). Place of birth: Glenville, Long Island, New York. Group affiliation: Fantastic Four.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/333-human-torch.jpg'),
('Iceman','Bobby Drake','Hero','Mutant',5,3,4,7,7,5,'First appearance: X-Men #1. Place of birth: Fort Washington, Long Island, New York. Group affiliation: X-Men (Jean Grey School member, founding member); formerly Murder Circus (brainwashed), Excelsiors (squad leader), The Twelve, X-Factor/X-Terminators (founding member), Chosen (Dualers), Secret Defenders, Defenders, Champions (founder and founding member).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/339-iceman.jpg'),
('Invisible Woman','Susan Storm Richards','Hero','Human / Radiation',7,1,2,6,7,4,'First appearance: FANTASTIC FOUR #1. Place of birth: Glenville, Long Island, New York. Group affiliation: Fantastic Four, formerly; Secret Avengers, Avengers, Brides of Set, Pawns of Death.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/344-invisible-woman.jpg'),
('Iron Fist','Danny Rand','Hero','Human',6,4,3,4,7,7,'First appearance: Marvel Premiere #15 (May 1974). Place of birth: -. Group affiliation: New Avengers, Heroes for Hire, Inc., Secret Defenders, Defenders, Misty Knight, Luke Cage.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/345-iron-fist.jpg'),
('Iron Man','Tony Stark','Hero','Human',7,6,5,6,7,5,'First appearance: Tales of Suspence #39 (March, 1963). Place of birth: Long Island, New York. Group affiliation: Avengers, Illuminati, Stark Resilient; formerly S.H.I.E.L.D., leader of Stark Enterprises, the Pro-Registration Superhero Unit, New Avengers, Mighty Avengers, Hellfire Club, Force Works, Avengers West Coast, United States Department of Defense..','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/346-iron-man.jpg'),
('Jessica Jones','Jessica Campbell Jones Cage','Hero','Human',4,4,4,5,2,4,'First appearance: Amazing Spider-Man #4 (September, 1963). Place of birth: Forrest Hills, New York City. Group affiliation: Formerly New Avengers, Daily Bugle, Alias Investigations.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/361-jessica-jones.jpg'),
('Jubilee','Jubilation Lee','Hero','Mutant',4,1,2,2,5,7,'First appearance: Uncanny X-Men #244 (May, 1989). Place of birth: Beverly Hills, California. Group affiliation: Currently Generation X, formerly X-Men.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/372-jubilee.jpg'),
('Juggernaut','Cain Marko','Hero','Human',4,7,3,7,6,5,'First appearance: X-Men #12 (July, 1965). Place of birth: Berkeley, California. Group affiliation: Formerly Worthy, Thunderbolts, X-Men, Excalibur, Black Tom Cassidy (partner), Exemplars, Brotherhood of Evil Mutants, New World Order, Exiles, U.S. Army.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/374-juggernaut.jpg'),
('Kraven the Hunter','Sergei Kravinoff','Villain','Human',5,3,3,3,2,6,'First appearance: The Amazing Spider-Man #15 (1964). Place of birth: Volgograd (formerly Stalingrad), Russia. Group affiliation: (formerly) The Sinister Six.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/395-kraven-the-hunter.jpg'),
('Longshot','Longshot','Hero','Human',4,1,2,1,5,5,'First appearance: Longshot #1 (September, 1985). Place of birth: -. Group affiliation: X-Factor Investigations; rebel forces on his homeworld; formerly Exiles; X-Men.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/415-longshot.jpg'),
('Luke Cage','Luke Cage','Hero','Human',4,5,3,7,4,5,'First appearance: Hero for Hire #1 (1972). Place of birth: Harlem, New York City. Group affiliation: Underground Avengers (formerly Daredevil''s Unnamed Super-Hero Team), Secret Defenders, Heroes for Hire, Nightwing Restorations, Fantastic Four, Defenders, Bloods.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/416-luke-cage.jpg'),
('Magneto','Erik Magnus Lensherr','Villain','Mutant',7,6,2,6,7,6,'First appearance: X-MEN Vol. 1 #1. Place of birth: Unrevealed, probably somewhere in Northern Europe. Group affiliation: Currently None, formerly Brotherhood of Evil Mutants I and II, X-Men, teacher of the New Mutants, Lords Cardinal of the Hellfire Club, leader of the Acolytes.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/423-magneto.jpg'),
('Mantis','Mantis','Hero','Human-Kree',5,1,3,6,7,6,'First appearance: Avengers #112. Place of birth: Vietnam. Group affiliation: -.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/431-mantis.jpg'),
('Marvel Girl','Rachel Anne Summers','Hero','Human / Enhanced',5,6,4,3,7,6,'First appearance: UNCANNY X-MEN #141. Place of birth: -. Group affiliation: Starjammers, formerly X-Men, former servant of Elias Bogan, formerly Clan Askani (leader), Excalibur, former servant of Ahab.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/433-marvel-girl.jpg'),
('Medusa','Medusalith Amaquelin Boltagon','Hero','Inhuman',6,3,3,5,3,4,'First appearance: Fantastic Four Vol. 1 #36 (1965). Place of birth: Island of Attilan, Atlantic Ocean. Group affiliation: Inhumans, Fantastic Four.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/441-medusa.jpg'),
('Mister Fantastic','Reed Richards','Hero','Human / Radiation',7,1,2,5,3,5,'First appearance: FANTASTIC FOUR #1. Place of birth: Central City, California. Group affiliation: Fantastic Four.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/456-mister-fantastic.jpg'),
('Moonstone','Karla Sofen','Villain','Human / Enhanced',4,5,4,4,6,6,'First appearance: Captain America Vol. 1 #192 (December, 1975). Place of birth: Van Nuys, California. Group affiliation: Dark Avengers, Formerly; Thunderbolts, Femizons, Masters of Evil, Doctor Faustus, the Corporation, former partner of Blackout (Marcus Daniels).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/471-moonstone.jpg'),
('Ms Marvel II','Sharon Ventura','Hero','Human / Enhanced',3,5,2,6,1,4,'First appearance: -. Place of birth: Pullman, Washington. Group affiliation: Former member of the Fantastic Four, Frightful Four, Unlimited Class Wrestling Federation, Thunderiders.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/477-ms-marvel-ii.jpg'),
('Mysterio','Quentin Beck','Villain','Human',6,1,2,3,6,5,'First appearance: Amazing Spider-Man #13 (1964). Place of birth: New York, New York. Group affiliation: None; Former Sinister Six.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/479-mysterio.jpg'),
('Mystique','Raven Darkholme','Villain','Mutant',6,1,2,5,5,6,'First appearance: (as Raven Darkholme) MS. MARVEL #16, (as Mystique) MS. MARVEL #18. Place of birth: -. Group affiliation: Founder and leader of the third Brotherhood of Evil Mutants, now known as Freedom Force; X-Factor, X-Men.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/480-mystique.jpg'),
('Namor','Namor McKenzie','Hero','Atlantean',5,7,5,5,6,6,'First appearance: Motion Picture Funnies Weekly #1 (April, 1939). Place of birth: Atlantis. Group affiliation: Cabal (founder), Invaders, Atlantis; formerly Illuminati, X-Men, Extinction Team, Phoenix Five, Defenders, Osborn''s X-Men, Osborn''s Cabal, Avengers, All-Winners Squad, Titans Three, Fantastic Four, Oracle Inc., Order, Deep Six (founder and leader); ally o.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/481-namor.jpg'),
('Nebula','Nebula','Villain','Luphomoid',5,4,1,4,3,5,'First appearance: Avengers #257 (July, 1985). Place of birth: -. Group affiliation: Graces, United Front, former leader of a mercenary band.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/487-nebula.jpg'),
('Nightcrawler','Kurt Wagner','Hero','Human / Enhanced',4,1,4,1,6,6,'First appearance: GIANT-SIZE X-MEN #1. Place of birth: Somewhere in the Bavarian Alps. Group affiliation: X-Men, formerly Excalibur.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/490-nightcrawler.jpg'),
('Nova','Frankie Raye','Cosmic God','Human / Cosmic',5,5,7,7,7,3,'First appearance: Fantastic Four #164 (November, 1975). Place of birth: -. Group affiliation: Defenders (Valkyrior), formerly Heralds of Galactus, Fantastic Four.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/497-nova.jpg'),
('Polaris','Lorna Dane','Hero','Mutant',5,6,3,4,7,4,'First appearance: X-Men #49 (October, 1968). Place of birth: Presumably northern California - not confirmed. Group affiliation: X-Factor (Serval Industries); formerly X-Factor Investigations, Starjammers, X-Men, Horsemen of Apocalypse, Genoshan Cabinet, X-Factor (Government), The Twelve, Acolytes, Muir Island X-Men, Defenders for a Day, Marauders (possessed by Malice).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/523-polaris.jpg'),
('Professor X','Charles Francis Xavier','Hero','Mutant',7,1,1,1,7,3,'First appearance: X-Men #1 (September, 1963). Place of birth: New York, New York. Group affiliation: Formerly X-Men (founder; formerly teacher & leader), Illuminati, Genoshan Excalibur, Brotherhood of Evil Mutants (leader), Cadre K, Generation X (founder), Starjammers, The Twelve, New Mutants (founder, teacher & leader), United States Army, X-Corporation.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/527-professor-x.jpg'),
('Psylocke','Elizabeth Braddock','Hero','Mutant',5,3,2,3,7,7,'First appearance: Captain Britain #8 (December, 1976) / New Mutants Annual #2 (October, 1986) (US). Place of birth: Braddock Manor, England. Group affiliation: X-Men, formerly agent of S.T.R.I.K.E., ally of R.C.X., partner of Captain U.K..','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/529-psylocke.jpg'),
('Pyro','St. John Allerdyce','Villain','Human / Enhanced',3,1,1,1,4,2,'First appearance: -. Place of birth: Sydney, Australia. Group affiliation: Formerly Freedom Force, Brotherhood of Evil Mutants.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/532-pyro.jpg'),
('Quicksilver','Pietro Django Maximoff','Hero','Mutant',5,2,7,5,6,4,'First appearance: X-MEN Vol. 1 #4. Place of birth: Wundagore Mountain, Transia (in Eastern Europe). Group affiliation: Avengers, unofficial member of the Royal Family of the Inhumans, (former) Brotherhood of Evil Mutants I, X-Factor II.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/536-quicksilver.jpg'),
('Rhino','Aleksei Mikhailovich Sytsevich','Villain','Human / Radiation',2,6,4,7,3,6,'First appearance: Amazing Spider-Man #41. Place of birth: -. Group affiliation: Sinister Syndicate.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/556-rhino.jpg'),
('Rocket Raccoon','Rocket Raccoon','Hero','Animal',4,1,2,2,2,5,'First appearance: Marvel Preview #7 (June, 1976). Place of birth: -. Group affiliation: Guardians of the Galaxy; Formerly Star-Lord''s unnamed commando team.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/566-rocket-raccoon.jpg'),
('Rogue','Anna Marie','Hero','Human / Enhanced',6,1,1,2,6,6,'First appearance: Avengers Annual #10 (1981). Place of birth: Caldecott County, Mississippi. Group affiliation: X-Men, formerly X-Treme Sanctions Executive, X-Treme X-Men, Brotherhood of Evil Mutants.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/567-rogue.jpg'),
('Sabretooth','Victor Creed','Villain','Mutant',4,4,3,7,4,7,'First appearance: Iron Fist #14 (August, 1977). Place of birth: -. Group affiliation: Weapon X, Marauders, Brotherhood of Evil Mutants.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/570-sabretooth.jpg'),
('Sandman','William Baker','Hero','Human',4,6,4,7,7,5,'First appearance: Amazing Spider-Man #4 (September, 1963). Place of birth: Queens, New York. Group affiliation: (Formerly) Sinister Twelve, the Sinister Six, the Frightful Four, the Outlaws and the Wild Pack, reserve member of the Avengers.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/572-sandman.jpg'),
('Scarlet Witch','Wanda Maximoff','Villain','Mutant',7,1,3,5,7,6,'First appearance: Uncanny X-Men #4 (March, 1964). Place of birth: Wundagore Mountain, Transia. Group affiliation: None, Formerly Avengers, Avengers West Coast, Force Works, Queen''s Vengeance, Secret Defenders, Lady Liberators, Brotherhood of Evil Mutants.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/579-scarlet-witch.jpg'),
('Scorpion','MacDonald Gargan','Villain','Human',4,4,5,6,4,6,'First appearance: Amazing Spider-Man #19 (1964). Place of birth: -. Group affiliation: Avengers (Osborn''s team); formerly Thunderbolts, Masters of Evil, "Spider-Man Revenge League"; Sinister Twelve; formerly partners with Mister Hyde and Delilah.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/581-scorpion.jpg'),
('Shadowcat','Kitty Pryde','Hero','Mutant',7,1,2,2,5,5,'First appearance: X-Men #129 (January, 1980). Place of birth: Deerfield, Illinois. Group affiliation: X-Men (New Charles Xavier School member), X-Men (Past) (tutor); formerly X-Men, Murder Circus (brainwashed), Lights (liaison), Paladins Squad, S.H.I.E.L.D., Gladiators, Excalibur (founding member), New Mutants, Knights of Wundagore.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/586-shadowcat.jpg'),
('She-Hulk','Jennifer Walters','Hero','Human',6,7,3,7,3,5,'First appearance: She-Hulk (Vol. 1) #1. Place of birth: Los Angeles, California. Group affiliation: Goodman, Lieber, Kurtzberg, & Holliway; formerly Avengers, Fantastic Four, Heroes for Hire.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/589-she-hulk.jpg'),
('Silver Surfer','Norrin Radd','Hero','Alien',4,7,7,7,7,3,'First appearance: Fantastic Four, Vol. 1 #48. Place of birth: Zenn-La. Group affiliation: Former member of Defenders, former member of the Star Masters.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/598-silver-surfer.jpg'),
('Songbird','Melissa Joan Gold','Hero','Human / Enhanced',6,3,2,3,4,4,'First appearance: -. Place of birth: Shoshoni, Wyoming. Group affiliation: Formerly Thunderbolts, Masters of Evil, Unlimited Class Wrestling Federation, Grapplers.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/610-songbird.jpg'),
('Spider-Man','Peter Parker','Hero','Human',7,4,5,6,6,6,'First appearance: Amazing Fantasy #15. Place of birth: New York, New York. Group affiliation: Member of the Avengers, formerly member of Outlaws, alternate Fantastic Four.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/620-spider-man.jpg'),
('Star-Lord','Peter Jason Quill','Hero','Human-Spartoi',5,2,3,4,2,5,'First appearance: Marvel Preview #4 (January, 1976). Place of birth: -. Group affiliation: Guardians of the Galaxy (leader); formerly unnamed commando team, United Front, Imperial Guard, partner of Ship, NASA.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/630-star-lord.jpg'),
('Storm','Ororo Munroe','Hero','Mutant',6,1,4,3,7,6,'First appearance: Giant-Size X-Men #1 (May, 1975). Place of birth: New York, New York. Group affiliation: X-Men (Jean Grey School member, leader); formerly X-Force (Strike Team); Murder Circus (brainwashed), Extinction Team, Avengers[3], Fantastic Four, X.S.E., X-Treme X-Men, Tokyo Arena, The Twelve, Seven Brides of Set, Hellfire Club (Inner Circle), Morlocks.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/638-storm.jpg'),
('Thing','Ben Grimm','Hero','Human / Radiation',6,6,2,7,3,6,'First appearance: Fantastic Four #1 (November, 1961). Place of birth: New York City, New York. Group affiliation: Fantastic Four formerly Avengers West Coast, Unlimited Class Wrestling Federation, Thunderiders.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/658-thing.jpg'),
('Thor','Thor Odinson','Cosmic God','Asgardian',5,7,6,7,7,7,'First appearance: Journey into Mystery #83 (August, 1962). Place of birth: Asgard. Group affiliation: Avengers.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/659-thor.jpg'),
('Thunderbird','John Proudstar','Hero','Human / Enhanced',4,3,2,3,1,5,'First appearance: Giant-Size X-Men #1 (1975). Place of birth: Camp Verde, Arizona. Group affiliation: X-Men, formerly US Marine Corp.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/661-thunderbird.jpg'),
('Toad','Mortimer Toynbee','Hero','Mutant',4,3,5,4,5,2,'First appearance: X-Men #4 (March, 1964). Place of birth: York, England. Group affiliation: 198; (formerly) Brotherhood of Evil Mutants, Misfits; (formerly) associate of Gideon, Emma Frost.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/670-toad.jpg'),
('Venom','Eddie Brock','Villain','Symbiote',6,4,5,6,7,6,'First appearance: (as alien costume) Secret Wars #8, (behind the scenes) Web of Spider-Man #18, (actual appearance) Amazing Spider-Man #300. Place of birth: New York, New York. Group affiliation: Sinister Six (formerly).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/687-venom.jpg'),
('Venom III','MacDonald Gargan','Villain','Symbiote',5,6,3,7,6,4,'First appearance: (As Gargan) Amazing Spider-Man #19 (1964); (as Scorpion) Amazing Spider-Man #20 (1965); (as Venom) Marvel Knights: Spider-Man #10 (2005). Place of birth: -. Group affiliation: Thunderbolts; formerly (as Scorpion) Masters of Evil, "Spider-Man Revenge League"; (as Venom) Sinister Twelve.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/689-venom-iii.jpg'),
('Vision','Vision','Hero','Android',7,6,4,7,7,5,'First appearance: Avengers Vol.1 #57, Young Avengers # 4. Place of birth: -. Group affiliation: Young Avengers, formerly; Avengers, West Coast Avengers, Defenders, Queen''s Vengeance.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/697-vision.jpg'),
('Vulture','Adrian Toomes','Villain','Human',6,2,3,2,2,3,'First appearance: Amazing Spider-Man #2. Place of birth: Staten Island, New York City. Group affiliation: Formerly Sinister Twelve, Sinister Six.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/701-vulture.jpg'),
('War Machine','James Rupert Rhodes','Hero','Human',5,6,5,7,7,6,'First appearance: Iron Man #118 (1979). Place of birth: Philadelphia, Pennsylvania. Group affiliation: Initiative; formerly: Sentinel Squad O*N*E, Office of National Emergency (O*N*E), Crew, Secret Defenders, Worldwatch, Stark Enterprises, Force Works, West Coast Avengers, U.S. Marine Corps.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/703-war-machine.jpg'),
('Wasp','Janet Van Dyne','Hero','Human',5,2,5,4,3,3,'First appearance: TALES TO ASTONISH #44. Place of birth: Cresskill, New Jersey. Group affiliation: Avengers.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/708-wasp.jpg'),
('Winter Soldier','Bucky Barnes','Hero','Human',4,3,3,5,5,6,'First appearance: Captain America Vol 5 #1 (January, 2005) (as Winter Soldier). Place of birth: -. Group affiliation: Black Widow (partner), Nick Fury (employer); formerly Avengers, New Avengers, Invaders, Kid Commandos, Liberty Legion, Young Allies, Crazy S.U.E.S., Captain America (partner), Falcon (partner).','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/714-winter-soldier.jpg'),
('Wolverine','Logan','Hero','Mutant',5,3,4,7,7,7,'First appearance: Incredible Hulk Vol. 2 #180. Place of birth: Alberta, Canada. Group affiliation: X-Men, formerly Horsemen of Apocalypse, Fantastic Four, Secret Defenders, Clan Yashida, Department H, Alpha Flight, Department K, Team X, Team_Weapon_X, Devil''s Brigade, Canadian Army.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/717-wolverine.jpg'),
('Wonder Man','Simon Williams','Hero','Human / Enhanced',6,7,4,7,5,5,'First appearance: AVENGERS #9. Place of birth: Paterson, New Jersey. Group affiliation: Former ally of the original Masters of Evil, former member of the East Coast Avengers, current member of the West Coast Avengers.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/719-wonder-man.jpg'),
('Yellowjacket','Hank Pym','Hero','Human',7,1,1,2,1,1,'First appearance: (as Pym) TALES TO ASTONISH #27, (as Ant-Man) TALES TO ASTONISH #35, (as Giant-Man) TALES TO ASTONISH #49, (as Goliath) AVENGERS #28, (as Yellowjacket) AVENGERS #59. Place of birth: Elmsford, New York. Group affiliation: The Avengers, The West Coast Avengers, Secret Defenders.','https://raw.githubusercontent.com/akabab/superhero-api/0.3.0/api/images/lg/726-yellowjacket.jpg')
) v(name,alias,category,species,intelligence,strength,speed,durability,energy_projection,combat_skills,bio,image_url)
where not exists (select 1 from characters c where c.name=v.name);

-- switch every picture to a host that loads
update characters set image_url = replace(image_url,'cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0','raw.githubusercontent.com/akabab/superhero-api/0.3.0');

delete from character_teams where team_id in (select id from teams where slug in (select slug from seed));

insert into character_teams (character_id, team_id, status)
select c.id, t.id, v.status
from (values
('avengers','Captain America','current'),
('avengers','Iron Man','current'),
('avengers','Thor','current'),
('avengers','Hulk','current'),
('avengers','Ant-Man','current'),
('avengers','Hawkeye','current'),
('avengers','Black Widow','current'),
('avengers','Scarlet Witch','current'),
('avengers','Quicksilver','current'),
('avengers','Vision','current'),
('avengers','Black Panther','current'),
('avengers','Captain Marvel','current'),
('avengers','Ms Marvel II','current'),
('avengers','War Machine','current'),
('avengers','Falcon','current'),
('avengers','Wonder Man','current'),
('avengers','Hercules','current'),
('avengers','She-Hulk','current'),
('avengers','Spider-Man','current'),
('avengers','Wolverine','current'),
('avengers','Luke Cage','current'),
('avengers','Wasp','former'),
('avengers','Yellowjacket','former'),
('avengers','Beast','former'),
('avengers','Winter Soldier','former'),
('x-men','Professor X','current'),
('x-men','Cyclops','current'),
('x-men','Marvel Girl','current'),
('x-men','Beast','current'),
('x-men','Angel','current'),
('x-men','Iceman','current'),
('x-men','Wolverine','current'),
('x-men','Storm','current'),
('x-men','Colossus','current'),
('x-men','Nightcrawler','current'),
('x-men','Rogue','current'),
('x-men','Gambit','current'),
('x-men','Shadowcat','current'),
('x-men','Jubilee','current'),
('x-men','Psylocke','current'),
('x-men','Emma Frost','current'),
('x-men','Cable','current'),
('x-men','Bishop','current'),
('x-men','Havok','current'),
('x-men','Banshee','former'),
('x-men','Thunderbird','former'),
('x-men','Polaris','former'),
('x-men','Dazzler','former'),
('x-men','Longshot','former'),
('x-men','Forge','former'),
('fantastic-four','Mister Fantastic','current'),
('fantastic-four','Invisible Woman','current'),
('fantastic-four','Human Torch','current'),
('fantastic-four','Thing','current'),
('fantastic-four','She-Hulk','former'),
('fantastic-four','Luke Cage','former'),
('fantastic-four','Medusa','former'),
('fantastic-four','Crystal','former'),
('fantastic-four','Ant-Man II','former'),
('thunderbolts','Songbird','current'),
('thunderbolts','Bullseye','current'),
('thunderbolts','Venom III','current'),
('thunderbolts','Venom','current'),
('thunderbolts','Moonstone','current'),
('thunderbolts','Atlas','former'),
('thunderbolts','Luke Cage','former'),
('thunderbolts','Juggernaut','former'),
('thunderbolts','Winter Soldier','former'),
('guardians','Star-Lord','current'),
('guardians','Gamora','current'),
('guardians','Drax the Destroyer','current'),
('guardians','Rocket Raccoon','current'),
('guardians','Groot','current'),
('guardians','Mantis','current'),
('guardians','Nebula','current'),
('guardians','Nova','former'),
('defenders','Doctor Strange','current'),
('defenders','Hulk','current'),
('defenders','Namor','current'),
('defenders','Silver Surfer','current'),
('defenders','Luke Cage','former'),
('defenders','Iron Fist','former'),
('defenders','Daredevil','former'),
('defenders','Jessica Jones','former'),
('defenders','Beast','former'),
('brotherhood','Magneto','current'),
('brotherhood','Toad','current'),
('brotherhood','Mystique','current'),
('brotherhood','Blob','current'),
('brotherhood','Pyro','current'),
('brotherhood','Quicksilver','former'),
('brotherhood','Scarlet Witch','former'),
('brotherhood','Sabretooth','former'),
('brotherhood','Rogue','former'),
('brotherhood','Juggernaut','former'),
('sinister-six','Doctor Octopus','current'),
('sinister-six','Electro','current'),
('sinister-six','Kraven the Hunter','current'),
('sinister-six','Mysterio','current'),
('sinister-six','Sandman','current'),
('sinister-six','Vulture','current'),
('sinister-six','Venom','former'),
('sinister-six','Rhino','former'),
('sinister-six','Scorpion','former'),
('sinister-six','Venom III','former')
) v(slug,hero,status)
join teams t on t.slug=v.slug
join lateral (select id from characters where name=v.hero limit 1) c on true;

update teams t set image_url = c.image_url
from (values ('avengers','Captain America'),('x-men','Cyclops'),('fantastic-four','Mister Fantastic'),('thunderbolts','Songbird'),('guardians','Star-Lord'),('defenders','Doctor Strange'),('brotherhood','Magneto'),('sinister-six','Doctor Octopus')) v(slug,hero)
join characters c on c.name=v.hero where t.slug=v.slug;

drop table seed;

-- allow the website to read
alter table teams enable row level security;
alter table character_teams enable row level security;
drop policy if exists "public read teams" on teams;
create policy "public read teams" on teams for select using (true);
drop policy if exists "public read character_teams" on character_teams;
create policy "public read character_teams" on character_teams for select using (true);

commit;
