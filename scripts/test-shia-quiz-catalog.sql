-- Run as postgres against the isolated local quiz database. All changes roll back.
begin;
do $$
declare
  host uuid := '12341000-0000-0000-0000-000000000001';
  guest uuid := '12341000-0000-0000-0000-000000000002';
  spectator uuid := '12341000-0000-0000-0000-000000000003';
  a jsonb;
  b jsonb;
  rid uuid;
  chooser integer;
  prior_card jsonb;
  current_expiry timestamptz;
begin
  perform set_config('request.jwt.claim.sub', host::text, true);
  a := public.shia_quiz_play('create', p_value => '1720000000001', p_name => 'Nura', p_avatar => 'cat')->'state';
  rid := (a->>'room')::uuid;
  assert rid is not null;
  assert (select count(*) from shia_quiz.revisions where is_demo) = 104;
  assert (select count(*) from shia_quiz.revisions where is_demo and base_revision is not null) = 32;
  assert (select count(*) from shia_quiz.revision_sources) = 0;

  perform set_config('request.jwt.claim.sub', guest::text, true);
  b := public.shia_quiz_play('join', p_value => a->>'code', p_name => 'Amir', p_avatar => 'fox')->'state';
  assert b->>'stage' = 'choose';
  chooser := (b->>'chooser')::integer;
  if chooser = 1 then perform set_config('request.jwt.claim.sub', host::text, true); end if;
  b := public.shia_quiz_play('state', rid)->'state';

  -- Change the entire active catalog after joining and before either member opens a card.
  update shia_quiz.revisions set prompt = 'Geänderter Entwurf', status = 'blocked' where is_demo;
  b := public.shia_quiz_play('choose', rid, 1, (b->>'version')::integer, b->'topics'->0->>'id')->'state';
  assert b->>'phase' = 'start';
  b := public.shia_quiz_play('open', rid, 1, (b->>'version')::integer)->'state';
  assert b->>'phase' = 'question' and b->'card'->>'prompt' <> 'Geänderter Entwurf';
  assert not (b->'card' ? 'correct') and not (b->'card' ? 'explanation');
  prior_card := b->'card';

  select expires_at into current_expiry from shia_quiz.rooms where id = rid;
  b := public.shia_quiz_play('state', rid)->'state';
  assert b->'card' = prior_card;
  assert (select expires_at from shia_quiz.rooms where id = rid) = current_expiry;
  update shia_quiz.attempts set deadline = clock_timestamp() - interval '1 second' where room_id = rid;
  b := public.shia_quiz_play('state', rid)->'state';
  assert b->'card'->>'outcome' = 'timeout';
  assert (select expires_at from shia_quiz.rooms where id = rid) = current_expiry;

  perform set_config('request.jwt.claim.sub', spectator::text, true);
  a := public.shia_quiz_play('create', p_value => '1720000000002', p_name => 'Rana', p_avatar => 'lion')->'state';
  perform set_config('request.jwt.claim.sub', guest::text, true);
  assert public.shia_quiz_play('join', p_value => a->>'code', p_name => 'Amir', p_avatar => 'fox')->>'error' = 'catalog';
  assert (select count(*) from shia_quiz.members where room_id = (a->>'room')::uuid) = 1;
  assert (select stage from shia_quiz.duels where room_id = (a->>'room')::uuid) = 'lobby';

  update shia_quiz.rooms set expires_at = clock_timestamp() - interval '1 second' where id = rid;
  assert public.shia_quiz_play('state', rid)->>'error' = 'room';
  update shia_quiz.settings set demo_enabled = false;
  assert public.shia_quiz_play(
    'create', p_value => '1720000000003', p_name => 'Amir', p_avatar => 'fox'
  )->>'error' = 'unavailable';
end
$$;
rollback;
