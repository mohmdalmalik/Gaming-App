// What every room material's shader carries: the see-through window and the room light.
//
// See-through window. Whatever stands between the camera and the active guest (a wardrobe or
// bookcase on the near side of the room, a tall cabinet in the next room, a side wall while the
// guest crosses a doorway) is faded out in a soft oval around the guest, so the guest is never
// hidden. The same is done for the room's search spot while its icon is up, so the furniture the
// icon points at is never hidden behind another room's furniture.
//
// It is a few lines added to the room materials' shaders (applyXray): a fragment is dropped when it
// is on screen inside the oval, nearer to the camera than the guest, and above the floor. The edge is
// an ordered dither (a fine screen-door pattern), so no transparency sorting and no extra draw calls.
// Floors and rugs never fade. The oval follows the guest's size on screen, so it works at any zoom.
import * as THREE from 'three';

const uniforms = {
  uXrA: { value: new THREE.Vector4(0, 0, 0, 0) },   // the guest: centre (NDC x, y), depth limit, on
  uXrAR: { value: new THREE.Vector2(1, 1) },        // its radii (NDC x, y)
  uXrB: { value: new THREE.Vector4(0, 0, 0, 0) },   // the search spot
  uXrBR: { value: new THREE.Vector2(1, 1) },
};

// The room light. The rooms' light is baked by their lamps alone (tools/room-pipeline): beside a lamp it runs hot, and a
// face no lamp reaches, the back of a bookcase, the outside of a wall, is pure black. So the baked light is shaped a little
// here, in the same few shader lines every room already runs: what is brighter than `knee` rolls off softly instead of
// burning out, its orange is calmed, and every face gets a small fill from the side it is seen from (most on what faces the
// view, a little less on what faces away from up). The fill is a share of the room's own exposure, so a dark room stays
// dark and a flickering one flickers whole. Which way a face looks is worked out from the picture itself (the models carry
// no normals). No extra draw call, texture or program.
export const ROOM_LIGHT = {
  uRlShape: { value: new THREE.Vector4(0.085, 0.92, 0.55, 0.86) },   // fill, knee, how far past the knee it can go, how much of the light's colour stays
  uRlFill: { value: new THREE.Color(1.0, 0.93, 0.9) },               // the fill's colour
};

// Wallpaper. Where a room model's vertex colour carries alpha 0 (bakedRoom.js paints the middles of the wall panels so), a fine
// pattern is drawn over it in the room's line colour: `uWall` = that colour and which pattern (WALL_PATTERNS). It is drawn
// from where the wall stands (its repeat divides a tile's 8 m, so it meets at every corner whichever way a tile is turned)
// and fades out where it would be finer than the picture can show.
export const WALL_PATTERNS = { fans: 1, lattice: 2, stripes: 3 };
const PLAIN = { value: new THREE.Vector4(0, 0, 0, 0) };

