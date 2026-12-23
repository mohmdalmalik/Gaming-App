// The flicker of the two spooky corridors' light (Service Corridor, Back Stairs Passage: `flicker` in
// src/data/hotel.js), as plain functions of time so tests/flicker-check.mjs can measure it without a
// browser. Photosensitive viewers: the light steps `speed` times a second, never more than about 3 flashes
// a second of a large area (a flash: a pair of opposite changes of 10 % or more of the light), and with
// Reduce Motion (src/motion.js) it holds perfectly steady.
function hash(n) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// The room's light level now, between f.min and f.max (1 = normal light). `calm`: Reduce Motion is on:
// the middle of the range, the same at every moment.
export function flickerLevel(time, f, seed, calm = false) {
  if (calm) return (f.min + f.max) / 2;
  const step = Math.floor(time * f.speed) + Math.floor(seed * 100);
  const noise = hash(step);
  const slow = 0.5 + 0.5 * Math.sin(time * 2.3 + seed);
  return f.min + (f.max - f.min) * (0.65 * noise + 0.35 * slow);
}

// A room's bulb now: a corridor's flicker, else full. It holds steady while the room's lamps are still coming on (`lit`:
// seconds since they began to, below): their catches and the flicker together could be a flash too many.
export const bulbLevel = (time, lit, f, seed, calm = false) => (f ? flickerLevel(time, f, seed, calm || lit < LIGHTS_ON) : 1);

// A baked room's light is in its light map: the whole map is dimmed by the bulb, but never below this
// share of its light (0.45), so a flickering room still shows its shapes. 1 at level 1.
export const bakedScale = level => 0.45 + 0.55 * level;

// A room just discovered: its lamps come on a moment after it has begun to rise, as old bulbs do: a glimmer, a dip, then
// full. `t`: seconds since it began to rise. 0..1; one flash, well under the limit above. `calm` (Reduce Motion): it just
// brightens.
export const LIGHTS_ON = 1.15;
const BULB = [[0, 0.12], [0.2, 0.12], [0.3, 0.62], [0.42, 0.34], [0.62, 0.86], [0.75, 0.8], [LIGHTS_ON, 1]];
export function lightsOn(t, calm = false) {
  if (t >= LIGHTS_ON) return 1;
  if (calm) return 0.4 + 0.6 * Math.max(0, t) / LIGHTS_ON;
  let i = 0;
  while (t > BULB[i + 1][0]) i++;
  const [a, x] = BULB[i], [b, y] = BULB[i + 1], k = (t - a) / (b - a);
  return x + (y - x) * k * k * (3 - 2 * k);
}
