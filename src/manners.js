// Manners: where a guest standing still turns to, and what they look at. A guest who opens a door or searches a drawer
// turns to it; two guests who meet face each other; guests sharing a room stand as people talking do; everyone glances
// at whoever is walking past; a guest alone turns a little toward the player once they have arrived, so their face shows,
// and looks about now and then.
//
// Pictures only: nothing here is read by a rule, sent to anyone or kept. It goes by what everyone at the table can see (who
// stands where, who is walking, the public meeting), and every guest behaves the same whoever they secretly are, so it
// gives nothing away. No three.js in here: it sets each mover's `facing` (src/player.js turns them) and asks each
// figure to look (src/render/characterView.js `look`).
import { wrapAngle } from './smooth.js';
import { reducedMotion } from './motion.js';

const TURN_AGAIN = 0.45;      // a guest facing company turns again only when the company has moved this far round (rad)
const SEE = 7.5;              // how far a glance goes (m): about a room
const THREE_QUARTER = 0.5;    // alone: this far off facing the player squarely (rad), to one side or the other by seat

export function createManners() {
  const guests = [];          // per seat: { pin: { x, z, left } | null, wasWalking, glance: { yaw, left, wait }, rest }
  const of = i => (guests[i] ||= { pin: null, moved: false, glance: { yaw: 0, left: 0, wait: 2 + i * 1.3 }, near: '' });
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  return {
    // Something this guest does: they turn to the point (x, z) and look at it for `secs`.
    attend(i, x, z, secs = 1.6) { of(i).pin = { x, z, left: secs }; },
    // A new table: everything forgotten.
    reset() { guests.length = 0; },

    // Every frame. `yaw`: which way the view looks from (the camera's turn). `meeting`: the seats of the public meeting under way.
    update(dt, { players, escaped, movers, figures, yaw, meeting = null }) {
      const calm = reducedMotion();
      const here = i => players[i] && players[i].alive && !escaped?.has(players[i].id);
      for (let i = 0; i < movers.length; i++) {
        const m = movers[i], g = of(i), fig = figures[i];
        if (!m || !fig || !here(i)) { m && (m.facing = null); fig?.look?.(null); continue; }
        if (g.pin && (g.pin.left -= dt) <= 0) g.pin = null;
        const moving = m.walking || m.path.length > 0;
        if (moving) {
          // (walking: the head leads a turn a little)
          g.moved = true; g.near = ''; g.pin = null;
          fig.look(Math.max(-0.5, Math.min(0.5, m.turning * 0.07)), 0.05);
          continue;
        }
        // Who else is about: the guests in the same room, and the nearest one on the move anywhere in sight.
        const room = players[i].currentRoom;
        let sx = 0, sz = 0, n = 0, walker = null, wd = SEE, close = null, cd = Infinity;
        for (let j = 0; j < movers.length; j++) {
          if (j === i || !movers[j] || !here(j)) continue;
          const o = movers[j], d = Math.hypot(o.x - m.x, o.z - m.z);
          if ((o.walking || o.path.length) && d < wd) { wd = d; walker = o; }
          else if (players[j].currentRoom === room) { sx += o.x; sz += o.z; n++; if (d < cd) { cd = d; close = o; } }
        }
        const partner = meeting && meeting.length > 1 && meeting.includes(i) ? movers[meeting.find(s => s !== i)] : null;
        const toward = (x, z) => Math.atan2(x - m.x, z - m.z);

        // The body
        if (g.pin) m.facing = toward(g.pin.x, g.pin.z);
        else if (partner && Math.hypot(partner.x - m.x, partner.z - m.z) > 0.1) m.facing = toward(partner.x, partner.z);
        else if (n) {
          const want = toward(sx / n, sz / n);
          if (g.near !== 'company' || m.facing == null || Math.abs(wrapAngle(want - m.facing)) > TURN_AGAIN) m.facing = want;
          g.near = 'company';
        } else if (g.near !== 'alone') {
          // (alone: worked out once, on arriving or when the company leaves; turning the view later does not turn the guest)
          g.near = 'alone';
          if (g.moved) m.facing = wrapAngle(yaw + (i % 2 ? THREE_QUARTER : -THREE_QUARTER));
        }

        // The eyes
        const seen = g.pin || partner || walker || close;
        if (seen) { fig.look(wrapAngle(toward(seen.x, seen.z) - m.heading), g.pin ? 0.18 : 0); continue; }
        if (calm) { fig.look(0); continue; }
        const q = g.glance;
        if (q.left > 0) { q.left -= dt; fig.look(q.yaw); }
        else {
          fig.look(0);
          if ((q.wait -= dt) <= 0) { q.wait = 3 + rnd() * 5; q.left = 0.9 + rnd() * 1.4; q.yaw = (rnd() < 0.5 ? -1 : 1) * (0.25 + rnd() * 0.4); }
        }
      }
    },
  };
}
