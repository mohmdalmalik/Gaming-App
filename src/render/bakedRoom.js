// A room built offline as ONE baked model (tools/lobby-pipeline/make_lobby.py), used for the
// starting room. Its soft light, ambient occlusion and furniture shadows are baked into a light
// texture, so the surfaces need no real-time lighting at all: every material is an unlit
// MeshBasicMaterial = albedo (vertex colour or texture) × baked light. That is the cheapest shader
// Three.js has, and the whole room is ~50 draw calls.
//
// The model follows the game's data, not the other way round: collision, pathfinding and the
// walkable centre still come from the lobby in src/data/hotel.js, and the model's furniture sits on those
// same footprints.
//
// Walls: each side of the model is built in parts, A | B · doorway · C | D, plus F, a plain-wall
// piece that fills B · doorway · C. The lobby has 3 or 4 open doorways, chosen each match: an open
// side shows A B C D, a closed-off side shows A F D. Every part has two nodes, W_<side>_<part>_lo (up
// to the cut, topped by a dark cut cap) and _up (the rest, origin on the cut). Lowering a wall
// (cutaway) folds the upper parts down onto the cut, so a lowered wall reads as a cut architectural
// model instead of a squashed one.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { rise } from './materials.js';
import { applyXray, WALL_PATTERNS } from './xray.js';
import { ROOM_LAMPS } from '../data/roomLamps.js';

const BASE = 'assets/models/';
const LM_SCALE = 4.0;   // the light texture stores light / LM_SCALE (tools/lobby-pipeline/make_lobby.py)
// The lamp shades and sconce glass ('glow') are drawn a touch brighter and untouched by tone mapping, so a shade
// reads as switched on next to its halo (src/render/lampHalos.js).
const SHADE_GAIN = 1.08;

// The room's real lights (src/data/roomLamps.js, exported by the room and lobby pipelines), each tied to the model
// object it is part of and placed in that object's own space, for the lamp halos (lampHalos.js re-places them from
// it every frame, so a sconce's halo folds down with its wall). `root`: the room's model, still at rest (no wall
// lowered, not yet risen). `lampRoot`: the part of the scene the halos bring up to date each frame.
const _rest = new THREE.Matrix4(), _rootInv = new THREE.Matrix4();
function attachLamps(view, id, root, nodes, lampRoot) {
  const list = ROOM_LAMPS[id];
  if (!list?.length) return;
  root.updateMatrixWorld(true);
  _rootInv.copy(root.matrixWorld).invert();
  const lamps = [];
  for (const rec of list) {
    const node = nodes.get(rec.node);
    if (!node) { console.warn(`baked room ${id}: no model part ${rec.node} for a lamp`); continue; }
    _rest.multiplyMatrices(_rootInv, node.matrixWorld).invert();
    lamps.push({ rec, node, local: new THREE.Vector3(...rec.at).applyMatrix4(_rest) });
  }
  view.lampRoot = lampRoot;
  view.lamps = lamps;
}
// Once the walls are hooked up to their parts: each light on a wall gets that wall's outward direction (`out`, world,
// on the ground: src/game/hotel.js), so its halo can fade while the camera is on the wall's outer side.
function lampWalls(view) {
  if (!view.lamps) return;
  const out = new Map();
  for (const w of view.walls) for (const part of w.baked || []) out.set(part.up, w.wall.normal);
  for (const l of view.lamps) l.out = out.get(l.node) || null;
}

function loadTexture(url) {
  return new Promise((resolve, reject) => new THREE.TextureLoader().load(url, resolve, undefined, reject));
}

// Where each wall part sits along its side (metres from the side's middle).
const PARTS = { A: [-4, -1.2], B: [-1.2, -0.6], C: [0.6, 1.2], D: [1.2, 4], F: [-1.2, 1.2] };

