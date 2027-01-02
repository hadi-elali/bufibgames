begin;

create schema game_results;
revoke all on schema game_results from public, anon, authenticated;

create table game_results.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 24)
);

-- These records outlive the rooms they were earned in.
create table game_results.credits (
  game text not null check (game in ('shia-imposter', 'quizduell')),
  match_key text not null,
  user_id uuid not null references game_results.profiles on delete cascade,
  points smallint not null default 10 check (points = 10),
  primary key (game, match_key, user_id)
);
create index on game_results.credits (user_id) include (points);

create function game_results.clean_name(value text) returns text
language sql immutable set search_path = '' as $$
  select case when char_length(name) between 2 and 24
    and name !~ '[[:cntrl:]؜‎‏‪-‮⁦-⁩]' then name end
  from (select btrim(regexp_replace(value, '[[:space:]]+', ' ', 'g')) as name) input;
$$;

create function game_results.ensure_profile(identity uuid) returns uuid
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from auth.users u where u.id = identity and u.is_anonymous is false
      and u.email_confirmed_at is not null
  ) then return null; end if;
  insert into game_results.profiles (user_id, display_name)
    select u.id, coalesce(game_results.clean_name(u.raw_user_meta_data->>'display_name'), 'Spieler')
    from auth.users u where u.id = identity
    on conflict (user_id) do nothing;
  return identity;
end;
$$;

create function public.game_player_profile() returns text
language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := game_results.ensure_profile(auth.uid());
begin
  return (select display_name from game_results.profiles where user_id = identity);
end;
$$;

create function public.game_leaderboard(p_offset integer default 0) returns jsonb
language sql stable security definer set search_path = '' as $$
  with totals as (
    select p.user_id, p.display_name, coalesce(sum(c.points), 0) as points
    from game_results.profiles p left join game_results.credits c using (user_id)
    group by p.user_id
  ), ranked as (
    select user_id, display_name, points, rank() over (order by points desc) as rank,
      coalesce(user_id = auth.uid(), false) as own
    from totals
  ), page as (
    select * from ranked order by rank, lower(display_name), user_id
    offset greatest(p_offset, 0) limit 51
  )
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(to_jsonb(p) - 'user_id' order by rank, lower(display_name), user_id)
      from (select * from page order by rank, lower(display_name), user_id limit 50) p), '[]'::jsonb),
    'more', (select count(*) > 50 from page),
    'own', (select to_jsonb(r) - 'user_id' from ranked r where r.own)
  );
$$;

create table game_results.imposter_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host uuid not null,
  stage text not null default 'lobby'
    check (stage in ('lobby', 'clues', 'vote', 'tied', 'out', 'guess', 'finished', 'aborted')),
  version integer not null default 0,
  round integer not null default 0,
  word text,
  theme text,
  starter integer,
  out_seat integer,
  winner text check (winner in ('group', 'spies')),
  last_chance boolean not null default false,
  touched_at timestamptz not null default clock_timestamp()
);
create index on game_results.imposter_rooms (host, touched_at desc);

create table game_results.imposter_players (
  room_id uuid not null references game_results.imposter_rooms on delete cascade,
  seat integer not null check (seat between 1 and 16),
  user_id uuid not null,
  account_at_start uuid references game_results.profiles on delete set null,
  display_name text not null,
  is_spy boolean not null default false,
  alive boolean not null default true,
  primary key (room_id, seat),
  unique (room_id, user_id)
);
create index on game_results.imposter_players (user_id);

create table game_results.imposter_votes (
  room_id uuid not null,
  round integer not null,
  voter integer not null,
  target integer not null check (target <> voter),
  primary key (room_id, round, voter),
  foreign key (room_id, voter) references game_results.imposter_players on delete cascade,
  foreign key (room_id, target) references game_results.imposter_players on delete cascade
);

create function game_results.next_clues(rid uuid) returns void
language sql set search_path = '' as $$
  update game_results.imposter_rooms r set stage = 'clues', round = round + 1,
    starter = (select p.seat from game_results.imposter_players p
      where p.room_id = rid and p.alive and not p.is_spy
      order by (p.seat is not distinct from r.starter), random() limit 1)
    where r.id = rid;
$$;

