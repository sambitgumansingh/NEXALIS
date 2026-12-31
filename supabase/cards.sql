create table if not exists profiles (id uuid primary key references auth.users on delete cascade, username text not null, joined timestamptz default now());
create table if not exists riddles (id serial primary key, question text unique not null, answer text not null, difficulty int not null);
create table if not exists riddle_log (user_id uuid references auth.users on delete cascade, riddle_id int references riddles on delete cascade, day date, tries int default 0, solved boolean default false, primary key (user_id, riddle_id, day));
create table if not exists user_cards (user_id uuid references auth.users on delete cascade, character_id uuid references characters on delete cascade, copies int default 1, primary key (user_id, character_id));

alter table profiles enable row level security;
alter table riddles enable row level security;
alter table riddle_log enable row level security;
alter table user_cards enable row level security;
drop policy if exists own_profile on profiles;
create policy own_profile on profiles for select using (auth.uid() = id);
drop policy if exists own_cards on user_cards;
create policy own_cards on user_cards for select using (auth.uid() = user_id);

create or replace function new_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, username) values (new.id, coalesce(new.raw_user_meta_data->>'username', 'Agent'));
  return new;
end $$;
drop trigger if exists on_signup on auth.users;
create trigger on_signup after insert on auth.users for each row execute function new_profile();

create or replace function card_tier(c characters) returns text language sql stable as $$
  select case when s >= 34 then 'supreme' when s >= 29 then 'elite' when s >= 23 then 'gold' else 'normal' end
  from (select c.intelligence + c.strength + c.speed + c.durability + c.energy_projection + c.combat_skills as s) x
$$;

create or replace function next_riddle() returns table (id int, question text, difficulty int)
language sql security definer set search_path = public as $$
  select r.id, r.question, r.difficulty from riddles r
  where auth.uid() is not null and not exists (select 1 from riddle_log l where l.riddle_id = r.id and l.user_id = auth.uid()
    and l.day = current_date and (l.solved or l.tries >= 3))
  order by random() limit 1
$$;

create or replace function solve_riddle(rid int, guess text) returns jsonb language plpgsql security definer set search_path = public as $$
declare r riddles; l riddle_log; c characters; roll float; wanted text; dup boolean;
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  select * into r from riddles where id = rid;
  insert into riddle_log values (auth.uid(), rid, current_date) on conflict do nothing;
  select * into l from riddle_log where user_id = auth.uid() and riddle_id = rid and day = current_date for update;
  if l.solved or l.tries >= 3 then return jsonb_build_object('closed', true); end if;
  update riddle_log set tries = tries + 1, solved = (lower(trim(guess)) = lower(r.answer))
    where user_id = auth.uid() and riddle_id = rid and day = current_date;
  if lower(trim(guess)) <> lower(r.answer) then return jsonb_build_object('correct', false, 'left', 2 - l.tries); end if;

  if random() > 0.4 + r.difficulty * 0.15 then return jsonb_build_object('correct', true); end if;
  roll := random();
  wanted := case when roll < 0.01 * r.difficulty then 'supreme' when roll < 0.04 * r.difficulty then 'elite'
                 when roll < 0.12 * r.difficulty then 'gold' else 'normal' end;
  select * into c from characters ch where card_tier(ch) = wanted order by random() limit 1;
  dup := exists (select 1 from user_cards where user_id = auth.uid() and character_id = c.id);
  insert into user_cards values (auth.uid(), c.id) on conflict (user_id, character_id) do update set copies = user_cards.copies + 1;
  return jsonb_build_object('correct', true, 'card', to_jsonb(c), 'tier', wanted, 'duplicate', dup);
end $$;

insert into riddles (question, answer, difficulty) values
('My shield is round and my century is not this one. Who am I?', 'captain america', 1),
('I am only three words long, and those words are my name. Who am I?', 'groot', 1),
('What metal is bonded to Wolverine''s skeleton?', 'adamantium', 1),
('I get angry, I get green. What is my civilian surname?', 'banner', 1),
('What has keys but opens no locks?', 'keyboard', 1),
('Next number: 2, 6, 12, 20, 30, ?', '42', 2),
('Which fictional African nation does Black Panther rule?', 'wakanda', 2),
('The more you take, the more you leave behind. What are they?', 'footsteps', 2),
('What is the name of Thor''s enchanted hammer?', 'mjolnir', 2),
('A bat and ball cost 110 rupees. The bat costs 100 more than the ball. Ball price in rupees?', '5', 3),
('Which planet does Galactus'' herald Silver Surfer come from?', 'zenn-la', 3),
('What is the surname of the lawyer who fights crime as Daredevil?', 'murdock', 3)
on conflict (question) do nothing;
