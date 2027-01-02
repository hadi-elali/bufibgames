-- Give each player their own readiness after the shared round break.
alter table shia_quiz.rooms add column closed_by smallint check (closed_by in (1, 2));

create or replace function shia_quiz.view_duel(r shia_quiz.rooms, d shia_quiz.duels, viewer smallint, want_recap boolean)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  player shia_quiz.players;
  current_card jsonb;
  recap jsonb;
  outcomes jsonb;
  chooser smallint := case when d.round % 2 = 1 then d.starter else 3 - d.starter end;
  effective_stage text;
  effective_round smallint;
begin
  select * into strict player from shia_quiz.players where room_id = r.id and duel = d.number and seat = viewer;
  effective_stage := case
    when r.closed_by is not null then 'closed'
    when d.stage = 'choose' and d.round > 1 and viewer <> chooser then 'round'
    else d.stage end;
  effective_round := case when effective_stage = 'round' and player.phase = 'board'
    then greatest(1, (player.position + 2) / 3) else d.round end;
  if effective_stage = 'round' and player.phase in ('question', 'reveal') then
    select jsonb_build_object('category', c.card->'labels', 'categoryId', c.category, 'difficulty', c.difficulty,
      'prompt', c.card->'prompt', 'options', c.card->'options',
      'deadline', a.deadline, 'seen', a.seen_at is not null, 'position', c.position)
      || case when player.phase = 'reveal' then jsonb_build_object(
        'correct', c.card->'correct', 'explanation', c.card->'explanation',
        'sources', c.card->'sources', 'historicalSource', c.card->'historicalSource',
        'answer', a.answer, 'outcome', a.outcome, 'points', a.points, 'basePosition', c.base_position
      ) else '{}'::jsonb end
      into current_card
    from shia_quiz.cards c join shia_quiz.attempts a using (room_id, duel, position)
    where c.room_id = r.id and c.duel = d.number and c.position = player.position and a.seat = viewer;
  end if;
  if want_recap and effective_stage = 'finished' then
    select jsonb_agg(c.card || jsonb_build_object(
      'position', c.position, 'category', c.card->'labels', 'categoryId', c.category, 'difficulty', c.difficulty,
      'basePosition', c.base_position, 'answer', a.answer, 'outcome', a.outcome, 'points', a.points,
      'otherAnswer', b.answer, 'otherOutcome', b.outcome
    ) order by c.position) into recap
    from shia_quiz.cards c join shia_quiz.attempts a using (room_id, duel, position)
    join shia_quiz.attempts b using (room_id, duel, position)
    where c.room_id = r.id and c.duel = d.number and a.seat = viewer and b.seat <> viewer;
  end if;

  select coalesce(jsonb_object_agg(a.position, jsonb_build_object('own', a.outcome, 'other', b.outcome)), '{}'::jsonb)
    into outcomes
    from shia_quiz.attempts a left join shia_quiz.attempts b
      on (a.room_id, a.duel, a.position) = (b.room_id, b.duel, b.position) and b.seat <> a.seat
    where a.room_id = r.id and a.duel = d.number and a.seat = viewer and a.outcome is not null;

  return jsonb_build_object(
    'room', r.id, 'code', r.code, 'demo', r.is_demo, 'language', d.language,
    'duel', d.number, 'stage', effective_stage, 'round', effective_round,
    'phase', case when effective_stage = 'closed' then 'board' else player.phase end,
    'starter', d.starter, 'closedBy', r.closed_by,
    'outcomes', outcomes,
    'boardAction', case when effective_stage = 'round' and player.phase = 'board' then
      case
        when effective_round = 5 then 'result'
        when effective_round < d.round and d.stage = 'round' then
          case when d.round = 5 then 'finale' else 'continue' end
        when not exists (select 1 from shia_quiz.players p where p.room_id = r.id and p.duel = d.number
          and p.seat <> viewer and p.phase <> 'board') then
          case when effective_round = 4 then 'finale'
            when viewer = (case when effective_round % 2 = 0 then d.starter else 3 - d.starter end) then 'choose'
            else 'wait' end
        else 'wait'
      end end,
    'roundTopics', (select coalesce(jsonb_agg(jsonb_build_object('id', p.category, 'labels', p.card->'labels')
      order by t.ordinality), '[]'::jsonb) from unnest(d.selected) with ordinality t(id, ordinality)
      join shia_quiz.pool p on p.room_id = r.id and p.duel = d.number and p.category = t.id and p.difficulty = 0),
    'position', player.position, 'ready', player.ready, 'rematch', player.wants_rematch,
    'bothOnBoard', (select count(*) = 2 from shia_quiz.players
      where room_id = r.id and duel = d.number and phase = 'board'),
    'version', player.version, 'seat', viewer,
    'chooser', case when d.stage = 'choose' then chooser end,
    'members', (select jsonb_agg(jsonb_build_object('seat', m.seat, 'name', m.name, 'avatar', m.avatar,
      'rematch', case when d.stage = 'finished' then p.wants_rematch end) order by m.seat)
      from shia_quiz.members m join shia_quiz.players p using (room_id, seat)
      where m.room_id = r.id and p.duel = d.number),
    'topics', (select coalesce(jsonb_agg(jsonb_build_object('id', p.category, 'labels', p.card->'labels')
      order by o.ordinality), '[]'::jsonb)
      from unnest(d.offers) with ordinality o(id, ordinality)
      join shia_quiz.pool p on p.category = o.id and p.room_id = r.id and p.duel = d.number and p.difficulty = 0),
    'currentTopicId', d.selected[d.round],
    'currentTopic', (select card->'labels' from shia_quiz.pool
      where room_id = r.id and duel = d.number and difficulty = 0 and category = d.selected[d.round]),
    'card', current_card, 'recap', recap,
    'ownScore', shia_quiz.score(r.id, d.number, viewer, viewer),
    'otherScore', shia_quiz.score(r.id, d.number, (3 - viewer)::smallint, viewer)
  );