const VERT_HEAD = 'varying vec4 vXrClip;\nvarying vec3 vXrW;\nvarying float vXrDepth;\n';
const VERT_BODY = `
  vXrClip = gl_Position;
  vXrW = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vXrDepth = -mvPosition.z;
`;
const FRAG_HEAD = `varying vec4 vXrClip;
varying vec3 vXrW;
varying float vXrDepth;
uniform vec4 uRlShape; uniform vec3 uRlFill;
vec3 roomLight(vec3 l, float exposure) {
  vec3 toEye = normalize(cameraPosition - vXrW);
  vec3 n = normalize(cross(dFdx(vXrW), dFdy(vXrW)));
  n *= sign(dot(n, toEye) + 1e-5);
  float facing = 0.42 + 0.4 * max(dot(n, normalize(vec3(toEye.x, 0.25, toEye.z))), 0.0) + 0.18 * n.y;
  float grey = dot(l, vec3(0.2126, 0.7152, 0.0722));
  l = mix(vec3(grey), l, uRlShape.w) + uRlFill * (uRlShape.x * exposure * facing);
  float top = max(l.r, max(l.g, l.b)), over = max(top - uRlShape.y, 0.0);
  return l * ((min(top, uRlShape.y) + over / (1.0 + over / uRlShape.z)) / max(top, 1e-4));
}
uniform vec4 uXrA; uniform vec2 uXrAR; uniform vec4 uXrB; uniform vec2 uXrBR;
uniform vec4 uWall;
float wallLine(float d, float px) { return 1.0 - smoothstep(0.004, 0.004 + px, abs(d)); }
vec3 wallpaper(vec3 base, vec3 nx, vec3 ny) {
  vec3 n = abs(cross(nx, ny));
  vec2 p = vec2(n.x > n.z ? vXrW.z : vXrW.x, vXrW.y);
  float px = max(length(nx) + length(ny), 0.004) * 0.75, k = 0.0;
  if (uWall.w < 1.5) {
    // overlapping fans, 0.5 m wide, in rows 0.25 m high, each with two ribs inside
    float row = floor(p.y / 0.25), f = p.y - row * 0.25, odd = mod(row, 2.0) * 0.25;
    float d = length(vec2(mod(p.x + odd, 0.5) - 0.25, f));
    if (d > 0.25) d = length(vec2(mod(p.x + odd + 0.25, 0.5) - 0.25, 0.25 - f));
    k = max(wallLine(d - 0.244, px), max(wallLine(d - 0.165, px), wallLine(d - 0.085, px)) * 0.6);
  } else if (uWall.w < 2.5) {
    // a diamond lattice with a small stud where the lines cross
    vec2 q = abs(fract(vec2(p.x + p.y, p.x - p.y) / 0.25) - 0.5) * 0.25;
    vec2 e = 0.125 - q;
    k = max(max(wallLine(e.x, px), wallLine(e.y, px)) * 0.7, 1.0 - smoothstep(0.016, 0.016 + px, length(e)));
  } else {
    // pairs of thin stripes
    float x = abs(fract(p.x / 0.25) - 0.5) * 0.25;
    k = max(wallLine(x - 0.012, px), wallLine(x - 0.105, px) * 0.5);
  }
  return mix(base, uWall.rgb, k * 0.55 * (1.0 - smoothstep(0.02, 0.05, px)));
}
float xrOpen(vec4 c, vec2 r, vec2 ndc) {
  if (c.w < 0.5 || vXrDepth > c.z) return 1.0;
  return smoothstep(0.62, 1.0, length((ndc - c.xy) / r));
}
float xrB2(vec2 v) { return fract(v.x * 0.5 + v.y * v.y * 0.75); }
`;
const FRAG_BODY = `
  if (vXrW.y > 0.06) {
    vec2 xrNdc = vXrClip.xy / vXrClip.w;
    float xrKeep = min(xrOpen(uXrA, uXrAR, xrNdc), xrOpen(uXrB, uXrBR, xrNdc));
    if (xrKeep < 0.999) {
      vec2 xrP = mod(floor(gl_FragCoord.xy), 4.0);
      float xrT = xrB2(floor(xrP * 0.5)) * 0.25 + xrB2(mod(xrP, 2.0)) + 0.03125;
      if (xrKeep < xrT) discard;
    }
  }
`;

// (three.js's own line for a light map, in the unlit material the rooms use; only there: a door leaf has none)
const BAKED = 'reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;';

// Add the see-through window to a material (room models, door leaves). Shares one set of uniforms.
export function applyXray(material) {
  if (material.userData.xray) return material;
  material.userData.xray = true;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms, ROOM_LIGHT, { uWall: material.userData.wall || PLAIN });
    shader.vertexShader = VERT_HEAD + shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n${VERT_BODY}`);
    shader.fragmentShader = FRAG_HEAD + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${FRAG_BODY}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef USE_COLOR_ALPHA
  { vec3 nx = dFdx(vXrW), ny = dFdy(vXrW);      // (measured for every pixel, not inside the test: undefined there on some GPUs)
    if (vColor.a < 0.5 && uWall.w > 0.5) diffuseColor.rgb = wallpaper(diffuseColor.rgb, nx, ny); }
#endif`)
      .replace(BAKED, 'reflectedLight.indirectDiffuse += roomLight(lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI, lightMapIntensity * RECIPROCAL_PI);');
  };
  material.customProgramCacheKey = () => 'xray2';
  return material;
}

