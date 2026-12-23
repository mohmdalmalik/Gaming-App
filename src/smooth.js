// Smooth following: a value that eases to its target with no jolt at either end (it speeds up and slows down, where a
// plain "move a share of the way each frame" starts at full speed). A critically damped spring, the standard game
// formula: from rest it never overshoots a still target, one that moves back meets it softly, and the result does not
// depend on the frame rate. Pure numbers.
//
//   damp(value, target, state, time, dt, maxSpeed)   the next value; `state.v` keeps its speed between calls;
//                                                     `time`: roughly how long it takes to get there (s)
//   dampAngle(...)                                    the same for an angle (radians), the short way round
//   wrapAngle(a)                                      the angle in -PI..PI

export function wrapAngle(a) {
  a = (a + Math.PI) % (2 * Math.PI);
  return (a < 0 ? a + 2 * Math.PI : a) - Math.PI;
}

export function damp(value, target, state, time, dt, maxSpeed = Infinity) {
  if (!(dt > 0)) return value;
  const omega = 2 / Math.max(1e-4, time), x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const limit = maxSpeed * time;
  const gap = Math.min(limit, Math.max(-limit, value - target));
  const goal = value - gap;
  const push = (state.v + omega * gap) * dt;
  state.v = (state.v - omega * push) * decay;
  return goal + (gap + push) * decay;
}

export function dampAngle(value, target, state, time, dt, maxSpeed = Infinity) {
  return wrapAngle(damp(value, value + wrapAngle(target - value), state, time, dt, maxSpeed));
}