// Loaded once per page: a new match re-dresses a fresh lobby view from the same files.
const cache = new Map();
function loadAssets(spec) {
  const k = spec.model;
  if (!cache.has(k)) {
    // Two light maps: one atlas for walls and furniture, and a sharper one of its own for the
    // floor and rugs (mapped straight down), since the floor is most of what you look at.
    const loading = Promise.all([
      new GLTFLoader().loadAsync(BASE + spec.model),
      loadTexture(BASE + spec.light),
      loadTexture(BASE + spec.floorLight),
    ]).then(([gltf, light, floorLight]) => {
      for (const tex of [light, floorLight]) {
        tex.flipY = false;                  // matches the glTF's (already flipped) second UV set
        tex.channel = 1;                    // uv1 = the light-map UVs
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
      }
      return { gltf, light, floorLight };
    });
    cache.set(k, loading);
    loading.catch(() => { if (cache.get(k) === loading) cache.delete(k); });      // (not kept: the next try asks again)
  }
  return cache.get(k);
}

// The lobby's wood, a little lighter (`wood` in src/data/dressing.js): the vertex colours of its wall parts, once per download.
const lifted = new WeakSet();
function liftWood(gltf, wood) {
  if (!wood || lifted.has(gltf)) return;
  lifted.add(gltf);
  gltf.scene.traverse(o => {
    const c = o.isMesh && o.material.name === 'vc' && /^W_/.test(o.name || o.parent?.name) && o.geometry.attributes.color;
    if (!c) return;
    for (let i = 0; i < c.count; i++) if (c.getX(i) < wood.below) c.setXYZ(i, ...[c.getX(i), c.getY(i), c.getZ(i)].map((v, k) => v * wood.gain[k] + wood.lift[k]));
    c.needsUpdate = true;
  });
}

export async function dressBaked(view, spec, cfg) {
  const { gltf, light, floorLight } = await loadAssets(spec);
  liftWood(gltf, spec.wood);

  const intensity = LM_SCALE * Math.PI * (spec.exposure ?? 1);
  const mats = new Map();
  const convert = src => {
    let m = mats.get(src.name);
    if (m) return m;
    if (src.name === 'glow') {
      // lamp shades and sconce glass: unlit and bright, they read as the light source
      m = new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.glow || '#ffe2ac').multiplyScalar(SHADE_GAIN), side: THREE.DoubleSide, toneMapped: false });
    } else {
      const lm = src.name === 'floor' || src.name === 'rug' ? floorLight : light;
      m = new THREE.MeshBasicMaterial({ map: src.map || null, vertexColors: !src.map, lightMap: lm, lightMapIntensity: intensity });
    }
    m.name = src.name;
    applyXray(m);                           // fades out where it would hide the guest (xray.js)
    mats.set(src.name, m);
    if (m.lightMap) (view.bakedMats ||= []).push({ mat: m, base: intensity });     // (mood.js: how bright the room is now)
    return m;
  };

  const root = gltf.scene.clone(true);
  const nodes = new Map();
  root.traverse(o => {
    if (o.isMesh) {
      o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material);
      o.matrixAutoUpdate = true;
    }
    if (o.name) nodes.set(o.name, o);
  });
  attachLamps(view, view.room.id, root, nodes, root);

  // Hide the greybox floor, walls, furniture boxes and their contact shadows: the baked model
  // carries its own (softer) shadows. Characters keep theirs.
  for (const child of view.group.children) child.visible = false;
  view.group.add(root);

  // Hook every wall segment of this match's lobby up to the model parts along it: an open side
  // uses A B C D, a closed-off side A F D. Parts no segment claims stay hidden.
  const H = cfg.walls.height, stub = cfg.cutaway.stubHeight;
  const room = view.room, [cx, cz] = room.center;
  // (Only the part nodes themselves: a part made of several materials loads as a group whose child
  // meshes carry the same W_ prefix, and those must stay visible inside it.)
  const isPart = name => /^W_(north|south|east|west)_[A-F]_(lo|up)$/.test(name);
  for (const node of nodes.values()) if (isPart(node.name)) node.visible = false;
  for (const w of view.walls) {
    const side = w.wall.side, axisX = side === 'north' || side === 'south';
    const a = axisX ? w.wall.min[0] - cx : w.wall.min[1] - cz, b = axisX ? w.wall.max[0] - cx : w.wall.max[1] - cz;
    const letters = room.doorSides.has(side) ? 'ABCD' : 'AFD';
    w.baked = [];
    for (const L of letters) {
      const mid = (PARTS[L][0] + PARTS[L][1]) / 2;
      if (mid <= a || mid >= b) continue;
      const lo = nodes.get(`W_${side}_${L}_lo`), up = nodes.get(`W_${side}_${L}_up`);
      if (lo && up) { lo.visible = up.visible = true; w.baked.push({ lo, up }); }
    }
    if (!w.baked.length) { w.baked = null; console.warn(`baked room: no model part for wall ${w.wall.id}`); }
  }
  lampWalls(view);
  const plain = view.setWallHeight.bind(view);
  view.setWallHeight = (w, height) => {
    if (!w.baked) { plain(w, height); return; }
    w.height = height;
    const k = rise(view.revealT);
    const t = THREE.MathUtils.clamp((height - stub) / (H - stub), 0, 1) * k;
    for (const part of w.baked) {
      part.up.scale.y = Math.max(0.001, t);
      part.up.visible = t > 0.02;
      part.lo.scale.y = Math.max(0.02, k);
    }
  };
  for (const w of view.walls) view.setWallHeight(w, w.height);
  return root;
}

