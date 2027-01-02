import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const url = 'http://127.0.0.1:55421';
const key = process.env.SHIA_QUIZ_LOCAL_KEY;
assert(key, 'Set SHIA_QUIZ_LOCAL_KEY to the local public key.');
const runId = randomUUID().slice(0, 6);

function client() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function register(label, instance = client()) {
  const name = `${label} ${runId}`;
  const email = `rank-${label.toLowerCase()}-${runId}@example.com`;
  const password = randomUUID();
  const { data: { session }, error } = await instance.auth.signUp({
    email, password, options: { data: { display_name: name } },
  });
  assert.ifError(error);
  assert(session, 'The local fixture must allow sign-up without a confirmation email.');
  assert.ifError((await instance.auth.signOut()).error);
  assert.ifError((await instance.auth.signInWithPassword({ email, password })).error);
  const profile = await instance.rpc('game_player_profile');
  assert.ifError(profile.error);
  assert.equal(profile.data, name);
  return { instance, name };
}

async function guest() {
  const instance = client();
  const signIn = await instance.auth.signInAnonymously();
  assert.ifError(signIn.error);
  assert.equal(signIn.data.user.is_anonymous, true);
  return { instance, name: `Gast ${runId}` };
}

async function request(player, action, params = {}) {
  const { data, error } = await player.instance.rpc('ranked_imposter', { p_action: action, ...params });
  assert.ifError(error);
  return data;
}

async function state(player, action, params) {
  const reply = await request(player, action, params);
  assert(reply.state, JSON.stringify(reply));
  return reply.state;
}

function move(player, action, view, params = {}) {
  return state(player, action, { p_room: view.id, p_version: view.version, ...params });
}

async function leaderboard(instance) {
  const { data, error } = await instance.rpc('game_leaderboard');
  assert.ifError(error);
  return data;
}

async function room(members, settings = {}) {
  const host = members[0];
  const lobby = await state(host, 'create', { p_name: host.name });
  const retry = await state(host, 'create', { p_name: host.name });
  assert.equal(retry.id, lobby.id);
  for (const player of members.slice(1)) {
    await state(player, 'join', { p_name: player.name, p_value: lobby.code });
  }
  await move(host, 'start', lobby, settings);
  const read = () => Promise.all(members.map(player => state(player, 'state', { p_room: lobby.id })));
  const views = await read();
  assert(views.every(view => view.stage === 'clues'));
  assert(views.every(view => view.players.every(player => player.spy === null)));
  assert(views.every(view => view.spy ? view.word === null : typeof view.word === 'string'));
  assert.equal(views[0].players[0].name, host.name);
  return { views, read };
}

const alice = await register('Alina');
const bob = await register('Bob');
const carol = await register('Carla');
const anonymous = await guest();
const players = [alice, bob, carol, anonymous];
const outsider = await guest();
assert((await client().rpc('ranked_imposter', { p_action: 'resume' })).error);
assert((await alice.instance.schema('game_results').from('credits').insert({ points: 10 })).error);

const first = await room(players);
assert.equal((await request(outsider, 'state', { p_room: first.views[0].id })).error, 'room');
assert.equal((await move(bob, 'begin_vote', first.views[1])).stage, 'clues');
await move(alice, 'begin_vote', first.views[0]);
const round = await first.read();
assert.equal((await request(alice, 'vote', {
  p_room: round[0].id, p_version: round[0].version, p_value: String(round[0].seat),
})).error, 'vote');
const spy = round.find(view => view.spy);
const target = view => String(view.spy ? round.find(other => !other.spy).seat : spy.seat);
const vote = (view, index) => move(players[index], 'vote', view, { p_value: target(view) });

const late = await register('Spaet');
assert.equal((await request(late, 'join', { p_value: round[0].code })).error, 'room');
assert.equal((await leaderboard(late.instance)).own.points, 0);

