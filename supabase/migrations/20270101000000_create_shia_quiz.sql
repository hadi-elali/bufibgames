-- Private content and duel state. Only the authenticated RPC below is exposed.
create schema shia_quiz;
revoke all on schema shia_quiz from public, anon, authenticated;
alter default privileges in schema shia_quiz revoke execute on functions from public;

create table shia_quiz.settings (
  singleton boolean primary key default true check (singleton),
  demo_enabled boolean not null default false
);
insert into shia_quiz.settings default values;

create table shia_quiz.categories (
  id text primary key,
  labels jsonb not null check (labels ? 'de')
);
create table shia_quiz.questions (
  id text primary key,
  category_id text not null references shia_quiz.categories,
  kind text not null check (kind in ('regular', 'gold')),
  difficulty smallint not null check (difficulty between 1 and 3)
);

create function shia_quiz.valid_options(options jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(options) = 'object' then (
    select count(*) = 4 and count(distinct lower(btrim(value #>> '{}'))) = 4
      and bool_and(key in ('a', 'b', 'c', 'd') and jsonb_typeof(value) = 'string'
        and char_length(btrim(value #>> '{}')) between 1 and 80)
    from jsonb_each(options)
  ) else false end
$$;

create table shia_quiz.revisions (
  id uuid primary key default gen_random_uuid(),
  question_id text not null references shia_quiz.questions,
  edition integer not null check (edition > 0),
  language text not null check (language in ('de', 'en', 'ar', 'fa')),
  status text not null default 'draft' check (status in (
    'draft', 'precheck', 'ready', 'submitted', 'in_review', 'needs_correction',
    'needs_clarification', 'recheck', 'approved', 'published', 'blocked', 'archived'
  )),
  is_demo boolean not null default false check (not is_demo or status not in ('approved', 'published')),
  prompt text not null check (char_length(btrim(prompt)) between 1 and 180),
  options jsonb not null check (shia_quiz.valid_options(options)),
  correct_option text not null check (options ? correct_option),
  explanation text not null check (btrim(explanation) <> ''),
  base_revision uuid references shia_quiz.revisions,
  hint text,
  detail text,
  learning_goal text,
  original_text text,
  provenance text not null,
  historical_reference text,
  historical_url text check (historical_url ~ '^https?://[^[:space:]]+$'),
  unique (question_id, edition, language)
);
create table shia_quiz.sources (
  id bigint generated always as identity primary key,
  work text not null check (btrim(work) <> ''),
  edition text not null check (btrim(edition) <> ''),
  location text not null check (btrim(location) <> ''),
  url text check (url ~ '^https?://[^[:space:]]+$')
);
create table shia_quiz.revision_sources (
  revision_id uuid not null references shia_quiz.revisions,
  source_id bigint not null references shia_quiz.sources,
  supported_claim text not null check (btrim(supported_claim) <> ''),
  primary key (revision_id, source_id)
);
create table shia_quiz.review_events (
  id bigint generated always as identity primary key,
  revision_id uuid not null references shia_quiz.revisions,
  actor_id uuid not null,
  decision text not null,
  note text not null,
  recorded_at timestamptz not null default now()
);

create function shia_quiz.published_german_copy(r shia_quiz.revisions) returns boolean
language sql immutable set search_path = '' as $$
  select char_length(r.prompt) <= 100 and char_length(coalesce(r.hint, '')) <= 80 and (
    select max(char_length(value)) <= 30
      and max(char_length(value)) - min(char_length(value)) <= 10
      and cardinality(regexp_split_to_array(btrim(r.prompt || ' ' || string_agg(value, ' ')), '\s+')) <= 30
    from jsonb_each_text(r.options)
  )
$$;

create table shia_quiz.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{6}$'),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  is_demo boolean not null
);
create index on shia_quiz.rooms (expires_at);
create table shia_quiz.members (
  room_id uuid not null references shia_quiz.rooms on delete cascade,
  seat smallint not null check (seat in (1, 2)),
  user_id uuid not null,
  name text not null check (char_length(name) between 3 and 20),
  avatar text not null check (avatar in ('lion', 'fox', 'falcon', 'cat', 'owl', 'panther')),
  last_active_at timestamptz not null default now(),
  create_key text,
  primary key (room_id, seat),
  unique (room_id, user_id),
  unique (user_id, create_key)
);
create unique index on shia_quiz.members (room_id, lower(name));
create index on shia_quiz.members (user_id, last_active_at desc);

create table shia_quiz.duels (
  room_id uuid not null references shia_quiz.rooms on delete cascade,
  number integer not null check (number > 0),
  starter smallint not null check (starter in (1, 2)),
  language text not null default 'de' check (language in ('de', 'en', 'ar', 'fa')),
  stage text not null default 'lobby' check (stage in ('lobby', 'choose', 'round', 'finished')),
  round smallint not null default 1 check (round between 1 and 5),
  offers text[] not null default '{}',
  selected text[] not null default '{}',
  primary key (room_id, number)
);
create table shia_quiz.players (
  room_id uuid not null,
  duel integer not null,
  seat smallint not null,
  phase text not null default 'board' check (phase in ('board', 'start', 'question', 'reveal')),
  position smallint not null default 1 check (position between 1 and 15),
  ready boolean not null default false,
  wants_rematch boolean not null default false,
  version integer not null default 0,
  primary key (room_id, duel, seat),
  foreign key (room_id, duel) references shia_quiz.duels on delete cascade,
  foreign key (room_id, seat) references shia_quiz.members on delete cascade
);
-- Freeze the three regular cards and a linked gold candidate per eligible topic.
-- Text, sources, labels and option order in these snapshots survive catalog changes.
create table shia_quiz.pool (
  room_id uuid not null,
  duel integer not null,
  category text not null,
  difficulty smallint not null,
  content_id text not null,
  revision_id uuid not null,
  base_revision uuid,
  card jsonb not null,
  primary key (room_id, duel, category, difficulty),
  foreign key (room_id, duel) references shia_quiz.duels on delete cascade
);
create table shia_quiz.cards (
  room_id uuid not null,
  duel integer not null,
  position smallint not null check (position between 1 and 15),
  category text not null,
  difficulty smallint not null,
  content_id text not null,
  revision_id uuid not null,
  base_position smallint,
  card jsonb not null,
  primary key (room_id, duel, position),
  unique (room_id, duel, content_id),
  foreign key (room_id, duel) references shia_quiz.duels on delete cascade,
  foreign key (room_id, duel, base_position) references shia_quiz.cards,
  check (case when position = 15 then base_position between 1 and 12 and base_position is not null
    else base_position is null end)
);
create table shia_quiz.attempts (
  room_id uuid not null,
  duel integer not null,
  seat smallint not null,
  position smallint not null,
  opened_at timestamptz not null,
  seen_at timestamptz,
  deadline timestamptz not null,
  outcome text check (outcome in ('correct', 'wrong', 'timeout')),
  answer text,
  points smallint not null default 0,
  primary key (room_id, duel, seat, position),
  foreign key (room_id, duel, seat) references shia_quiz.players on delete cascade,
  foreign key (room_id, duel, position) references shia_quiz.cards on delete cascade
);
create table shia_quiz.entry_limits (
  user_id uuid primary key,
  window_start timestamptz not null,
  requests integer not null
);

alter table shia_quiz.settings enable row level security;
alter table shia_quiz.categories enable row level security;
alter table shia_quiz.questions enable row level security;
alter table shia_quiz.revisions enable row level security;
alter table shia_quiz.sources enable row level security;
alter table shia_quiz.revision_sources enable row level security;
alter table shia_quiz.review_events enable row level security;
alter table shia_quiz.rooms enable row level security;
alter table shia_quiz.members enable row level security;
alter table shia_quiz.duels enable row level security;
alter table shia_quiz.players enable row level security;
alter table shia_quiz.pool enable row level security;
alter table shia_quiz.cards enable row level security;
alter table shia_quiz.attempts enable row level security;
alter table shia_quiz.entry_limits enable row level security;
revoke all on all tables in schema shia_quiz from public, anon, authenticated;

create function shia_quiz.entry_allowed(identity uuid, ts timestamptz) returns boolean
language sql volatile set search_path = '' as $$
  insert into shia_quiz.entry_limits as limits (user_id, window_start, requests) values (identity, ts, 1)
  on conflict (user_id) do update set
    window_start = case when limits.window_start <= ts - interval '1 minute' then ts else limits.window_start end,
    requests = case when limits.window_start <= ts - interval '1 minute' then 1 else least(9, limits.requests + 1) end
  returning requests <= 8
$$;

create function shia_quiz.is_published() returns boolean
language plpgsql stable set search_path = '' as $$
declare published boolean;
begin
  if to_regclass('public.games') is null then return false; end if;
  execute $query$select exists (select 1 from public.games where id = 'quizduell' and status = 'published')$query$
    into published;
  return published;
end
$$;

create function shia_quiz.snapshot(r shia_quiz.revisions, labels jsonb) returns jsonb
language sql volatile set search_path = '' as $$
  select jsonb_build_object(
    'prompt', r.prompt,
    'options', (select jsonb_agg(jsonb_build_object('id', key, 'text', value) order by random())
      from jsonb_each_text(r.options)),
    'correct', r.correct_option, 'explanation', r.explanation, 'labels', labels,
    'historicalSource', case when r.is_demo and r.historical_reference is not null then
      jsonb_build_object('label', r.historical_reference, 'url', r.historical_url) end,
    'sources', (select coalesce(jsonb_agg(jsonb_build_object(
        'work', s.work, 'edition', s.edition, 'location', s.location, 'url', s.url
      ) order by s.id), '[]'::jsonb)
      from shia_quiz.revision_sources rs join shia_quiz.sources s on s.id = rs.source_id
      where rs.revision_id = r.id)
  )
$$;

create function shia_quiz.prepare_duel(r shia_quiz.rooms, n integer, first_seat smallint) returns boolean
language plpgsql volatile set search_path = '' as $$
declare
  previous_ids text[];
  usable_topics integer;
  fresh_topics integer;
begin
  select coalesce(array_agg(content_id), '{}') into previous_ids
    from shia_quiz.cards where room_id = r.id and duel = n - 1;
  insert into shia_quiz.duels (room_id, number, starter, stage) values (r.id, n, first_seat, 'choose');

  with available as materialized (
    select v as revision, v.id as revision_id, v.question_id, v.base_revision, v.edition,
      q.kind, q.category_id, q.difficulty, c.labels, q.id = any(previous_ids) as reused
    from shia_quiz.revisions v
    join shia_quiz.questions q on q.id = v.question_id
    join shia_quiz.categories c on c.id = q.category_id
    where v.language = 'de' and v.is_demo = r.is_demo
      and case when r.is_demo then v.status = 'draft' else v.status = 'published'
        and shia_quiz.published_german_copy(v)
        and exists (select 1 from shia_quiz.revision_sources s where s.revision_id = v.id)
      end
  ), regular as materialized (
    select distinct on (question_id) * from available
    where kind = 'regular' and base_revision is null order by question_id, edition desc
  ), gold as materialized (
    select distinct on (a.question_id) a.* from available a
      join regular b on b.revision_id = a.base_revision and b.category_id = a.category_id
    where a.kind = 'gold' order by a.question_id, a.edition desc
  ), linked as materialized (
    select distinct on (b.category_id) b.category_id, b.difficulty, b.revision_id as base_id, g.revision_id as gold_id
    from regular b join gold g on g.base_revision = b.revision_id
    order by b.category_id, (b.reused::integer + g.reused::integer), random()
  ), chosen as (
    select distinct on (b.category_id, b.difficulty) b.*
    from regular b join linked l using (category_id)
    where b.difficulty <> l.difficulty or b.revision_id = l.base_id
    order by b.category_id, b.difficulty, b.reused, random()
  ), eligible as (
    select category_id from chosen group by category_id having count(*) = 3
  )
  insert into shia_quiz.pool (room_id, duel, category, difficulty, content_id, revision_id, base_revision, card)
    select r.id, n, b.category_id, b.difficulty, b.question_id, b.revision_id, null,
      shia_quiz.snapshot(b.revision, b.labels)
    from chosen b join eligible e using (category_id)
    union all
    select r.id, n, g.category_id, 0, g.question_id, g.revision_id, g.base_revision,
      shia_quiz.snapshot(g.revision, g.labels)
    from gold g join linked l on l.gold_id = g.revision_id join eligible e on e.category_id = l.category_id;

  select count(*), count(*) filter (where fresh) into usable_topics, fresh_topics from (
    select bool_and(not (content_id = any(previous_ids))) as fresh
    from shia_quiz.pool where room_id = r.id and duel = n group by category
  ) topics;
  if usable_topics < 6 then
    delete from shia_quiz.duels where room_id = r.id and number = n;
    return false;
  end if;
  if fresh_topics >= 6 then
    delete from shia_quiz.pool where room_id = r.id and duel = n and category in (
      select category from shia_quiz.pool where room_id = r.id and duel = n and content_id = any(previous_ids)
    );
  end if;
  insert into shia_quiz.players (room_id, duel, seat)
    select r.id, n, seat from shia_quiz.members where room_id = r.id;
  return true;
end
$$;

create function shia_quiz.offer_topics(rid uuid, n integer, used text[]) returns text[]
language sql volatile set search_path = '' as $$
  select array(select category from shia_quiz.pool
    where room_id = rid and duel = n and difficulty = 0 and not (category = any(used))
    order by random() limit 3)
$$;

create function shia_quiz.make_finale(d shia_quiz.duels) returns void
language sql volatile set search_path = '' as $$
  with topics as materialized (
    select category from shia_quiz.pool
    where room_id = d.room_id and duel = d.number and difficulty = 0 and not (category = any(d.selected))
    order by random() limit 2
  ), regular as (
    select distinct on (p.category) p.* from shia_quiz.pool p join topics t using (category)
    where p.room_id = d.room_id and p.duel = d.number and p.difficulty > 0 order by p.category, random()
  ), gold as (
    select p.*, c.position as base_pos from shia_quiz.pool p join shia_quiz.cards c
      on (c.room_id, c.duel, c.revision_id) = (p.room_id, p.duel, p.base_revision)
    where p.room_id = d.room_id and p.duel = d.number and p.difficulty = 0 and c.position between 1 and 12
    order by random() limit 1
  )
  insert into shia_quiz.cards (room_id, duel, position, category, difficulty, content_id, revision_id, base_position, card)
    select room_id, duel, 12 + row_number() over (order by random()), category, difficulty, content_id, revision_id, null, card
    from regular
    union all
    select room_id, duel, 15, category, difficulty, content_id, revision_id, base_pos, card from gold
$$;

create function shia_quiz.score(rid uuid, n integer, player_seat smallint, viewer smallint) returns jsonb
language sql stable set search_path = '' as $$
  with visible as (
    select a.position, a.outcome, a.points, c.category, c.card->'labels' as labels,
      ((a.position - 1) / 3 + 1) as round
    from shia_quiz.attempts a join shia_quiz.cards c using (room_id, duel, position)
    where a.room_id = rid and a.duel = n and a.seat = player_seat and a.outcome is not null
      and (player_seat = viewer or exists (
        select 1 from shia_quiz.attempts b where (b.room_id, b.duel, b.position) = (a.room_id, a.duel, a.position)
          and b.seat = viewer and b.outcome is not null
      ))
  ), sequences as (
    select outcome, count(*) filter (where outcome <> 'correct') over (order by position) as group_id
    from visible
  ), streaks as (
    select group_id, count(*) filter (where outcome = 'correct') as length
    from sequences group by group_id
  ), topics as (
    select category, labels, count(*) filter (where outcome = 'correct') as hits, count(*) as played
    from visible group by category, labels having count(*) filter (where outcome = 'correct') > 0
    order by hits desc, count(*), category limit 3
  ), rounds as (
    select round, sum(points) as points, count(*) filter (where outcome = 'correct') as hits
    from visible group by round having count(*) = 3
  )
  select jsonb_build_object(
    'points', coalesce(sum(points), 0), 'played', count(*),
    'correct', count(*) filter (where outcome = 'correct'), 'wrong', count(*) filter (where outcome = 'wrong'),
    'timeouts', count(*) filter (where outcome = 'timeout'),
    'streak', coalesce((select length from streaks order by group_id desc limit 1), 0),
    'bestStreak', coalesce((select max(length) from streaks), 0),
    'gold', (select outcome from visible where position = 15),
    'topics', coalesce((select jsonb_agg(to_jsonb(topics) order by hits desc, played desc, category)
      from topics), '[]'::jsonb),
    'rounds', coalesce((select jsonb_agg(to_jsonb(rounds) order by round) from rounds), '[]'::jsonb)
  ) from visible
$$;

create function shia_quiz.view_duel(r shia_quiz.rooms, d shia_quiz.duels, viewer smallint, want_recap boolean)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  player shia_quiz.players;
  current_card jsonb;
  recap jsonb;
begin
  select * into strict player from shia_quiz.players where room_id = r.id and duel = d.number and seat = viewer;
  if d.stage = 'round' and player.phase in ('question', 'reveal') then
    select jsonb_build_object('category', c.card->'labels', 'difficulty', c.difficulty,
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
  if want_recap and d.stage = 'finished' then
    select jsonb_agg(c.card || jsonb_build_object(
      'position', c.position, 'category', c.card->'labels', 'difficulty', c.difficulty,
      'basePosition', c.base_position, 'answer', a.answer, 'outcome', a.outcome, 'points', a.points,
      'otherAnswer', b.answer, 'otherOutcome', b.outcome
    ) order by c.position) into recap
    from shia_quiz.cards c join shia_quiz.attempts a using (room_id, duel, position)
    join shia_quiz.attempts b using (room_id, duel, position)
    where c.room_id = r.id and c.duel = d.number and a.seat = viewer and b.seat <> viewer;
  end if;

  return jsonb_build_object(
    'room', r.id, 'code', r.code, 'demo', r.is_demo, 'language', d.language,
    'duel', d.number, 'stage', d.stage, 'round', d.round, 'phase', player.phase,
    'position', player.position, 'ready', player.ready, 'rematch', player.wants_rematch,
    'bothOnBoard', (select count(*) = 2 from shia_quiz.players
      where room_id = r.id and duel = d.number and phase = 'board'),
    'version', player.version, 'seat', viewer,
    'chooser', case when d.stage = 'choose' then
      case when d.round % 2 = 1 then d.starter else 3 - d.starter end end,
    'members', (select jsonb_agg(jsonb_build_object('seat', m.seat, 'name', m.name, 'avatar', m.avatar,
      'rematch', case when d.stage = 'finished' then p.wants_rematch end) order by m.seat)
      from shia_quiz.members m join shia_quiz.players p using (room_id, seat)
      where m.room_id = r.id and p.duel = d.number),
    'topics', (select coalesce(jsonb_agg(jsonb_build_object('id', p.category, 'labels', p.card->'labels')
      order by o.ordinality), '[]'::jsonb)
      from unnest(d.offers) with ordinality o(id, ordinality)
      join shia_quiz.pool p on p.category = o.id and p.room_id = r.id and p.duel = d.number and p.difficulty = 0),
    'currentTopic', (select card->'labels' from shia_quiz.pool
      where room_id = r.id and duel = d.number and difficulty = 0 and category = d.selected[d.round]),
    'card', current_card, 'recap', recap,
    'ownScore', shia_quiz.score(r.id, d.number, viewer, viewer),
    'otherScore', shia_quiz.score(r.id, d.number, (3 - viewer)::smallint, viewer)
  );
end
$$;

create function public.shia_quiz_play(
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
begin
  if identity is null then return jsonb_build_object('error', 'auth'); end if;
  if p_action is null or p_action not in (
    'create', 'join', 'resume', 'state', 'choose', 'open', 'seen', 'answer', 'next', 'ready', 'recap', 'rematch'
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
      if r.id is null or r.expires_at <= clock_timestamp() or (r.is_demo and not demo_enabled) then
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
        where m.user_id = identity and rr.expires_at > clock_timestamp()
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
    if p_action = 'choose' and d.stage = 'choose'
        and viewer = (case when d.round % 2 = 1 then d.starter else 3 - d.starter end)
        and p_value = any(d.offers) then
      insert into shia_quiz.cards (room_id, duel, position, category, difficulty, content_id, revision_id, card)
        select r.id, d.number, (d.round - 1) * 3 + difficulty, category, difficulty, content_id, revision_id, card
        from shia_quiz.pool where room_id = r.id and duel = d.number and category = p_value and difficulty > 0;
      update shia_quiz.duels set stage = 'round', selected = array_append(selected, p_value), offers = '{}'
        where room_id = r.id and number = d.number returning * into d;
      update shia_quiz.players set phase = 'start', position = (d.round - 1) * 3 + 1,
        ready = false, version = version + 1 where room_id = r.id and duel = d.number;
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
              where room_id = r.id and duel = d.number and phase <> 'board'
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
        when p_action = 'ready' and player.phase = 'board' and d.round < 5
            and p_value in ('on', 'off') and player.ready <> (p_value = 'on') then
          update shia_quiz.players set ready = (p_value = 'on'), version = version + 1
            where room_id = r.id and duel = d.number and seat = viewer;
          if not exists (select 1 from shia_quiz.players
            where room_id = r.id and duel = d.number and not ready
          ) then
            if d.round = 4 then
              perform shia_quiz.make_finale(d);
              update shia_quiz.duels set round = 5
                where room_id = r.id and number = d.number returning * into d;
              update shia_quiz.players set phase = 'start', position = 13, ready = false, version = version + 1
                where room_id = r.id and duel = d.number;
            else
              update shia_quiz.duels set round = round + 1, stage = 'choose',
                offers = shia_quiz.offer_topics(r.id, d.number, d.selected)
                where room_id = r.id and number = d.number returning * into d;
              update shia_quiz.players set ready = false, version = version + 1 where room_id = r.id and duel = d.number;
            end if;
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

revoke all on all functions in schema shia_quiz from public, anon, authenticated;
revoke all on function public.shia_quiz_play(text, uuid, integer, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.shia_quiz_play(text, uuid, integer, integer, text, text, text) to authenticated;

-- Existing hosted catalog rows keep their release status.
do $$
begin
  if to_regclass('public.game_translations') is not null then
    update public.game_translations set title = 'SHIA QUIZ by BufiB' where game_id = 'quizduell';
    update public.games set min_players = 2, max_players = 2 where id = 'quizduell';
  end if;
end
$$;