// Between games (main.js: a new hotel, back to the menu): free the graphics memory of every room tile's
// light maps — a fully explored hotel holds 48 of them. The pictures stay loaded here, so a room that is
// discovered again simply uploads its maps again when it is next drawn. The lobby's own maps (the
// starting room, always there) and the shared albedo are kept.
export function releaseTileTextures() {
  for (const [model, loading] of cache) {
    if (!model.startsWith('rooms/')) continue;
    loading.then(({ light, floorLight }) => { light.dispose(); floorLight.dispose(); }, () => {});
  }
  for (const loading of floorArts.values()) loading.then(t => t?.dispose());   // the rooms' own floor pictures
}

// ---- Room tiles --------------------------------------------------------------------------------
// Every other room is a tile built the same way (tools/room-pipeline/make_room.py), in the tile's
// DEFAULT orientation: the model is turned with the tile here. Walls are simpler than the lobby's:
// each game wall segment has ONE upper part, W_<side>_<k>_up (k = 0 for a plain side; 0 / 1 for the
// two halves of a side with a doorway, along the side's axis), named in the model's own sides. The
// lower walls, the floor and the furniture never fold, so they are merged into "static" and "floor".
// All tiles share ONE albedo texture (rooms/albedo.jpg: floors, rugs, paintings, wallpaper…).
const SIDES = ['north', 'east', 'south', 'west'];
let albedo = null;
function sharedAlbedo(path) {
  if (!albedo) {
    albedo = loadTexture(BASE + path).then(t => {
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    }, e => { albedo = null; throw e; });
  }
  return albedo;
}

// A room's own floor picture (`floorArt` in src/data/dressing.js): one square image laid over the whole tile
// exactly as the floor's light map is (straight down, north at the top), in place of the shared stone and rugs.
// A picture that will not load is forgotten, so the room keeps its baked floor and the next visit tries again.
const floorArts = new Map();
function floorArt(path) {
  if (!path) return Promise.resolve(null);
  if (!floorArts.has(path)) {
    floorArts.set(path, loadTexture(BASE + path).then(t => {
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    }, () => { floorArts.delete(path); console.warn(`baked room: no floor picture ${path}`); return null; }));
  }
  return floorArts.get(path);
}
// The floor's parts read the picture through their FIRST set of texture coordinates, like every other textured
// part (so the picture needs no shader of its own): a twin of each floor part whose first set IS its light-map
// set, sharing the rest of its data. One twin per model part, kept for every later match.
const artGeometry = new WeakMap();
function floorArtGeometry(src) {
  let g = artGeometry.get(src);
  if (!g) {
    g = new THREE.BufferGeometry();
    g.setIndex(src.index);
    for (const [name, attr] of Object.entries(src.attributes)) g.setAttribute(name, attr);
    g.setAttribute('uv', src.attributes.uv1);
    // (all of it level: the baked rug lies a centimetre proud of the stone, and under one picture that step showed as a
    // thin broken line across the room)
    const flat = src.attributes.position.clone();
    for (let i = 0; i < flat.count; i++) flat.setY(i, 0);
    g.setAttribute('position', flat);
    g.boundingBox = src.boundingBox; g.boundingSphere = src.boundingSphere;
    artGeometry.set(src, g);
  }
  return g;
}

