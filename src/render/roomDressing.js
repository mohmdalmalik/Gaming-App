// Dress a room's greybox shell with its baked model. Driven entirely by data:
//   • src/data/dressing.js — which baked model, light maps and exposure each room has, and (the lobby) where the
//     lamp lights sit
//   • the room data (src/data/hotel.js) — the colliding furniture footprints, which stay the game's collision
//
// Only rooms present in `roomDressings` are touched; any other room stays greybox. The swap preserves the game
// completely: collision comes from the same furniture data, and the walls keep working with the cutaway.
// (Until 14 Oct 2026 this file could also dress a room from the Kenney furniture and building pieces, with a
// loader in src/render/models.js; every room is baked now, so that path and those files were removed.)
//
// Loading is async; a room whose model does not come keeps its greybox, with a warning, and is asked for again.
import { roomDressings } from '../data/dressing.js';
import { dressBaked, dressBakedTile } from './bakedRoom.js';

async function dressOne(view, floor, cfg, spec, again = false) {
  // Only baked rooms exist (src/data/dressing.js); a spec of any other style leaves the room as it is.
  if (spec.style !== 'baked') throw new Error(`no way to dress style "${spec.style}"`);

  // Hide the greybox floor and furniture boxes while the model is on its way (the loader hides everything once it is in);
  // if it does not come, the whole greybox stands again, never half a room. (Asked for `again`: it stands meanwhile, so
  // the room does not blink with every try.)
  const standIn = again ? [] : [view.floorMesh, ...view.furniture.map(f => f.mesh)].filter(m => m?.visible);
  for (const m of standIn) m.visible = false;

  // A baked room: one model built and lit offline replaces the shell, the furniture and the decoration.
  // A tile (every room but the lobby) comes with its own light maps; the lobby also has lamp lights, which
  // still apply (they light the guests).
  try { await (spec.tile ? dressBakedTile : dressBaked)(view, spec, cfg); }
  catch (e) { for (const m of standIn) m.visible = true; throw e; }
  if (!spec.tile) applyLampLights(view, spec);
}

// Lamp lights: drop the chosen mood-light points down to lamp height and warm them, so the lamps
// read as the light source. Index 0 (the ceiling fill) is left as-is.
function applyLampLights(view, spec) {
  if (spec.lampLights) {
    for (const idx of spec.lampLights.indices) {
      const L = view.lights[idx];
      if (!L) continue;
      L.pos.y = spec.lampLights.height;
      L.color.set(spec.lampLights.color);
      L.base *= spec.lampLights.intensityScale;
    }
  }
}

// Dress one room view if it has an entry in `roomDressings` (rooms are dressed as they appear;
// the lobby again at every new match). Resolves once its pieces are in place: true; false if it has none or they did not
// come (the connection dropped just then): logged, not thrown, and the room keeps its greybox. Then it is asked for again,
// after 2 seconds, 4, 8 and so on (at most 30), and at once when the device is back online, for as long as `standing()`
// says the room is still there; `onLate()` once it has come after all.
export async function dressRoom(view, floor, cfg, { standing = () => false, onLate = () => {} } = {}) {
  const spec = roomDressings[view.room.id];
  if (!spec) return false;
  try { await dressOne(view, floor, cfg, spec); return true; }
  catch (e) { console.warn(`dressing: room "${view.room.id}" failed:`, e.message); }
  const later = wait => {
    const again = () => {
      clearTimeout(timer); window.removeEventListener('online', again);
      if (standing()) dressOne(view, floor, cfg, spec, true).then(onLate, () => later(Math.min(30000, wait * 2)));
    };
    const timer = setTimeout(again, wait);
    window.addEventListener('online', again);
  };
  later(2000);
  return false;
}
