// How a guest moves (src/player.js, src/smooth.js), what they do when something happens (src/stageCues.js) and where they
// look (src/manners.js), and how the view moves (src/camera.js), in Node, no browser:
//   node tests/motion-check.mjs
// Real walks through many random hotels, stepped at several frame rates and speeds. What must hold however a walk
// looks: it takes the time it always took (distance / speed), stays on free floor, goes through exactly the rooms
// that were planned and ends exactly on its spot. And what makes it look like walking: no jump in speed from one frame to
// the next, no sliding sideways, turns that are quick but never a snap.
import { register } from 'node:module';
import fs from 'node:fs';
import { config } from '../src/config.js';
import { hotel } from '../src/data/hotel.js';
import { createHotel, resetHotel, openFrontierDoor, openDoors, roomAt } from '../src/game/hotel.js';
import { buildAllowed, planRoomMove } from '../src/game/moves.js';
import { buildGrid } from '../src/game/grid.js';
import { makeRng } from '../src/game/cards.js';
import { searchSpotOf } from '../src/game/hotel.js';
import * as S from '../src/game/state.js';
import { applyMode } from '../src/data/rules.js';
import { roster } from '../src/data/characters.js';
import { createBotTable } from '../src/bots/index.js';
import { rollProfiles } from '../src/bots/profiles.js';
import { playOut } from '../src/bots/autoplay.js';
import { createStageCues } from '../src/stageCues.js';
import { createPlayer } from '../src/player.js';
import { damp, dampAngle, wrapAngle } from '../src/smooth.js';

// (the device's Reduce Motion setting, as src/motion.js asks for it when it is first loaded: before the files that use it)
let calm = false;
globalThis.window = { matchMedia: () => ({ get matches() { return calm; } }) };
const { createManners } = await import('../src/manners.js');