// A room's own walls (`wall` in src/data/dressing.js): the middles of its wall panels are the one part of a room model painted
// this exact colour (`field` of MAHOGANY in tools/room-pipeline/roomkit.py, as the packed model stores it), and nothing
// else is, so they are found by it. They take the room's colour, and alpha 0 marks them for the pattern (xray.js). Done
// once per downloaded model (they are kept and shared by every later match).
const FIELD = [35, 20, 15];
const papered = new WeakSet();
const _paint = new THREE.Color();
function paperWalls(gltf, wall) {
  if (!wall || papered.has(gltf)) return;
  papered.add(gltf);
  _paint.set(wall.colour);
  const to = [_paint.r, _paint.g, _paint.b].map(v => Math.round(v * 255));
  gltf.scene.traverse(o => {
    const c = o.isMesh && o.geometry.attributes.color;
    if (!c || c.itemSize !== 4 || !(c.array instanceof Uint8Array)) return;
    const a = c.array, step = c.isInterleavedBufferAttribute ? c.data.stride : 4, at = c.isInterleavedBufferAttribute ? c.offset : 0;
    let any = false;
    for (let i = at; i < a.length; i += step) {
      if (a[i] !== FIELD[0] || a[i + 1] !== FIELD[1] || a[i + 2] !== FIELD[2]) continue;
      a[i] = to[0]; a[i + 1] = to[1]; a[i + 2] = to[2]; a[i + 3] = 0; any = true;
    }
    if (any) (c.isInterleavedBufferAttribute ? c.data : c).needsUpdate = true;
  });
}
const wallUniform = wall => { _paint.set(wall.line); return { value: new THREE.Vector4(_paint.r, _paint.g, _paint.b, WALL_PATTERNS[wall.pattern] || 0) }; };

// A tile's materials, made from the model's: `convert(src, isFloor)` (one material per kind, shared).
// `art`: the room's own floor picture, if it has one and it loaded (every part of the floor then shows it).
function tileConverter(spec, { light, floorLight }, map, view = null, art = null) {
  const intensity = LM_SCALE * Math.PI * (spec.exposure ?? 1);
  const mats = new Map();
  return (src, isFloor) => {
    const painted = isFloor && art && src.name !== 'glow';
    const key = painted ? 'floorArt' : `${src.name}|${isFloor}`;
    let m = mats.get(key);
    if (m) return m;
    const lm = isFloor ? floorLight : light;
    const lit = painted ? intensity * (spec.floorGain ?? 1) : intensity;
    if (painted) m = new THREE.MeshBasicMaterial({ map: art, lightMap: lm, lightMapIntensity: lit });
    else if (src.name === 'glow') m = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(SHADE_GAIN, SHADE_GAIN, SHADE_GAIN), toneMapped: false });
    else if (src.name === 'tex') m = new THREE.MeshBasicMaterial({ map, lightMap: lm, lightMapIntensity: intensity });
    else m = new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: lm, lightMapIntensity: intensity });
    m.name = painted ? 'floorArt' : src.name;
    if (spec.wall && src.name === 'vc') m.userData.wall = wallUniform(spec.wall);
    applyXray(m);                           // fades out where it would hide the guest (xray.js)
    mats.set(key, m);
    if (m.lightMap && view) (view.bakedMats ||= []).push({ mat: m, base: lit });   // (mood.js: how bright the room is now)
    return m;
  };
}