// Everyone votes, while an identical request races the decisive vote.
await Promise.all([...round.map(vote), vote(round[3], 3)]);
const finished = await first.read();
assert(finished.every(view => view.stage === 'finished' && view.winner === 'group'));
for (const [index, player] of players.entries()) {
  const expected = player !== anonymous && !finished[index].spy ? 10 : 0;
  assert.equal(finished[index].rankPoints, expected);
  await vote(round[index], index);
  const ranking = await leaderboard(player.instance);
  assert.equal(ranking.own?.points ?? 0, expected);
  if (expected) assert.equal(ranking.own.rank, ranking.rows.find(row => row.own).rank);
}
const publicRanking = await leaderboard(client());
assert.equal(publicRanking.own, null);
assert(publicRanking.rows.every(row => !row.own && !Object.hasOwn(row, 'user_id')));
for (let index = 1; index < publicRanking.rows.length; index++) {
  const [previous, row] = publicRanking.rows.slice(index - 1, index + 1);
  assert(previous.points >= row.points);
  if (previous.points === row.points) assert.equal(previous.rank, row.rank);
}

// Each account in a multi-person imposter team earns a full credit, including
// an eliminated teammate. A tied vote does not eliminate anyone.
const dan = await register('Dani');
const eve = await register('Eva');
const teamPlayers = [alice, bob, carol, dan, eve];
const team = await room(teamPlayers, { p_spies: 2 });
const before = await Promise.all(teamPlayers.map(async player => (await leaderboard(player.instance)).own.points));
await move(alice, 'begin_vote', team.views[0]);
const tied = await team.read();
await Promise.all(tied.map((view, index) =>
  move(teamPlayers[index], 'vote', view, { p_value: String(tied[(index + 1) % tied.length].seat) })));
const next = await team.read();
assert(next.every(view => view.stage === 'tied' && view.alive));
await move(alice, 'next_clues', next[0]);
const votedOutSpy = next.find(view => view.spy).seat;
const eliminated = [votedOutSpy, ...next.filter(view => !view.spy).slice(0, 2).map(view => view.seat)];
for (const seat of eliminated) {
  const clues = await team.read();
  await move(alice, 'begin_vote', clues[0]);
  const teamVote = await team.read();
  const alternate = teamVote.find(view => view.alive && view.seat !== seat).seat;
  await Promise.all(teamVote.flatMap((view, index) => view.alive ? [
    move(teamPlayers[index], 'vote', view, { p_value: String(view.seat === seat ? alternate : seat) }),
  ] : []));
  const reveal = await team.read();
  if (reveal[0].stage === 'out') {
    assert.equal(reveal[0].players.find(player => player.seat === seat).spy, seat === votedOutSpy);
    await move(alice, 'next_clues', reveal[0]);
  }
}
const teamResult = await team.read();
for (const [index, player] of teamPlayers.entries()) {
  const expected = teamResult[index].spy ? 10 : 0;
  assert.equal(teamResult[index].winner, 'spies');
  assert.equal(teamResult[index].rankPoints, expected);
  assert.equal((await leaderboard(player.instance)).own.points, before[index] + expected);
}

const aborted = await room([dan, eve, anonymous]);
const balance = (await leaderboard(dan.instance)).own.points;
await move(dan, 'abort', aborted.views[0]);
assert((await aborted.read()).every(view => view.stage === 'aborted' && view.rankPoints === 0));
assert.equal((await leaderboard(dan.instance)).own.points, balance);
assert.equal((await leaderboard((await register('EhemaligerGast', anonymous.instance)).instance)).own.points, 0);

const guessPlayers = [carol, dan, eve];
const guessRoom = await room(guessPlayers, { p_last_chance: true });
await move(carol, 'begin_vote', guessRoom.views[0]);
const guessVote = await guessRoom.read();
const guesser = guessVote.findIndex(view => view.spy);
const groupView = guessVote.find(view => !view.spy);
await Promise.all(guessVote.map((view, index) => move(guessPlayers[index], 'vote', view, {
  p_value: String(view.spy ? groupView.seat : guessVote[guesser].seat),
})));
const guessStage = await guessRoom.read();
assert(guessStage.every(view => view.stage === 'guess'));
const spectator = guessStage.findIndex(view => !view.spy);
assert.equal((await move(guessPlayers[spectator], 'guess', guessStage[spectator], { p_value: groupView.word })).stage, 'guess');
const result = await move(guessPlayers[guesser], 'guess', guessStage[guesser], { p_value: groupView.word.toUpperCase() });
assert.equal(result.winner, 'spies');
assert.equal(result.rankPoints, 10);

console.log('Passed: registration and login, guest, two winning teams, frozen membership, secret roles, tied votes and ranks, replay, abort, and server-checked final guess.');
