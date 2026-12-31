begin;
delete from character_teams where character_id in (select id from characters where name in ('Brundlefly','Bionic Woman','Chuck Norris','Captain Planet','Ethan Hunt'));
delete from characters where name in ('Brundlefly','Bionic Woman','Chuck Norris','Captain Planet','Ethan Hunt');
update characters set alias = name where alias is null or alias in ('', '-', 'No alter egos found.');
update characters set bio = replace(replace(replace(bio,
  'First appearance: -.', 'First appearance: Unknown.'),
  'Place of birth: -.', 'Place of birth: Unknown.'),
  'Group affiliation: -.', 'Group affiliation: Independent.');
commit;