// A copy of the tile's model with its game materials, and its nodes by name.
function tileModel(gltf, convert, art = null) {
  const root = gltf.scene.clone(true);
  const nodes = new Map();
  root.traverse(o => {
    if (o.name) nodes.set(o.name, o);
  });
  for (const [name, node] of nodes) {
    const isFloor = name === 'floor' || name.startsWith('floor');
    node.traverse(o => {
      if (!o.isMesh) return;
      o.material = Array.isArray(o.material) ? o.material.map(m => convert(m, isFloor)) : convert(o.material, isFloor);
      if (isFloor && art && o.geometry.attributes.uv1) o.geometry = floorArtGeometry(o.geometry);
    });
  }
  return { root, nodes };
}

// One tile, built exactly as a revealed room's would be but placed nowhere, for the warm-up at the start
// of a game (main.js warmUp): drawn once out of sight behind the black screen, so the shaders a room
// tile needs are built then, not in the middle of play the first time a door opens.
export async function warmTile(spec) {
  const [assets, map, art] = await Promise.all([loadAssets(spec), sharedAlbedo(spec.albedo), floorArt(spec.floorArt)]);
  paperWalls(assets.gltf, spec.wall);
  return tileModel(assets.gltf, tileConverter(spec, assets, map, null, art), art).root;
}

export async function dressBakedTile(view, spec, cfg) {
  const [assets, map, art] = await Promise.all([loadAssets(spec), sharedAlbedo(spec.albedo), floorArt(spec.floorArt)]);
  paperWalls(assets.gltf, spec.wall);
  const { root, nodes } = tileModel(assets.gltf, tileConverter(spec, assets, map, view, art), art);
  for (const child of view.group.children) child.visible = false;
  // The tile turns about its centre: a quarter turn clockwise (seen from above) per step of
  // `room.rotation`, exactly as src/game/hotel.js turns the tile's doorways and furniture.
  const room = view.room, rot = room.rotation || 0, [cx, cz] = room.center;
  const wrapper = new THREE.Group();
  attachLamps(view, room.tile || room.id, root, nodes, wrapper);
  wrapper.name = `tile:${room.tile || room.id}`;
  wrapper.position.set(cx, 0, cz);
  wrapper.rotation.y = -rot * Math.PI / 2;
  wrapper.add(root);
  view.group.add(wrapper);

  // Hook each game wall segment up to its model part.
  const back = (4 - rot) % 4;
  for (const w of view.walls) {
    let x = w.wall.center[0] - cx, z = w.wall.center[1] - cz;
    for (let k = 0; k < back; k++) [x, z] = [-z, x];                        // world -> model
    const side = SIDES[(SIDES.indexOf(w.wall.side) + back) % 4];
    const hasDoor = room.doorSides.has(SIDES[(SIDES.indexOf(side) + rot) % 4]);
    const along = side === 'north' || side === 'south' ? x : z;
    const up = nodes.get(`W_${side}_${hasDoor ? (along < 0 ? 0 : 1) : 0}_up`);
    w.baked = up ? [{ up }] : null;
    if (!up) console.warn(`baked tile ${room.id}: no model part for wall ${w.wall.id}`);
  }
  lampWalls(view);
  const H = cfg.walls.height, stub = cfg.cutaway.stubHeight;
  const plain = view.setWallHeight.bind(view);
  view.setWallHeight = (w, height) => {
    if (!w.baked) { plain(w, height); return; }
    w.height = height;
    const k = rise(view.revealT);
    const t = THREE.MathUtils.clamp((height - stub) / (H - stub), 0, 1) * k;
    for (const part of w.baked) {
      part.up.scale.y = Math.max(0.001, t);
      part.up.visible = t > 0.02;
    }
    wrapper.scale.y = Math.max(0.02, k);        // the room rises into view as it is revealed
  };
  for (const w of view.walls) view.setWallHeight(w, w.height);
  return root;
}