// Targets for the next frame. Each is set every frame while it applies (characterView for the active
// guest, searchSpot for the search furniture) and lapses when it is not set again.
const guest = { x: 0, z: 0, h: 1.7, set: false };
const spot = { cx: 0, cz: 0, sx: 0, sy: 0, sz: 0, set: false };
export function xrayGuest(x, z, height) { guest.x = x; guest.z = z; guest.h = height; guest.set = true; }
export function xraySpot(f) {
  if (!f) { spot.set = false; return; }
  spot.cx = f.center[0]; spot.cz = f.center[1]; spot.sx = f.size[0]; spot.sy = f.size[1]; spot.sz = f.size[2]; spot.set = true;
}

const v = new THREE.Vector3(), fwd = new THREE.Vector3(), rel = new THREE.Vector3();
const depthOf = (camera, x, y, z) => rel.set(x, y, z).sub(camera.position).dot(fwd);
function ndc(camera, x, y, z) { return v.set(x, y, z).project(camera); }
let cam = null;                 // this frame's camera (updateXray)

// Once a frame, after the camera has moved and before the frame is drawn.
export function updateXray(camera) {
  cam = camera;
  camera.getWorldDirection(fwd);
  const A = uniforms.uXrA.value, B = uniforms.uXrB.value;
  if (guest.set) {
    const feet = ndc(camera, guest.x, 0, guest.z).clone();
    const head = ndc(camera, guest.x, guest.h, guest.z);
    const ry = Math.max(0.04, Math.abs(head.y - feet.y) * 0.62 + 0.03);
    A.set(feet.x, (head.y + feet.y) / 2, depthOf(camera, guest.x, guest.h * 0.5, guest.z) - 0.3, feet.z < 1 ? 1 : 0);
    uniforms.uXrAR.value.set(ry * 0.72 / camera.aspect, ry);
  } else A.w = 0;
  guest.set = false;
  if (spot.set) {
    // the piece's box on screen, and a depth limit just in front of its nearest corner
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, near = Infinity;
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) for (const y of [0, spot.sy]) {
      const px = spot.cx + dx * spot.sx, pz = spot.cz + dz * spot.sz;
      const p = ndc(camera, px, y, pz);
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
      near = Math.min(near, depthOf(camera, px, y, pz));
    }
    B.set((x0 + x1) / 2, (y0 + y1) / 2, near - 0.2, 1);
    uniforms.uXrBR.value.set(Math.max(0.03, (x1 - x0) * 0.62), Math.max(0.03, (y1 - y0) * 0.62));
  } else B.w = 0;
}

// How much of a point (world) this frame's windows leave standing, worked out as the shader does for a fragment
// there (1: all of it, 0: none; the dither aside). For the lamp halos (lampHalos.js): a lamp faded out in front of
// the guest takes its glow with it. (After updateXray, the camera not moved since.)
function keepIn(c, r, q, depth) {
  if (c.w < 0.5 || depth > c.z) return 1;
  const t = THREE.MathUtils.clamp((Math.hypot((q.x - c.x) / r.x, (q.y - c.y) / r.y) - 0.62) / 0.38, 0, 1);
  return t * t * (3 - 2 * t);
}
export function xrayKeep(p) {
  if (!cam || p.y <= 0.06) return 1;
  const depth = depthOf(cam, p.x, p.y, p.z), q = ndc(cam, p.x, p.y, p.z);
  return Math.min(keepIn(uniforms.uXrA.value, uniforms.uXrAR.value, q, depth), keepIn(uniforms.uXrB.value, uniforms.uXrBR.value, q, depth));
}