create function game_results.finish_imposter(rid uuid, winning_team text) returns void
language plpgsql set search_path = '' as $$
begin
  update game_results.imposter_rooms set stage = 'finished', winner = winning_team
    where id = rid and stage in ('vote', 'guess');
  if not found then return; end if;
  insert into game_results.credits (game, match_key, user_id)
    select 'shia-imposter', rid::text, account_at_start
    from game_results.imposter_players
    where room_id = rid and account_at_start is not null and is_spy = (winning_team = 'spies')
    on conflict do nothing;
end;
$$;

create function game_results.imposter_view(
  r game_results.imposter_rooms, viewer game_results.imposter_players
) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', r.id, 'code', r.code, 'host', viewer.user_id = r.host, 'stage', r.stage,
    'version', r.version, 'round', r.round, 'seat', viewer.seat, 'alive', viewer.alive,
    'spy', case when r.stage not in ('lobby', 'aborted') then viewer.is_spy end,
    'word', case when r.stage = 'finished' or (r.stage not in ('lobby', 'aborted') and not viewer.is_spy) then r.word end,
    'theme', case when r.stage not in ('lobby', 'aborted') then r.theme end,
    'starter', r.starter, 'out', r.out_seat, 'winner', r.winner,
    'voted', exists (select 1 from game_results.imposter_votes v
      where v.room_id = r.id and v.round = r.round and v.voter = viewer.seat),
    'players', (select jsonb_agg(jsonb_build_object(
        'seat', p.seat, 'name', p.display_name, 'alive', p.alive,
        'spy', case when r.stage = 'finished' or (r.stage <> 'aborted' and not p.alive) then p.is_spy end
      ) order by p.seat) from game_results.imposter_players p where p.room_id = r.id),
    'rankPoints', coalesce((select c.points from game_results.credits c
      where c.game = 'shia-imposter' and c.match_key = r.id::text and c.user_id = viewer.user_id), 0)
  );
$$;