let failures = 0;
const check = (cond, msg) => { console.log((cond ? '  ok   ' : '  FAIL ') + msg); if (!cond) failures++; };
const deg = r => r * 180 / Math.PI;
const length = pts => pts.reduce((n, q, i) => n + (i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
const cfgAt = speed => ({ ...config, player: { ...config.player, speed } });

console.log('smooth following');
{
  const run = (dt, time = 0.3) => { const s = { v: 0 }; let v = 0, over = false, fastest = 0, first = 0; for (let t = 0; t < 3; t += dt) { const n = damp(v, 10, s, time, dt); if (n > 10 + 1e-9) over = true; if (!first) first = (n - v) / dt; fastest = Math.max(fastest, (n - v) / dt); v = n; } return { v, over, fastest, first }; };
  const a = run(1 / 60), b = run(1 / 20);
  check(Math.abs(a.v - 10) < 1e-3 && Math.abs(b.v - 10) < 1e-3 && !a.over && !b.over, 'a value reaches its target and never overshoots, at 60 or 20 frames a second');
  check(a.first < a.fastest * 0.45, `it eases in: its first step is ${Math.round(100 * a.first / a.fastest)}% of its quickest`);
  const s = { v: 0 }; let h = wrapAngle(3.0), travelled = 0;
  for (let i = 0; i < 120; i++) { const n = dampAngle(h, -3.0, s, 0.1, 1 / 60, 14); travelled += Math.abs(wrapAngle(n - h)); h = n; }
  check(Math.abs(wrapAngle(h + 3.0)) < 1e-3 && travelled < 0.4, `an angle turns the short way round (${deg(travelled).toFixed(0)}°, not ${deg(6).toFixed(0)}°)`);
  check([0, 3.5, -3.5, 9, -20].every(x => Math.abs(Math.sin(wrapAngle(x)) - Math.sin(x)) < 1e-9 && Math.abs(wrapAngle(x)) <= Math.PI + 1e-9), 'wrapAngle keeps an angle within half a turn either way');
}

// Every walk from every room of a grown hotel to every other the plan allows.
function hotels(seeds, rooms) {
  const out = [];
  for (let seed = 1; seed <= seeds; seed++) {
    const floor = createHotel(hotel, config);
    resetHotel(floor, seed);
    const rng = makeRng(seed * 77 + 5);
    for (let k = 0; k < rooms; k++) {
      const doors = openDoors(floor).filter(d => !d.jammed);
      if (!doors.length) break;
      openFrontierDoor(floor, doors[Math.floor(rng() * doors.length)].id);
    }
    out.push({ seed, floor, grid: buildGrid(floor, config) });
  }
  return out;
}
const stateFor = (floor, room) => {
  const p = { id: 'g0', index: 0, alive: true, currentRoom: room, actionPoints: 99, hand: [] };
  return { finished: false, players: [p], discovered: new Set(floor.roomList.map(r => r.id)), lockedRooms: new Set(), barricades: new Map(), openLocks: new Map(), escaped: new Set(), activeIndex: 0 };
};

console.log('\nwalks through random hotels');
const boards = hotels(22, 12);
const walks = [];
for (const { seed, floor, grid } of boards) {
  for (const a of floor.roomList) {
    const state = stateFor(floor, a.id), player = state.players[0];
    const allowed = buildAllowed(state, floor, grid);
    for (const b of floor.roomList) {
      if (a === b) continue;
      const plan = planRoomMove(state, floor, grid, config, player, a.center, b.id, id => floor.rooms.get(id).center, allowed);
      if (plan.ok) walks.push({ seed, floor, grid, from: a.center, plan });
    }
  }
}
check(walks.length > 2500, `${walks.length} walks planned in ${boards.length} hotels`);

const NOM = config.player.speed;
const seen = { time: [], jump: 0, slip: 0, offFloor: 0, wrongRooms: 0, end: 0, spinMax: 0, why: '' };
const step = (i, speed, dt, scale = 1) => {
  const { floor, grid, from, plan, seed } = walks[i];
  const m = createPlayer(cfgAt(speed), from);
  m.speedScale = scale;
  m.heading = wrapAngle((i * 2.399) % (2 * Math.PI));            // set off facing any way at all
  m.setPath(plan.waypoints);
  const L = length(plan.waypoints), rooms = [roomAt(floor, m.x, m.z)];
  let t = 0, last = 0, h0 = m.heading, jump = 0, slip = 0, spin = 0, off = 0, x = m.x, z = m.z;
  for (let k = 0; k < 20000 && (m.walking || m.path.length); k++) {
    m.update(dt); t += dt;
    const v = m.pace, moved = Math.hypot(m.x - x, m.z - z);
    if (m.path.length) jump = Math.max(jump, Math.abs(v - last)); last = v;
    if (moved / dt > 0.4 * speed * scale) slip = Math.max(slip, Math.abs(wrapAngle(Math.atan2(m.x - x, m.z - z) - m.heading)));
    spin = Math.max(spin, Math.abs(wrapAngle(m.heading - h0)) / dt); h0 = m.heading; x = m.x; z = m.z;
    const c = grid.cellAt(m.x, m.z);
    if (c < 0 || !grid.walkable[c]) off++;
    const r = roomAt(floor, m.x, m.z); if (r && r !== rooms[rooms.length - 1]) rooms.push(r);
  }
  const end = plan.waypoints[plan.waypoints.length - 1];
  return { t, L, jump, slip, spin, off, rooms, planned: plan.rooms, miss: Math.hypot(m.x - end[0], m.z - end[1]), seed, over: m.walking || m.path.length > 0 };
};
{
  for (let i = 0; i < walks.length; i++) {
    const r = step(i, NOM, 1 / 60);
    seen.time.push(r.t / (r.L / NOM));
    seen.jump = Math.max(seen.jump, r.jump); seen.slip = Math.max(seen.slip, r.slip); seen.spinMax = Math.max(seen.spinMax, r.spin);
    if (r.off) { seen.offFloor++; seen.why ||= `seed ${r.seed}: ${r.planned.join('>')}`; }
    if (r.rooms.join() !== r.planned.join()) { seen.wrongRooms++; seen.why ||= `seed ${r.seed}: walked ${r.rooms.join('>')} for ${r.planned.join('>')}`; }
    if (r.miss > 1e-6 || r.over) seen.end++;
  }
  const lo = Math.min(...seen.time), hi = Math.max(...seen.time), mean = seen.time.reduce((a, b) => a + b, 0) / seen.time.length;
  check(seen.end === 0, 'every walk ends exactly on its spot');
  check(seen.wrongRooms === 0, `every walk goes through exactly the rooms planned, in order (${seen.why || 'all of them'})`);
  check(seen.offFloor === 0, `no rounded corner ever leaves the free floor (${seen.offFloor} walks did)`);
  check(lo > 0.93 && hi < 1.12 && Math.abs(mean - 1) < 0.03, `a walk takes the time it always took: ${(mean * 100).toFixed(1)}% of distance / speed on average (${(lo * 100).toFixed(0)}% to ${(hi * 100).toFixed(0)}%)`);
  check(seen.jump < 0.32, `the speed never jumps: at most ${seen.jump.toFixed(2)} m/s from one frame to the next (it was ${NOM} at once)`);
  check(deg(seen.slip) < 50, `a guest faces where they are going: at most ${deg(seen.slip).toFixed(0)}° off once they are moving (it was over 150°)`);
  check(seen.spinMax < config.player.turnMax + 0.5, `turning round is quick but never a snap (at most ${seen.spinMax.toFixed(1)} rad/s)`);
}

console.log('\nother speeds and frame rates');
for (const [speed, dt, scale, name] of [[NOM, 1 / 120, 1, '120 frames a second'], [NOM, 1 / 20, 1, '20 frames a second'], [NOM, 1 / 60, 1.45, 'a computer guest'], [NOM, 1 / 60, 1.45 * 1.4, 'the quickest computer guest'], [16, 0.05, 1, 'the tests\' speed 16'], [30, 0.05, 1, 'the tests\' speed 30']]) {
  let bad = 0, worst = 0, why = '';
  for (let i = 0; i < walks.length; i += 9) {
    const r = step(i, speed, dt, scale), want = r.L / (speed * scale);
    worst = Math.max(worst, r.t - want);
    if (r.miss > 1e-6 || r.over || r.rooms.at(-1) !== r.planned.at(-1) || (dt < 0.05 && r.rooms.join() !== r.planned.join()) || r.t > want * 1.08 + 0.35) { bad++; why ||= `${r.rooms.join('>')} in ${r.t.toFixed(2)} s for ${want.toFixed(2)} s`; }
  }
  check(!bad, `${name}: every walk arrives, at most ${worst.toFixed(2)} s longer than distance / speed${bad ? ` (${bad} did not: ${why})` : ''}`);
}

console.log('\nchanges on the way');
{
  const w = walks.find(x => length(x.plan.waypoints) > 12);
  const m = createPlayer(cfgAt(NOM), w.from);
  m.setPath(w.plan.waypoints);
  for (let k = 0; k < 80; k++) m.update(1 / 60);
  const at = [m.x, m.z], before = m.pace;
  m.setPath([at, w.plan.waypoints.at(-1)]);
  m.update(1 / 60);
  check(before > 2.5 && m.pace > before - 0.5, `a new path mid-walk is taken at a walk, not from a standstill (${before.toFixed(1)} → ${m.pace.toFixed(1)} m/s)`);
  m.halt();
  check(!m.walking && m.pace === 0 && !m.path.length && m.destination === null, 'halt stops at once and forgets the path');
  m.update(1 / 60); check(!m.walking && Math.hypot(m.x - at[0], m.z - at[1]) < 0.1, 'and stays stopped');
  m.setPath([[m.x, m.z]]); m.update(1 / 60);
  check(!m.walking && !m.path.length, 'a path to where they already stand is over at once');
  m.setPath([]); m.update(1 / 60); check(!m.walking && m.destination === null, 'so is an empty one');
  const cfg = cfgAt(NOM), q = createPlayer(cfg, w.from);
  q.setPath(w.plan.waypoints); for (let k = 0; k < 30; k++) q.update(1 / 60);
  cfg.player.speed = 16; let n = 0; while ((q.walking || q.path.length) && n < 5000) { q.update(1 / 60); n++; }
  const end = w.plan.waypoints.at(-1);
  check(n < 90 && Math.hypot(q.x - end[0], q.z - end[1]) < 1e-6, `the speed can change mid-walk (arrived ${n} frames later)`);
}

console.log('\nstanding still');
{
  const m = createPlayer(config, [0, 0]);
  m.settle(1 / 60); check(m.heading === 0, 'with nothing to face, a guest stays as they are');
  m.facing = 2.8; let worst = 0, h = 0, n = 0;
  while (Math.abs(wrapAngle(m.heading - 2.8)) > 1e-6 && n < 600) { m.settle(1 / 60); worst = Math.max(worst, Math.abs(wrapAngle(m.heading - h)) * 60); h = m.heading; n++; }
  check(n < 120 && worst < config.player.settleMax + 0.3, `with something to face, they turn to it in ${(n / 60).toFixed(1)} s, at most ${worst.toFixed(1)} rad/s`);
  m.setPath([[0, 0], [3, 0]]); m.update(1 / 60); const f = m.heading; m.settle(1 / 60);
  check(m.facing === null && m.heading === f, 'a walk lets go of what they faced, and turns by itself');
  m.reset(1, 2); check(m.heading === 0 && m.x === 1 && m.z === 2 && !m.path.length && m.pace === 0, 'reset puts them down facing the front');
}

// What the figures do when something happens, and where they look. Whole matches of computer guests on the real rules
// engine, every public event handed on as the game does it: the guest who does something turns to a real point in or beside
// their own room. And nothing here may depend on a secret: the players are handed over with everything but their place, their
// name tag and whether they live behind an alarm, so reading a role or a hand would throw.
console.log('\nwhat the figures do, over whole matches');
{
  const open = ['alive', 'id', 'index', 'currentRoom'];
  const guarded = (o, keys, what) => new Proxy(o, { get(t, k) { if (typeof k === 'string' && !keys.includes(k)) throw new Error(`${what}.${k} was read`); return t[k]; } });
  const floor = createHotel(hotel, config), kinds = {}, lost = [], plays = new Set();
  const doers = { open: e => [e.seat], unlock: e => [e.by], barricade: e => [e.by], search: e => [e.seat], switchboard: e => [e.by], infirmary: () => [], trade: e => [e.a, e.b], attack: e => [e.by, e.target] };
  let looks = 0, errors = [];
  for (let seed = 1; seed <= 16; seed++) {
    applyMode('match', 6);
    const state = S.createState(floor, roster.slice(0, 6), 900 + seed, { mode: 'match' });
    const rng = makeRng(seed * 7919 + 3), profiles = rollProfiles(6, rng);
    const table = createBotTable(state, floor, profiles.map((profile, index) => ({ index, profile })), seed);
    const placeOf = seat => { const [x, z] = floor.rooms.get(state.players[seat].currentRoom).center; return [x + Math.sin(seat), z + Math.cos(seat)]; };
    const publicState = { get events() { return state.events; }, players: state.players.map(p => guarded(p, open, 'player')) };
    let turned = [];
    const cues = createStageCues({ state: publicState, floor, spotOf: id => searchSpotOf(floor.rooms.get(id))?.center ?? null, placeOf,
      attend: (seat, x, z, secs) => turned.push({ seat, x, z, secs }), play: (seat, name) => plays.add(name), shake: () => {} });
    cues.update(true);
    // Manners, at the same table: where they stand, who has died, the public meeting.
    const manners = createManners(), movers = state.players.map((p, i) => createPlayer(config, placeOf(i)));
    const figures = movers.map(() => ({ look(yaw, dip = 0) { looks++; if (yaw != null && !(Number.isFinite(yaw) && Number.isFinite(dip))) errors.push(`looked at ${yaw}, ${dip}`); } }));
    // (as an event is announced: what it makes the figures do)
    const push = state.events.push;
    state.events.push = function (...more) {
      const n = push.apply(this, more);
      try { turned = []; cues.update(true); } catch (err) { errors.push(err.message); }
      for (const e of more) {
        if (!doers[e.type]) continue;
        kinds[e.type] = (kinds[e.type] || 0) + 1;
        for (const seat of doers[e.type](e)) {
          const at = turned.find(t => t.seat === seat), [cx, cz] = floor.rooms.get(state.players[seat].currentRoom).center;
          if (!at || !(Math.hypot(at.x - cx, at.z - cz) < 9) || !(at.secs > 0)) lost.push(`${e.type}: seat ${seat} ${at ? `turned to (${at.x}, ${at.z})` : 'did not turn'}`);
          else manners.attend(seat, at.x, at.z, at.secs);
        }
      }
      return n;
    };
    playOut(state, floor, table, { onTurn: () => {
      try {
        state.players.forEach((p, i) => { const [x, z] = placeOf(i); movers[i].x = x; movers[i].z = z; });
        for (let k = 0; k < 4; k++) { manners.update(0.4, { players: publicState.players, escaped: state.escaped, movers, figures, yaw: 0.8, meeting: k % 2 ? [state.activeIndex, (state.activeIndex + 1) % 6] : null }); movers.forEach(m => m.settle(0.05)); }
        if (movers.some(m => !Number.isFinite(m.heading))) errors.push('a guest has no heading');
      } catch (err) { errors.push(err.message); }
    } });
  }
  check(Object.keys(doers).every(k => kinds[k] > 0), `every kind of event that moves a figure happened (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')})`);
  check(!lost.length, `each time the guest turns to what they do, a point in or beside their room${lost.length ? `: ${lost.length} did not, e.g. ${[...new Set(lost)].slice(0, 3).join(' | ')}` : ''}`);
  const known = fs.readFileSync(new URL('../src/render/characterView.js', import.meta.url), 'utf8').match(/const GESTURES = \{([\s\S]*?)\n\};/)?.[1] || '';
  check(plays.size >= 6 && [...plays].every(n => new RegExp(`^  ${n}: \\{ secs:`, 'm').test(known)), `every gesture asked for exists (${[...plays].join(', ')})`);
  check(!errors.length && looks > 1000, `nothing but places, name tags and who is alive was read, and every look is a real direction (${looks} looks)${errors.length ? `: ${[...new Set(errors)].slice(0, 3).join(' | ')}` : ''}`);
}

// The camera, stepped at 60 frames a second. (The fast suites run without three.js, so the two small things the camera
// takes from it, a vector and an angle conversion, are stood in for here.)
console.log('\nthe camera');
{
  const three = `export class Vector3 { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    copy(v) { return this.set(v.x, v.y, v.z); } add(v) { return this.set(this.x + v.x, this.y + v.y, this.z + v.z); } multiplyScalar(k) { return this.set(this.x * k, this.y * k, this.z * k); } }
    export const MathUtils = { degToRad: d => d * Math.PI / 180, radToDeg: r => r * 180 / Math.PI, clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };`;
  const data = js => `data:text/javascript,${encodeURIComponent(js)}`;
  register(data(`export const resolve = (s, c, next) => (s === 'three' ? { url: ${JSON.stringify(data(three))}, shortCircuit: true } : next(s, c));`));
  const { createCameraRig } = await import('../src/camera.js');
  const { Vector3 } = await import(data(three));
  const Q = Math.PI / 2, c = config.camera, base = c.yawOffsetDeg * Math.PI / 180;
  const cam = { fov: c.fov, aspect: 1180 / 820, far: c.far, position: new Vector3(), lookAt(v) { this.at = [v.x, v.z]; }, updateMatrixWorld() {}, updateProjectionMatrix() {} };
  // Three rooms by three, the guest in the middle one.
  const rooms = []; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) rooms.push([i * 8 - 4, k * 8 - 4, i * 8 + 4, k * 8 + 4]);
  const make = () => { const r = createCameraRig(cam, config); r.setRooms(rooms); r.setFocus(0, 0, true); r.update(1 / 60); return r; };
  const turned = r => (r.yaw - base) / Q;
  const run = (r, secs, each = null) => { for (let k = 0; k < secs * 60; k++) { r.update(1 / 60); each?.(k); } };

  // The round buttons: a quarter turn, eased, and any number of quick presses still ends square on a corner.
  {
    const r = make(); let last = turned(r), worst = 0, over = false;
    r.rotate(1); run(r, 1.2, () => { const t = turned(r); worst = Math.max(worst, Math.abs(t - last)); over ||= t > 1 + 1e-9; last = t; });
    check(turned(r) === 1 && !over && worst < 0.12, `a quarter turn of the view: eased, no overshoot (at most ${(worst * 90).toFixed(1)}° in one frame)`);
    r.rotate(1); run(r, 0.1); r.rotate(1); run(r, 0.1); r.rotate(-1); run(r, 0.05); r.rotate(1); run(r, 1.5);
    check(Math.abs(turned(r) - 3) < 1e-9 && r.yawIndex === 3, 'four quick presses (three one way, one back) end exactly two corners further');
  }
  // Two fingers turned like a dial.
  {
    const r = make();
    r.touch(); for (let k = 0; k < 9; k++) r.twist(0.017);
    r.release(0); run(r, 1);
    check(turned(r) === 0, 'a pinch that is not quite straight turns nothing');
    const dial = deg => { r.touch(); for (let k = 0; k < Math.abs(deg); k++) { r.twist(Math.sign(deg) * Math.PI / 180); r.update(1 / 60); } const held = turned(r); r.release(0); run(r, 1.2); return held; };
    const held = dial(60);
    check(held > 0.45 && held < 0.67 && turned(r) === 1, `turned 60° like a dial, the hotel turns with the fingers (${(held * 90).toFixed(0)}°) and settles on the next corner`);
    dial(-60); check(turned(r) === 0, '...and back the other way');
    dial(24); check(turned(r) === 0, 'let go after a small turn, it falls back to where it was');
  }
  // A swipe glides on and stops by itself, a finger put down stops it, a drag put down does not glide.
  {
    const swipe = (r, v, pause = 0) => { let t = 1000; r.touch(); for (let k = 0; k < 8; k++) { r.drag(v / 60, 0, t); r.update(1 / 60); t += 1000 / 60; } r.release(t - 1000 / 60 + pause); return r.centre[0]; };
    const r = make(), from = swipe(r, 12); let before = from, back = false, fastest = 0;
    check(r.debug.gliding, 'a swipe glides on after the finger lifts');
    run(r, 3, () => { const x = r.centre[0]; back ||= x < before - 1e-9; fastest = Math.max(fastest, (x - before) * 60); before = x; });
    const far = r.centre[0] - from;
    check(!r.debug.gliding && !back && far > 1.5 && far < 5 && fastest < 13, `...${far.toFixed(1)} m further, slowing down to a stop, never quicker than the finger was`);
    const x = r.centre[0]; run(r, 2); check(r.centre[0] === x && !r.returning, 'and there it stays: it never drifts back to the guest');
    const q = make(); swipe(q, 12); run(q, 0.05); q.touch(); const at = q.centre[0]; run(q, 1);
    check(q.centre[0] === at, 'a finger put down stops it at once');
    const p = make(); const put = swipe(p, 12, 120); run(p, 1);
    check(p.centre[0] === put, 'a drag that comes to rest before the finger lifts stays exactly where it was put');
    const e = make(); for (let k = 0; k < 6; k++) { swipe(e, 90); run(e, 1.5); }
    const [ax] = e.aim; check(ax <= 12 + c.panMargin + 1e-6, `however hard it is swiped, the middle of the screen stays by the hotel (${ax.toFixed(1)} m; its edge is at 12 m)`);
    // (at the hardest swipe a finger can give, also on a device that drops to 30 frames a second)
    let slid = 0; for (const hz of [60, 30]) for (const v of [15, 34, 90]) { const h = make(); let top = swipe(h, v); for (let k = 0; k < 2 * hz; k++) { h.update(1 / hz); slid = Math.max(slid, top - h.centre[0]); top = Math.max(top, h.centre[0]); } }
    check(slid < 0.001, `it stops at the hotel's edge and does not come back off it (${(slid * 100).toFixed(1)} cm)`);
    calm = true; const s = make(); const down = swipe(s, 12); run(s, 1); calm = false;
    check(s.centre[0] === down, 'with Reduce Motion nothing glides on');
  }
  // Pinch: the floor under the point between the fingers stays under it, in and out, wherever they are.
  {
    // Where a point of the floor is on the screen (-1..1, up is +), for the camera as it stands.
    const seen = ([x, z]) => {
      const p = cam.position, f = [cam.at[0] - p.x, -p.y, cam.at[1] - p.z], n = Math.hypot(...f); f.forEach((v, i) => { f[i] = v / n; });
      const rl = Math.hypot(f[2], f[0]), right = [-f[2] / rl, 0, f[0] / rl], up = [right[1] * f[2] - right[2] * f[1], right[2] * f[0] - right[0] * f[2], right[0] * f[1] - right[1] * f[0]];
      const d = [x - p.x, -p.y, z - p.z], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], tan = Math.tan(c.fov * Math.PI / 360);
      return [dot(d, right) / dot(d, f) / tan / cam.aspect, dot(d, up) / dot(d, f) / tan];
    };
    // ...and the floor under a point of the screen, found by trying (so the check does not lean on the camera's own sums).
    const under = at => { let q = [...cam.at]; for (let k = 0; k < 60; k++) { const a = seen(q), b = seen([q[0] + 0.01, q[1]]), e = seen([q[0], q[1] + 0.01]), m = [(b[0] - a[0]) * 100, (e[0] - a[0]) * 100, (b[1] - a[1]) * 100, (e[1] - a[1]) * 100], det = m[0] * m[3] - m[1] * m[2], dx = at[0] - a[0], dy = at[1] - a[1]; q = [q[0] + (m[3] * dx - m[1] * dy) / det, q[1] + (m[0] * dy - m[2] * dx) / det]; } return q; };
    let worst = 0;
    for (const at of [[0.3, 0.2], [-0.4, -0.3], [0.05, 0.4]]) {
      const r = make(), spot = under(at);
      for (let k = 0; k < 12; k++) { r.zoomBy(1.04, at); r.update(1 / 60); const s = seen(spot); worst = Math.max(worst, Math.hypot((s[0] - at[0]) * 590, (s[1] - at[1]) * 410)); }
    }
    check(worst < 0.5, `a pinch zooms on the point between the fingers: the floor there moves at most ${worst.toFixed(2)} px`);
    const r = make(); r.zoomBy(100); r.update(1 / 60); const near = r.distance; r.zoomBy(0.0001); r.update(1 / 60);
    check(near === c.minDistance && r.distance === r.maxDistance, `from ${near} m out to the whole hotel (${r.maxDistance.toFixed(1)} m), and no further`);
    const w = make(); w.wheelBy(0.8); let last = w.distance, steps = 0; run(w, 1, () => { if (w.distance > last + 1e-9) steps++; last = w.distance; });
    check(Math.abs(w.distance - c.distance / 0.8) < 1e-6 && steps > 5, `a step of the wheel is eased over ${steps} frames and lands exactly`);
  }
  // Its own moves: following a walk, showing a room just opened, coming back to the guest.
  {
    const r = make(); let last = [...r.centre], v = 0, jump = 0;
    const follow = k => { const [x, z] = r.centre, n = Math.hypot(x - last[0], z - last[1]) * 60; jump = Math.max(jump, Math.abs(n - v)); v = n; last = [x, z]; };
    run(r, 4.5, k => { r.setFocus(Math.min(8, k * 3.2 / 60), 0); follow(k); });
    check(Math.abs(r.centre[0] - 8) < 0.02 && jump < 0.6, `it follows a guest without a jolt (its speed never changes by more than ${jump.toFixed(2)} m/s in a frame)`);
    r.showRooms([[4, -4, 12, 4], [4, 4, 12, 12]]); jump = 0; v = 0; last = [...r.centre]; let most = 0; const watch = k => { follow(k); most = Math.max(most, v); }; run(r, 0.25, watch); r.recentre(); run(r, 2.5, watch);
    check(!r.returning && Math.hypot(r.centre[0] - 8, r.centre[1]) < 0.02 && r.distance === c.distance && jump < most * 0.35, `called back half way to showing a room, it turns round smoothly and is home (no frame changes its speed by more than ${(100 * jump / most).toFixed(0)}% of its quickest)`);
    r.shake(); let off = 0; run(r, 0.5, () => { off = Math.max(off, Math.abs(cam.position.y - Math.sin(c.pitchDeg * Math.PI / 180) * c.distance)); });
    const still = cam.position.y; calm = true; r.shake(); let none = 0; run(r, 0.5, () => { none = Math.max(none, Math.abs(cam.position.y - still)); }); calm = false;
    check(off > 0.005 && off < 0.12 && none === 0, `a blow shakes the view a little (${(off * 100).toFixed(1)} cm), and not at all with Reduce Motion`);
    // The opening of a match: the view comes in from further out and settles exactly on the standard one.
    const place = () => [cam.position.x, cam.position.y, cam.position.z], apart = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    r.reset(); r.update(1 / 60); const std = place();
    r.arrive(); r.update(1 / 60); const first = apart(place(), std); let before = first, away = false, secs = 0;
    while (r.debug.arriving && secs < 10) { r.update(1 / 60); secs += 1 / 60; const n = apart(place(), std); away ||= n > before + 1e-9; before = n; }
    check(first > 6 && !away && secs > 1.5 && secs < 2.5 && apart(place(), std) < 1e-9 && r.distance === c.distance && turned(r) === 0,
      `a match opens with the view coming in from ${first.toFixed(0)} m away, always closer, and settling in ${secs.toFixed(1)} s`);
    r.arrive(); run(r, 0.2); r.touch(); let hurried = 0; while (r.debug.arriving && hurried < 10) { r.update(1 / 60); hurried += 1 / 60; }
    calm = true; r.arrive(); r.update(1 / 60); const none2 = apart(place(), std); calm = false;
    check(hurried < 0.5 && none2 < 1e-9, `a touch hurries it (${hurried.toFixed(1)} s), and with Reduce Motion there is none`);
    r.rotate(1); r.zoomBy(0.5); r.reset(); r.update(1 / 60);
    check(turned(r) === 0 && r.distance === c.distance && !r.returning && !r.debug.gliding, 'a new match starts from the standard view');
  }
}

console.log(failures ? `\n${failures} FAILED` : '\nALL MOTION CHECKS PASSED');
process.exit(failures ? 1 : 0);