end
$$;

create or replace function public.shia_quiz_play(
  p_action text, p_room uuid default null, p_duel integer default null, p_version integer default null,
  p_value text default null, p_name text default null, p_avatar text default null
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  identity uuid := auth.uid();
  ts timestamptz;
  r shia_quiz.rooms;
  d shia_quiz.duels;
  player shia_quiz.players;
  viewer smallint;
  entry_code text;
  player_name text;
  solution text;
  changed boolean := false;
  action_error text;
  demo_enabled boolean;
  found_member boolean;
  next_chooser smallint;
begin
  if identity is null then return jsonb_build_object('error', 'auth'); end if;
  if p_action is null or p_action not in (
    'create', 'join', 'resume', 'state', 'choose', 'open', 'seen', 'answer', 'next', 'ready', 'recap', 'rematch', 'leave'
  ) then return jsonb_build_object('error', 'invalid'); end if;

  if p_action in ('create', 'join') then
    ts := clock_timestamp();
    if not shia_quiz.entry_allowed(identity, ts) then return jsonb_build_object('error', 'rate'); end if;
    select s.demo_enabled into demo_enabled from shia_quiz.settings s;
    if not demo_enabled and not shia_quiz.is_published() then
      return jsonb_build_object('error', 'unavailable');
    end if;
    if p_action = 'create' then
      if p_value is null or p_value !~ '^[0-9]{10,20}$' then return jsonb_build_object('error', 'invalid'); end if;
      select rr.* into r from shia_quiz.rooms rr join shia_quiz.members m on m.room_id = rr.id
        where m.user_id = identity and m.create_key = p_value for update of rr;
    else
      if p_value is null or p_value !~ '^[0-9]{6}$' then return jsonb_build_object('error', 'code'); end if;
      select * into r from shia_quiz.rooms where code = p_value for update;
      if r.id is null or r.closed_by is not null or r.expires_at <= clock_timestamp() or (r.is_demo and not demo_enabled) then
        return jsonb_build_object('error', 'room');
      end if;
    end if;
    select seat into viewer from shia_quiz.members where room_id = r.id and user_id = identity;
    found_member := viewer is not null;
    if not found_member then
      player_name := regexp_replace(btrim(coalesce(p_name, '')), '[[:space:]]+', ' ', 'g');
      if char_length(player_name) not between 3 and 20 or not (
        -- POSIX alphabetic classification varies with the database locale.
        player_name ~ '[A-Za-zÀ-ÖØ-öø-ÿĀ-žء-غف-يٱ-ۓ]' or player_name ~ '[[:alpha:]]'
      ) or player_name ~ '[[:cntrl:]؜‎‏‪-‮⁦-⁩]' then
        return jsonb_build_object('error', 'name');
      end if;
      if p_avatar is null or p_avatar not in ('lion', 'fox', 'falcon', 'cat', 'owl', 'panther') then
        return jsonb_build_object('error', 'invalid');
      end if;
      if p_action = 'create' then
        for i in 1..16 loop
          entry_code := lpad(floor(random() * 1000000)::integer::text, 6, '0');
          insert into shia_quiz.rooms (code, is_demo) values (entry_code, demo_enabled)
            on conflict (code) do nothing returning * into r;
          exit when r.id is not null;
        end loop;
        if r.id is null then return jsonb_build_object('error', 'capacity'); end if;
        viewer := 1;
        insert into shia_quiz.members (room_id, seat, user_id, name, avatar, create_key)
          values (r.id, viewer, identity, player_name, p_avatar, p_value);
        insert into shia_quiz.duels (room_id, number, starter)
          values (r.id, 1, (1 + floor(random() * 2))::smallint);
        insert into shia_quiz.players (room_id, duel, seat) values (r.id, 1, viewer);
      else
        if exists (select 1 from shia_quiz.members where room_id = r.id and seat = 2) then
          return jsonb_build_object('error', 'room');
        end if;
        if exists (select 1 from shia_quiz.members where room_id = r.id and lower(name) = lower(player_name)) then
          return jsonb_build_object('error', 'duplicate');
        end if;
        viewer := 2;
        insert into shia_quiz.members (room_id, seat, user_id, name, avatar)
          values (r.id, viewer, identity, player_name, p_avatar);
        begin
          select * into strict d from shia_quiz.duels where room_id = r.id and number = 1;
          delete from shia_quiz.duels where room_id = r.id and number = 1;
          if not shia_quiz.prepare_duel(r, 1, d.starter) then
            raise exception 'quiz_catalog';
          end if;
          update shia_quiz.duels set offers = shia_quiz.offer_topics(r.id, 1, '{}')
            where room_id = r.id and number = 1;
        exception when raise_exception then
          if sqlerrm <> 'quiz_catalog' then raise; end if;
          delete from shia_quiz.members where room_id = r.id and seat = viewer;
          return jsonb_build_object('error', 'catalog');
        end;
        changed := true;
      end if;
    end if;
  else
    if p_action = 'resume' and p_room is null then
      select rr.* into r from shia_quiz.rooms rr join shia_quiz.members m on m.room_id = rr.id
        where m.user_id = identity and rr.closed_by is null and rr.expires_at > clock_timestamp()
        order by m.last_active_at desc limit 1 for update of rr;
    else
      select rr.* into r from shia_quiz.rooms rr join shia_quiz.members m on m.room_id = rr.id
        where rr.id = p_room and m.user_id = identity for update of rr;
    end if;
    select seat into viewer from shia_quiz.members where room_id = r.id and user_id = identity;
  end if;

  -- All duel writes serialize through the room lock. Re-read the clock after acquiring it.
  ts := clock_timestamp();
  if r.id is null or viewer is null or r.expires_at <= ts or (r.is_demo and not (
    select s.demo_enabled from shia_quiz.settings s
  )) then return jsonb_build_object('error', 'room'); end if;
  select * into strict d from shia_quiz.duels where room_id = r.id order by number desc limit 1;
  if r.closed_by is not null then
    return jsonb_build_object('serverNow', ts, 'state', shia_quiz.view_duel(r, d, viewer, false));
  end if;
  with expired as (
    update shia_quiz.attempts set outcome = 'timeout'
      where room_id = r.id and duel = d.number and outcome is null and deadline <= ts
      returning seat, position
  )
  update shia_quiz.players p set phase = 'reveal', version = version + 1
    from expired a where p.room_id = r.id and p.duel = d.number and (p.seat, p.position) = (a.seat, a.position);
  select * into strict player from shia_quiz.players where room_id = r.id and duel = d.number and seat = viewer;

  -- Versions are per player. Retried requests cannot apply an action to a later card.
  if p_duel = d.number and p_version = player.version then
    if p_action = 'leave' and d.stage <> 'finished' then
      update shia_quiz.rooms set closed_by = viewer where id = r.id returning * into r;
      changed := true;
    elsif p_action = 'choose' and d.stage = 'choose'
        and viewer = (case when d.round % 2 = 1 then d.starter else 3 - d.starter end)
        and p_value = any(d.offers) then
      insert into shia_quiz.cards (room_id, duel, position, category, difficulty, content_id, revision_id, card)
        select r.id, d.number, (d.round - 1) * 3 + difficulty, category, difficulty, content_id, revision_id, card
        from shia_quiz.pool where room_id = r.id and duel = d.number and category = p_value and difficulty > 0;
      update shia_quiz.duels set stage = 'round', selected = array_append(selected, p_value), offers = '{}'
        where room_id = r.id and number = d.number returning * into d;
      update shia_quiz.players set phase = 'start', position = (d.round - 1) * 3 + 1,
        ready = false, version = version + 1 where room_id = r.id and duel = d.number
        and (d.round = 1 or ready or seat = viewer);
      changed := true;
    elsif p_action = 'ready' and d.stage in ('choose', 'round') and player.phase = 'board'
        and (d.stage = 'round' or viewer <> case when d.round % 2 = 1 then d.starter else 3 - d.starter end)
        and player.position between 3 and 12 and player.position % 3 = 0
        and p_value in ('on', 'off') and player.ready <> (p_value = 'on') then
      if p_value = 'on' and d.stage = 'round' and player.position < (d.round - 1) * 3 + 1 then
        -- The other player has already unlocked this round.
        update shia_quiz.players set phase = 'start', position = (d.round - 1) * 3 + 1,
          ready = false, version = version + 1
          where room_id = r.id and duel = d.number and seat = viewer;
      else
        update shia_quiz.players set ready = (p_value = 'on'), version = version + 1
          where room_id = r.id and duel = d.number and seat = viewer;
      end if;
      changed := true;
    elsif d.stage = 'round' then
      case
        when p_action = 'open' and player.phase = 'start' then
          insert into shia_quiz.attempts (room_id, duel, seat, position, opened_at, deadline)
            values (r.id, d.number, viewer, player.position, ts, ts + interval '27 seconds');
          update shia_quiz.players set phase = 'question', version = version + 1
            where room_id = r.id and duel = d.number and seat = viewer;
          changed := true;
        when p_action = 'seen' and player.phase = 'question' then
          update shia_quiz.attempts set seen_at = ts,
            deadline = least(ts, opened_at + interval '2 seconds') + interval '25 seconds'
            where room_id = r.id and duel = d.number and seat = viewer and position = player.position and seen_at is null;
          changed := found;
          if changed then
            update shia_quiz.players set version = version + 1
              where room_id = r.id and duel = d.number and seat = viewer;
          end if;
        when p_action = 'answer' and player.phase = 'question' and p_value in ('a', 'b', 'c', 'd') then
          select card->>'correct' into strict solution from shia_quiz.cards
            where room_id = r.id and duel = d.number and position = player.position;
          update shia_quiz.attempts set answer = p_value,
            outcome = case when p_value = solution then 'correct' else 'wrong' end,
            points = case when p_value <> solution then 0 when player.position = 15 then 2 else 1 end
            where room_id = r.id and duel = d.number and seat = viewer and position = player.position
              and outcome is null and deadline > ts;
          if found then
            update shia_quiz.players set phase = 'reveal', version = version + 1
              where room_id = r.id and duel = d.number and seat = viewer;
            changed := true;
          end if;
        when p_action = 'next' and player.phase = 'reveal' then
          if player.position % 3 = 0 then
            update shia_quiz.players set phase = 'board', ready = false, version = version + 1
              where room_id = r.id and duel = d.number and seat = viewer;
            if d.round = 5 and not exists (select 1 from shia_quiz.players
              where room_id = r.id and duel = d.number and (phase <> 'board' or position <> 15)
            ) then
              update shia_quiz.duels set stage = 'finished'
                where room_id = r.id and number = d.number returning * into d;
            end if;
          elsif player.position = 14 then
            update shia_quiz.players set phase = 'start', position = 15, version = version + 1
              where room_id = r.id and duel = d.number and seat = viewer;
          else
            -- Within the round, Weiter opens the next regular question immediately.
            insert into shia_quiz.attempts (room_id, duel, seat, position, opened_at, deadline)
              values (r.id, d.number, viewer, player.position + 1, ts, ts + interval '27 seconds');
            update shia_quiz.players set phase = 'question', position = position + 1, version = version + 1
              where room_id = r.id and duel = d.number and seat = viewer;
          end if;
          changed := true;
        else null;
      end case;
    elsif d.stage = 'finished' and p_action = 'rematch' and p_value in ('on', 'off')
        and player.wants_rematch <> (p_value = 'on') then
      if p_value = 'on' and exists (select 1 from shia_quiz.players
        where room_id = r.id and duel = d.number and seat <> viewer and wants_rematch
      ) then
        if shia_quiz.prepare_duel(r, d.number + 1, (3 - d.starter)::smallint) then
          update shia_quiz.duels set offers = shia_quiz.offer_topics(r.id, number, '{}')
            where room_id = r.id and number = d.number + 1 returning * into d;
          changed := true;
        else
          action_error := 'catalog';
        end if;
      else
        update shia_quiz.players set wants_rematch = (p_value = 'on'), version = version + 1
          where room_id = r.id and duel = d.number and seat = viewer;
        changed := true;
      end if;
    end if;
  end if;

  -- Unlock only after both players leave the last explanation. The next chooser
  -- can select a topic as soon as they are ready, and either player can start the
  -- new round individually once its cards exist.
  if changed and r.closed_by is null and d.stage = 'round' and d.round < 5
      and not exists (select 1 from shia_quiz.players p where p.room_id = r.id and p.duel = d.number
        and (p.phase <> 'board' or p.position <> d.round * 3)) then
    next_chooser := case when d.round % 2 = 0 then d.starter else 3 - d.starter end;
    if d.round = 4 and exists (select 1 from shia_quiz.players p
      where p.room_id = r.id and p.duel = d.number and p.ready) then
      perform shia_quiz.make_finale(d);
      update shia_quiz.duels set round = 5 where room_id = r.id and number = d.number returning * into d;
      update shia_quiz.players set phase = 'start', position = 13, ready = false, version = version + 1
        where room_id = r.id and duel = d.number and ready;
    elsif d.round < 4 and exists (select 1 from shia_quiz.players p
      where p.room_id = r.id and p.duel = d.number and p.seat = next_chooser and p.ready) then
      update shia_quiz.duels set round = round + 1, stage = 'choose',
        offers = shia_quiz.offer_topics(r.id, d.number, d.selected)
        where room_id = r.id and number = d.number returning * into d;
    end if;
  end if;

  -- Traffic and lazy timeout resolution do not extend an idle room.
  if changed then
    update shia_quiz.rooms set expires_at = ts + interval '24 hours' where id = r.id;
  end if;
  if changed or p_action in ('create', 'join', 'resume') then
    update shia_quiz.members set last_active_at = ts where room_id = r.id and seat = viewer;
  end if;
  return jsonb_build_object('serverNow', clock_timestamp(), 'error', action_error,
    'state', shia_quiz.view_duel(r, d, viewer, p_action = 'recap'));
end
$$;

