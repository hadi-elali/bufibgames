import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { createClient } from '@supabase/supabase-js';

const url = 'http://127.0.0.1:55421';
const key = process.env.SHIA_QUIZ_LOCAL_KEY;
assert(key, 'Set SHIA_QUIZ_LOCAL_KEY to the local public key shown by the Supabase CLI.');

const questions = JSON.parse(await readFile(new URL('../assets/shia-quiz/V4_Fragen_104.json', import.meta.url), 'utf8'));
const byPrompt = new Map(questions.map(question => [question.Frage, question]));
assert.equal(questions.length, 104);
assert.equal(byPrompt.size, 104);

function client() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function guest() {
  const instance = client();
  const { data: { session }, error } = await instance.auth.signInAnonymously();
  assert.ifError(error);
  assert(session);
  return { instance, session };
}

async function playerAccount() {
  const instance = client();
  const id = randomUUID();
  const { data: { session }, error } = await instance.auth.signUp({
    email: `quiz-${id}@example.com`, password: id,
    options: { data: { display_name: `Quiz ${id.slice(0, 6)}` } },
  });
  assert.ifError(error);
  assert(session);
  return { instance, session };
}

async function rpc(instance, action, args = {}) {
  const { data, error } = await instance.rpc('shia_quiz_play', { p_action: action, ...args });
  assert.ifError(error);
  return data;
}

function params(state, value) {
  return { p_room: state.room, p_duel: state.duel, p_version: state.version, p_value: value };
}

async function command(instance, action, state, value) {
  const result = await rpc(instance, action, params(state, value));
  assert.equal(result.error, null, JSON.stringify(result));
  return result.state;
}

function question(state) {
  assert.equal(state.phase, 'question');
  assert.equal('correct' in state.card, false);
  assert.equal('explanation' in state.card, false);
  assert.equal('sources' in state.card, false);
  assert.equal('historicalSource' in state.card, false);
  assert.equal(state.recap, null);
  const fixture = byPrompt.get(state.card.prompt);
  assert(fixture);
  assert.deepEqual(new Set(state.card.options.map(option => option.text)),
    new Set([fixture.Option_1, fixture.Option_2, fixture.Option_3, fixture.Option_4]));
  return fixture;
}