create function public.ranked_imposter(
  p_action text, p_room uuid default null, p_version integer default null, p_value text default null,
  p_name text default null, p_spies integer default 1, p_last_chance boolean default false
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := auth.uid();
  r game_results.imposter_rooms;
  viewer game_results.imposter_players;
  account uuid;
  player_name text;
  next_seat integer;
  num_players integer;
  num_spies integer;
  eliminated integer;
  changed boolean := false;
begin
  if identity is null then return jsonb_build_object('error', 'auth'); end if;
  if p_action is null or p_action not in (
    'create', 'join', 'resume', 'state', 'start', 'begin_vote', 'vote', 'next_clues', 'guess', 'abort'
  ) then return jsonb_build_object('error', 'invalid'); end if;

  if p_action in ('create', 'join') then
    if not shia_quiz.entry_allowed(identity, clock_timestamp()) then return jsonb_build_object('error', 'rate'); end if;
    account := game_results.ensure_profile(identity);
    player_name := coalesce(
      (select display_name from game_results.profiles where user_id = account),
      game_results.clean_name(p_name)
    );
    if player_name is null then return jsonb_build_object('error', 'name'); end if;
  end if;

  if p_action = 'create' then
    -- A retry returns the same open lobby.
    perform pg_advisory_xact_lock(hashtextextended(identity::text, 713));
    select * into r from game_results.imposter_rooms
      where host = identity and stage = 'lobby' and touched_at > clock_timestamp() - interval '24 hours'
      order by touched_at desc limit 1 for update;
    if r.id is null then
      for attempt in 1..8 loop
        insert into game_results.imposter_rooms (code, host)
          values (upper(left(replace(gen_random_uuid()::text, '-', ''), 8)), identity)
          on conflict (code) do nothing returning * into r;
        exit when r.id is not null;
      end loop;
      if r.id is null then return jsonb_build_object('error', 'room'); end if;
      insert into game_results.imposter_players (room_id, seat, user_id, display_name)
        values (r.id, 1, identity, player_name);
    end if;
  elsif p_action = 'join' then
    select * into r from game_results.imposter_rooms where code = upper(btrim(p_value)) for update;
  elsif p_action = 'resume' then
    select rr.* into r from game_results.imposter_rooms rr
      join game_results.imposter_players p on p.room_id = rr.id
      where p.user_id = identity and rr.stage <> 'aborted'
        and rr.touched_at > clock_timestamp() - interval '24 hours'
      order by (rr.stage = 'finished'), rr.touched_at desc limit 1 for update of rr;
  else
    select rr.* into r from game_results.imposter_rooms rr where rr.id = p_room
      and exists (select 1 from game_results.imposter_players p where p.room_id = rr.id and p.user_id = identity)
      for update;
  end if;

  if r.id is null or r.touched_at <= clock_timestamp() - interval '24 hours' then
    return jsonb_build_object('error', 'room');
  end if;
  select * into viewer from game_results.imposter_players where room_id = r.id and user_id = identity;

  if p_action = 'join' and viewer.seat is null and r.stage = 'lobby' then
    select coalesce(max(seat), 0) + 1 into next_seat from game_results.imposter_players where room_id = r.id;
    if next_seat > 16 then return jsonb_build_object('error', 'full'); end if;
    insert into game_results.imposter_players (room_id, seat, user_id, display_name)
      values (r.id, next_seat, identity, player_name) returning * into viewer;
    update game_results.imposter_rooms set touched_at = clock_timestamp() where id = r.id returning * into r;
  end if;
  if viewer.seat is null then return jsonb_build_object('error', 'room'); end if;

  if p_version = r.version then
    if p_action = 'start' and identity = r.host and r.stage = 'lobby' then
      select count(*) into num_players from game_results.imposter_players where room_id = r.id;
      if num_players < 3 or p_spies is null or p_spies not between 1 and least(3, (num_players - 1) / 2) then
        return jsonb_build_object('error', 'players');
      end if;
      select w.word, l.theme into r.word, r.theme
        from public.shia_imposter_word_lists l cross join lateral unnest(l.words) as w(word)
        where btrim(w.word) <> '' order by random() limit 1;
      if r.word is null then return jsonb_build_object('error', 'catalog'); end if;
      with roles as materialized (
        select seat, row_number() over (order by random()) <= p_spies as spy,
          game_results.ensure_profile(user_id) as account
        from game_results.imposter_players where room_id = r.id
      )
      update game_results.imposter_players p set is_spy = roles.spy, account_at_start = roles.account
        from roles where p.room_id = r.id and p.seat = roles.seat;
      update game_results.imposter_rooms set word = r.word, theme = r.theme,
        last_chance = coalesce(p_last_chance, false) where id = r.id;
      perform game_results.next_clues(r.id);
      changed := true;
    elsif p_action = 'begin_vote' and identity = r.host and r.stage = 'clues' then
      update game_results.imposter_rooms set stage = 'vote', out_seat = null where id = r.id;
      changed := true;
    elsif p_action = 'vote' and r.stage = 'vote' and viewer.alive then
      select seat into next_seat from game_results.imposter_players
        where room_id = r.id and alive and seat <> viewer.seat and seat::text = p_value;
      if next_seat is null then return jsonb_build_object('error', 'vote'); end if;
      insert into game_results.imposter_votes (room_id, round, voter, target)
        values (r.id, r.round, viewer.seat, next_seat) on conflict do nothing;
      if found then
        update game_results.imposter_rooms set touched_at = clock_timestamp() where id = r.id returning * into r;
      end if;
      select count(*) into num_players from game_results.imposter_players where room_id = r.id and alive;
      if num_players = (select count(*) from game_results.imposter_votes where room_id = r.id and round = r.round) then
        with counts as (
          select target, count(*) as total from game_results.imposter_votes where room_id = r.id and round = r.round
          group by target
        )
        select case when count(*) = 1 then min(target) end into eliminated from counts
          where total = (select max(total) from counts);
        if eliminated is null then
          update game_results.imposter_rooms set stage = 'tied' where id = r.id;
        else
          update game_results.imposter_players set alive = false where room_id = r.id and seat = eliminated;
          update game_results.imposter_rooms set out_seat = eliminated where id = r.id;
          select count(*) into num_spies from game_results.imposter_players where room_id = r.id and alive and is_spy;
          if num_spies = 0 then
            if r.last_chance then
              update game_results.imposter_rooms set stage = 'guess' where id = r.id;
            else
              perform game_results.finish_imposter(r.id, 'group');
            end if;
          elsif num_spies * 2 >= num_players - 1 then
            perform game_results.finish_imposter(r.id, 'spies');
          else
            update game_results.imposter_rooms set stage = 'out' where id = r.id;
          end if;
        end if;
        changed := true;
      end if;
    elsif p_action = 'next_clues' and identity = r.host and r.stage in ('tied', 'out') then
      perform game_results.next_clues(r.id);
      changed := true;
    elsif p_action = 'guess' and r.stage = 'guess' and viewer.seat = r.out_seat then
      if p_value is null or char_length(btrim(p_value)) not between 1 and 160 then
        return jsonb_build_object('error', 'invalid');
      end if;
      perform game_results.finish_imposter(r.id, case
        when lower(normalize(btrim(regexp_replace(p_value, '[[:space:]]+', ' ', 'g')))) = lower(normalize(r.word))
          then 'spies' else 'group' end);
      changed := true;
    elsif p_action = 'abort' and r.stage not in ('finished', 'aborted') then
      update game_results.imposter_rooms set stage = 'aborted' where id = r.id;
      changed := true;
    end if;
  end if;

  if changed then
    update game_results.imposter_rooms set version = version + 1, touched_at = clock_timestamp()
      where id = r.id returning * into r;
    select * into strict viewer from game_results.imposter_players where room_id = r.id and user_id = identity;
  end if;
  return jsonb_build_object('state', game_results.imposter_view(r, viewer));
end;
$$;

-- Quiz duels already have server-verified attempts. Freeze eligibility only for
-- new duels that actually start, including each rematch.
create table game_results.quiz_eligibility (
  room_id uuid not null,
  duel integer not null,
  seat smallint not null,
  user_id uuid not null references game_results.profiles on delete cascade,
  primary key (room_id, duel, seat),
  foreign key (room_id, duel) references shia_quiz.duels on delete cascade
);

create function game_results.snapshot_quiz_players() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into game_results.quiz_eligibility (room_id, duel, seat, user_id)
    select new.room_id, new.number, m.seat, eligible.account
    from shia_quiz.members m
    cross join lateral (select game_results.ensure_profile(m.user_id) as account offset 0) eligible
    where m.room_id = new.room_id and eligible.account is not null;
  return new;
end;
$$;

create trigger snapshot_quiz_players after insert on shia_quiz.duels
  for each row when (new.stage = 'choose') execute function game_results.snapshot_quiz_players();

create function game_results.credit_quiz_winner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  with scores as (
    select seat, sum(points) as total from shia_quiz.attempts
      where room_id = new.room_id and duel = new.number group by seat
  )
  insert into game_results.credits (game, match_key, user_id)
    select 'quizduell', new.room_id::text || ':' || new.number, e.user_id
    from game_results.quiz_eligibility e join scores s using (seat)
    join scores opponent on opponent.seat <> s.seat
    where e.room_id = new.room_id and e.duel = new.number and s.total > opponent.total
    on conflict do nothing;
  return new;
end;
$$;

create trigger credit_quiz_winner after update of stage on shia_quiz.duels
  for each row when (old.stage is distinct from new.stage and new.stage = 'finished')
  execute function game_results.credit_quiz_winner();

alter function public.shia_quiz_play(text, uuid, integer, integer, text, text, text) set schema shia_quiz;
revoke all on function shia_quiz.shia_quiz_play(text, uuid, integer, integer, text, text, text)
  from public, anon, authenticated;

create function public.shia_quiz_play(
  p_action text, p_room uuid default null, p_duel integer default null, p_version integer default null,
  p_value text default null, p_name text default null, p_avatar text default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  reply jsonb := shia_quiz.shia_quiz_play(p_action, p_room, p_duel, p_version, p_value, p_name, p_avatar);
  award smallint;
begin
  if reply #>> '{state,stage}' = 'finished' then
    select points into award from game_results.credits
      where game = 'quizduell' and user_id = auth.uid()
        and match_key = (reply #>> '{state,room}') || ':' || (reply #>> '{state,duel}');
    reply := jsonb_set(reply, '{state,rankPoints}', to_jsonb(coalesce(award, 0)));
  end if;
  return reply;
end;
$$;

revoke all on all tables in schema game_results from public, anon, authenticated;
revoke all on all functions in schema game_results from public, anon, authenticated;
revoke all on function public.game_player_profile(), public.game_leaderboard(integer),
  public.ranked_imposter(text, uuid, integer, text, text, integer, boolean),
  public.shia_quiz_play(text, uuid, integer, integer, text, text, text)
  from public, anon, authenticated;
grant execute on function public.game_player_profile(),
  public.ranked_imposter(text, uuid, integer, text, text, integer, boolean),
  public.shia_quiz_play(text, uuid, integer, integer, text, text, text) to authenticated;
grant execute on function public.game_leaderboard(integer) to anon, authenticated;

commit;
