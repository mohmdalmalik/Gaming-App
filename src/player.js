// Movement of one character: follows a list of waypoints the way a person walks. They ease into the walk, round the
// corners, turn into where they are going, and brake onto the exact spot they were sent to. Pure numbers, no
// rendering (the walk animation lives in the character view, src/render/characterView.js).
//
// A walk takes the time it always took: distance / speed (config.player.speed x speedScale), within 0.2 s (the most for a
// guest who must first turn right round). The time spent easing in and braking is made up by a slightly quicker stride in
// between, so nothing that counts on a walk's length changes (the turn clock, the computer guests' pace, a Co-op table's
// walkMsPerRoom).
//
// Standing still, a guest turns (never jumps) to `facing` when something gives them one: src/manners.js.
import { dampAngle, wrapAngle } from './smooth.js';

const STEP = 1 / 120;        // the walk is worked out in steps no longer than this, so a slow frame walks the same line
const CURVE_POINTS = 6;      // a rounded corner is this many short straight pieces

// The line actually walked: the waypoints with their corners rounded, as points with the distance along it to each, and
// for each waypoint the distance at which it counts as passed. A corner is rounded inside the triangle its two sides
// make, never further than `radius` (or just under half a side) from it, so the line stays by the planned one.
export function layTrack(points, radius) {
  const pts = [];
  for (const q of points) { const l = pts[pts.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 1e-4) pts.push([q[0], q[1]]); }
  const line = [pts[0]], passed = [0];
  let length = 0;
  const at = [0];
  const add = (x, z) => { const l = line[line.length - 1]; length += Math.hypot(x - l[0], z - l[1]); line.push([x, z]); at.push(length); };
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (i === pts.length - 1) { add(p[0], p[1]); passed.push(length); break; }
    const a = pts[i - 1], b = pts[i + 1];
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(radius, la * 0.48, lb * 0.48);
    const ax = p[0] + (a[0] - p[0]) / la * r, az = p[1] + (a[1] - p[1]) / la * r;
    const bx = p[0] + (b[0] - p[0]) / lb * r, bz = p[1] + (b[1] - p[1]) / lb * r;
    add(ax, az);
    let mid = length;
    for (let k = 1; k <= CURVE_POINTS; k++) {
      const t = k / CURVE_POINTS, u = 1 - t;
      add(u * u * ax + 2 * u * t * p[0] + t * t * bx, u * u * az + 2 * u * t * p[1] + t * t * bz);
      if (k === CURVE_POINTS / 2) mid = length;
    }
    passed.push(mid);
  }
  return { line, at, length, passed };
}