async function main() {
  const registered = process.env.SHIA_QUIZ_TEST_ACCOUNTS === '1';
  const alice = await (registered ? playerAccount() : guest());
  const bob = await (registered ? playerAccount() : guest());
  const outsider = await guest();
  const players = [alice.instance, bob.instance];
  const noAuth = await client().rpc('shia_quiz_play', { p_action: 'resume' });
  assert(noAuth.error);
  const create = { p_value: String(Date.now()), p_name: 'Alina', p_avatar: 'lion' };
  const host = (await rpc(alice.instance, 'create', create)).state;
  assert.equal(host.stage, 'lobby');
  assert.equal(host.demo, true);
  assert.match(host.code, /^\d{6}$/);
  assert.equal((await rpc(alice.instance, 'create', create)).state.room, host.room);
  const join = { p_value: host.code, p_avatar: 'owl' };
  assert.equal((await rpc(bob.instance, 'join', { ...join, p_name: 'alina' })).error, 'duplicate');
  assert.equal((await rpc(outsider.instance, 'state', { p_room: host.room })).error, 'room');
  const sameJoin = { ...join, p_name: 'Hamid' };
  const joined = await Promise.all([rpc(bob.instance, 'join', sameJoin), rpc(bob.instance, 'join', sameJoin)]);
  assert(joined.every(result => result.state.stage === 'choose' && result.state.seat === 2));
  assert.equal((await rpc(outsider.instance, 'join', { ...join, p_name: 'Anders' })).error, 'room');
  for (let index = 0; index < 7; index += 1) {
    assert.equal((await rpc(outsider.instance, 'join', { ...join, p_name: 'Anders' })).error, 'room');
  }
  assert.equal((await rpc(outsider.instance, 'join', { ...join, p_name: 'Anders' })).error, 'rate');
  const protectedTable = await alice.instance.schema('shia_quiz').from('revisions').select('correct_option').limit(1);
  assert(protectedTable.error);

  const getBoth = () => Promise.all(players.map(async player => {
    const reply = await rpc(player, 'state', { p_room: host.room });
    assert.equal(reply.error, null);
    return reply.state;
  }));

  const starters = [];
  const previous = new Set();

  for (let match = 1; match <= 2; match += 1) {
    let states = await getBoth();
    assert.equal(states[0].duel, match);
    starters.push(states[0].chooser);
    const usedTopics = new Set();
    const played = [];
    let priorGoldenBase;
    for (let round = 1; round <= 5; round += 1) {
      if (round <= 4) {
        const chooser = (round % 2 ? starters[match - 1] : 3 - starters[match - 1]) - 1;
        const other = 1 - chooser;
        const view = states[chooser];
        assert.equal(view.stage, 'choose');
        assert.equal(view.chooser, chooser + 1);
        assert.equal(view.topics.length, 3);
        assert.equal(view.topics.some(topic => usedTopics.has(topic.id)), false);
        const topic = view.topics[0].id;
        const nonChooser = await command(players[other], 'choose', states[other], topic);
        assert.equal(nonChooser.phase, 'board');
        assert.equal(nonChooser.stage, round === 1 ? 'choose' : 'round');
        const invalidTopic = await command(players[chooser], 'choose', states[chooser], 'outside-offer');
        assert.equal(invalidTopic.stage, 'choose');
        const chosen = await Promise.all([0, 1].map(() => command(players[chooser], 'choose', states[chooser], topic)));
        assert(chosen.every(result => result.phase === 'start' && result.card === null));
        usedTopics.add(topic);
        states = await getBoth();
        if (round === 2) {
          assert.equal(states[other].phase, 'board');
          assert.equal(states[other].position, 3);
          assert.equal(states[other].boardAction, 'continue');
          const noStart = await command(players[other], 'open', states[other]);
          assert.equal(noStart.card, null);
          states[other] = await command(players[other], 'ready', noStart, 'on');
        }
      }
      assert(states.every(state => state.phase === 'start' && state.card === null));
      states = await Promise.all(players.map((player, index) => command(player, 'open', states[index])));

      const difficulty = [];
      for (let slot = 1; slot <= 3; slot += 1) {
        const position = (round - 1) * 3 + slot;
        assert(states.every(state => state.position === position));
        const fixture = question(states[0]);
        assert.deepEqual(question(states[1]), fixture);
        assert.deepEqual(states[0].card.options, states[1].card.options);
        assert(!played.includes(fixture), 'a question cannot recur in one duel');
        assert(!previous.has(fixture.Statistik_ID), 'the test catalog supports a rematch without repeats');
        played.push(fixture);
        difficulty.push(states[0].card.difficulty);
        const initialDeadline = Date.parse(states[0].card.deadline);
        let seen = await Promise.all(players.map((player, index) => command(player, 'seen', states[index])));
        assert(seen.every(state => state.card.seen));
        assert(Date.parse(seen[0].card.deadline) <= initialDeadline);
        const reconnected = client();
        const restoredAuth = await reconnected.auth.setSession({
          access_token: alice.session.access_token, refresh_token: alice.session.refresh_token,
        });
        assert.ifError(restoredAuth.error);
        const restored = await rpc(reconnected, 'resume');
        assert.equal(restored.state.room, host.room);
        assert.equal(restored.state.card.deadline, seen[0].card.deadline);
        assert.deepEqual(restored.state.card.options, seen[0].card.options);
        const replay = await command(players[0], 'open', states[0]);
        assert.equal(replay.card.deadline, seen[0].card.deadline);

        const option = seen[0].card.options.find(option => option.text === fixture.Loesung).id;
        const wrong = seen[0].card.options.find(candidate => candidate.id !== option).id;
        const counts = seen[1].otherScore.played;
        const isTimeout = match === 2 && position === 2;
        const isWrong = match === 2 && position === 1;
        const otherWrong = match === 2 && position === 3;
        const [answer] = await Promise.all([
          command(players[0], 'answer', seen[0], isWrong ? wrong : option),
          command(players[0], 'answer', seen[0], isWrong ? wrong : option),
        ]);
        assert.equal(answer.phase, 'reveal');
        assert.equal(answer.card.correct, option);
        assert.equal(answer.card.explanation, fixture.Erklaerung);
        assert.equal(answer.card.historicalSource.label, fixture.Quelle);
        assert.equal(answer.card.historicalSource.url, fixture.URL);
        assert.equal(answer.card.outcome, isWrong ? 'wrong' : 'correct');
        assert.equal(answer.card.points, isWrong ? 0 : position === 15 ? 2 : 1);
        assert.equal('otherAnswer' in answer.card, false);
        const hidden = (await rpc(players[1], 'recap', { p_room: host.room })).state;
        question(hidden);
        assert.equal(hidden.otherScore.played, counts);
        assert.equal(hidden.outcomes[position], undefined);
        assert.equal(answer.outcomes[position].other, null);

        if (isTimeout) await delay(Math.max(0, Date.parse(seen[1].card.deadline) - Date.now() + 150));
        const choice = otherWrong ? wrong : option;
        const response = await command(players[1], 'answer', seen[1], choice);
        assert.equal(response.card.outcome, isTimeout ? 'timeout' : otherWrong ? 'wrong' : 'correct');
        assert.equal(response.card.answer, isTimeout ? null : choice);
        assert.equal(response.otherScore.played, counts + 1);
        assert.deepEqual(response.outcomes[position], { own: response.card.outcome, other: answer.card.outcome });
        if (position === 15) {
          priorGoldenBase = played.findIndex(previous => previous.Statistik_ID === fixture.Basis_ID) + 1;
          assert(priorGoldenBase >= 1 && priorGoldenBase <= 12);
          assert.equal(response.card.basePosition, priorGoldenBase);
        }
        seen = [answer, response];
        if (position === 3) {
          const nextChooser = 2 - starters[match - 1];
          const other = 1 - nextChooser;
          let waiting = await command(players[nextChooser], 'next', seen[nextChooser]);
          assert.equal(waiting.boardAction, 'wait');
          waiting = await command(players[nextChooser], 'ready', waiting, 'on');
          assert.equal(waiting.stage, 'round');
          assert.equal(waiting.ready, true);
          waiting = await command(players[nextChooser], 'ready', waiting, 'off');
          assert.equal(waiting.ready, false);
          await command(players[nextChooser], 'ready', waiting, 'on');
          await command(players[other], 'next', seen[other]);
          states = await getBoth();
          assert.equal(states[nextChooser].stage, 'choose');
          assert.equal(states[other].round, 1);
          assert.equal(states[other].ready, false);
        } else {
          states = await Promise.all(players.map((player, index) => command(player, 'next', seen[index])));
        }
        if (position === 14) {
          assert(states.every(state => state.phase === 'start' && state.card === null));
          states = await Promise.all(players.map((player, index) => command(player, 'open', states[index])));
        }
      }
      if (round < 5) {
        assert.deepEqual(difficulty, [1, 2, 3]);
        assert(played.slice(-3).some(base => questions.some(row => row.Basis_ID === base.Statistik_ID)));
        assert(states.every(state => state.phase === 'board' && state.card === null));
        if (round === 1) continue;
        if (round === 4) {
          states[0] = await command(players[0], 'ready', states[0], 'on');
          assert.equal(states[0].phase, 'start');
          const [, delayed] = await getBoth();
          assert.equal(delayed.round, 4);
          assert.equal(delayed.boardAction, 'finale');
          states[1] = await command(players[1], 'ready', delayed, 'on');
        } else {
          const racing = await Promise.all(players.map((player, index) => command(player, 'ready', states[index], 'on')));
          assert(racing.some(state => state.round === round + 1));
        }
        states = await getBoth();
      }
    }

    assert.equal(new Set(played.slice(12, 14).map(card => card.Kategorie)).size, 2);
    assert(played.slice(12, 14).every(card => !played.slice(0, 12).some(base => base.Kategorie === card.Kategorie)));
    assert(priorGoldenBase);
    states = await getBoth();
    assert(states.every(state => state.stage === 'finished'));
    assert.equal(states[0].ownScore.points, match === 1 ? 16 : 15);
    assert.equal(states[1].ownScore.points, match === 1 ? 16 : 14);
    assert.equal(states[0].ownScore.wrong, match === 1 ? 0 : 1);
    assert.equal(states[1].ownScore.timeouts, match === 1 ? 0 : 1);
    assert.equal(states[0].rankPoints, registered && match === 2 ? 10 : 0);
    assert.equal(states[1].rankPoints, 0);
    const recap = await command(players[0], 'recap', states[0]);
    assert.equal(recap.recap.length, 15);
    assert.equal(recap.recap[14].basePosition, priorGoldenBase);
    assert.equal(recap.recap[0].otherAnswer, recap.recap[0].correct);
    assert.equal(recap.recap[0].otherOutcome, 'correct');
    assert.equal(recap.recap[1].otherOutcome, match === 1 ? 'correct' : 'timeout');

    if (match === 1) {
      for (const fixture of played) previous.add(fixture.Statistik_ID);
      const offer = await command(players[0], 'rematch', states[0], 'on');
      assert.equal(offer.stage, 'finished');
      const withdrawn = await command(players[0], 'rematch', offer, 'off');
      assert.equal(withdrawn.rematch, false);
      const asked = await command(players[0], 'rematch', withdrawn, 'on');
      assert.equal(asked.duel, 1);
      const accepted = await command(players[1], 'rematch', states[1], 'on');
      assert.equal(accepted.duel, 2);
      assert.equal(accepted.stage, 'choose');
      assert.equal(accepted.chooser, 3 - starters[0]);
    }
  }

  const secondRoom = await rpc(alice.instance, 'create', { ...create, p_value: String(Date.now()) });
  assert.notEqual(secondRoom.state.room, host.room);
  const reopened = await rpc(alice.instance, 'join', { p_value: host.code });
  assert.equal(reopened.state.room, host.room);
  assert.equal((await rpc(alice.instance, 'resume')).state.room, host.room);
  const closed = await command(alice.instance, 'leave', secondRoom.state);
  assert.equal(closed.stage, 'closed');
  assert.equal(closed.closedBy, 1);
  assert.equal((await rpc(bob.instance, 'join', { ...join, p_value: closed.code, p_name: 'Guest' })).error, 'room');
  assert.equal((await rpc(alice.instance, 'resume')).state.room, host.room);

  const active = (await rpc(alice.instance, 'create', { ...create, p_value: String(Date.now()) })).state;
  const secondGuest = (await rpc(bob.instance, 'join', { ...sameJoin, p_value: active.code })).state;
  const first = secondGuest.chooser - 1;
  const choosing = (await rpc(players[first], 'state', { p_room: active.room })).state;
  await command(players[first], 'choose', choosing, choosing.topics[0].id);
  const guestStart = (await rpc(bob.instance, 'state', { p_room: active.room })).state;
  const guestQuestion = await command(bob.instance, 'open', guestStart);
  assert.equal(guestQuestion.phase, 'question');
  const stopped = await command(bob.instance, 'leave', guestQuestion);
  const poll = await rpc(alice.instance, 'state', { p_room: active.room });
  assert.equal(stopped.stage, 'closed');
  assert.equal(poll.state.stage, 'closed');
  assert.equal(poll.state.closedBy, 2);
  assert.equal(poll.state.card, null);
  if (registered) {
    const leaderboard = await alice.instance.rpc('game_leaderboard');
    assert.ifError(leaderboard.error);
    assert.equal(leaderboard.data.own.points, 10);
  }

  console.log('Passed: two complete duels, independent readiness, 16-point draw, timeout, protected answers, resume, recap, rematch and closing the room.');
}

await main();
