// How a guest moves (src/player.js, src/smooth.js), in Node, no browser: node tests/motion-check.mjs
// Real walks through many random hotels, stepped at several frame rates and speeds. What must hold however a walk
// looks: it takes the time it always took (distance / speed), stays on free floor, goes through exactly the rooms
// that were planned and ends exactly on its spot. And what makes it look like walking: no jump in speed from one frame to
// the next, no sliding sideways, turns that are quick but never a snap.
import { config } from '../src/config.js';
import { hotel } from '../src/data/hotel.js';
import { createHotel, resetHotel, openFrontierDoor, openDoors, roomAt } from '../src/game/hotel.js';
import { buildAllowed, planRoomMove } from '../src/game/moves.js';
import { buildGrid } from '../src/game/grid.js';
import { makeRng } from '../src/game/cards.js';
import { createPlayer } from '../src/player.js';
import { damp, dampAngle, wrapAngle } from '../src/smooth.js';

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

console.log(failures ? `\n${failures} FAILED` : '\nALL MOTION CHECKS PASSED');
process.exit(failures ? 1 : 0);