export function createPlayer(cfg, start) {
  let track = null;      // the line being walked (layTrack), how far along it (s), and the piece of it that is on (seg)
  let s = 0, seg = 0;
  const spin = { v: 0 };  // how fast the guest is turning (rad/s)

  // The point `d` metres along the line, from piece `from` on.
  function pointAt(d, from) {
    const { line, at } = track;
    let i = from;
    while (i < at.length - 2 && at[i + 1] < d) i++;
    const span = at[i + 1] - at[i] || 1, t = Math.min(1, Math.max(0, (d - at[i]) / span));
    return { i, x: line[i][0] + (line[i + 1][0] - line[i][0]) * t, z: line[i][1] + (line[i + 1][1] - line[i][1]) * t };
  }

  const p = {
    x: start[0],
    z: start[1],
    heading: 0,        // radians; forward = (sin heading, cos heading)
    path: [],          // the waypoints not passed yet (empty: arrived)
    walking: false,
    destination: null,
    speedScale: 1,     // a computer guest walks a little quicker than the player (Settings: Bot speed)
    pace: 0,           // how fast they are walking right now (m/s): eases up from 0 and back down
    facing: null,      // standing still: the way to turn to (radians), or null to stay as they are

    get turning() { return spin.v; },

    setPath(points) {
      this.path = points.map(pt => [pt[0], pt[1]]);
      this.destination = this.path.length ? this.path[this.path.length - 1] : null;
      this.facing = null;
      track = null; s = 0; seg = 0;
      if (!this.path.length) return;
      const first = this.path[0];
      const from = Math.hypot(first[0] - this.x, first[1] - this.z) > 1e-3 ? [[this.x, this.z], ...this.path] : this.path;
      const t = layTrack(from, cfg.player.cornerRadius ?? 0);
      if (t.line.length > 1) track = t;
      else this.path = [];                                // (already there: nothing to walk)
    },
    stop() { this.path = []; this.destination = null; track = null; },
    // Fully halt: drop any queued path and clear the walking flag so the character view
    // stops animating a walk in place. Used when a turn is handed over mid-walk.
    halt() { this.stop(); this.walking = false; this.pace = 0; },
    reset(x, z) { this.x = x; this.z = z; this.heading = 0; this.facing = null; spin.v = 0; this.halt(); },

    update(dt) {
      if (!track) {
        this.walking = false;
        this.pace = 0;
        if (!this.path.length) this.destination = null;
        return false;
      }
      const c = cfg.player, L = track.length;
      const nominal = c.speed * (this.speedScale || 1);
      // The time this walk takes, the parts of it spent getting going and braking, and the speed in between.
      const T = L / nominal, up = Math.min(c.easeIn ?? 0, T * 0.32), down = Math.min(c.easeOut ?? 0, T * 0.38);
      const cruise = L / (T - (up + down) / 2);
      const gain = cruise / Math.max(up, 1e-3), brake = cruise / Math.max(down, 1e-3);
      const n = Math.max(1, Math.ceil(dt / STEP)), h = dt / n;
      for (let k = 0; k < n && track; k++) {
        const left = L - s;
        // Facing: a little way ahead along the line, so a turn starts before the corner does.
        const here = pointAt(s, seg), ahead = pointAt(Math.min(L, s + (c.lookAhead ?? 0.05)), here.i);
        const { line } = track, e = here.i;
        const wantHeading = Math.hypot(ahead.x - here.x, ahead.z - here.z) > 1e-3
          ? Math.atan2(ahead.x - here.x, ahead.z - here.z) : Math.atan2(line[e + 1][0] - line[e][0], line[e + 1][1] - line[e][1]);
        this.heading = dampAngle(this.heading, wantHeading, spin, c.turnTime ?? 0.1, h, c.turnMax ?? 14);
        // Speed: up to the cruise, down in time to stop on the spot; held back while still turning round to set off.
        const lined = Math.min(1, Math.max(0, (Math.cos(wrapAngle(wantHeading - this.heading)) - 0.1) / 0.75));
        const want = Math.min(cruise, Math.sqrt(2 * brake * left)) * (0.03 + 0.97 * lined);
        this.pace = want > this.pace ? Math.min(want, this.pace + gain * h) : Math.max(want, this.pace - brake * 2.5 * h);
        s += Math.max(this.pace, nominal * (left < 0.06 ? 0.12 : 0.01)) * h;      // (the last centimetres are never crawled)
        if (s >= L - 1e-6) {
          [this.x, this.z] = track.line[track.line.length - 1];
          this.path = [];
          track = null;
          break;
        }
        const now = pointAt(s, seg);
        seg = now.i; this.x = now.x; this.z = now.z;
      }
      if (track) {      // the waypoints passed drop off the list
        let gone = 0;
        while (gone < track.passed.length && track.passed[gone] <= s) gone++;
        const keep = Math.max(1, track.passed.length - gone);
        if (this.path.length > keep) this.path.splice(0, this.path.length - keep);
      }
      this.walking = true;
      return true;
    },

    // Standing still: turn smoothly to `facing`. (Every guest, every frame; a walk turns itself.)
    settle(dt) {
      if (track || this.walking) return;
      if (this.facing == null) { spin.v = 0; return; }
      this.heading = dampAngle(this.heading, this.facing, spin, cfg.player.settleTime ?? 0.2, dt, cfg.player.settleMax ?? 6);
      if (Math.abs(wrapAngle(this.facing - this.heading)) < 0.002 && Math.abs(spin.v) < 0.01) { this.heading = wrapAngle(this.facing); spin.v = 0; }
    },
  };
  return p;
}
