// What the hotel stands on. Below the rooms lies a dark floor the colour of the night, so the building no longer hangs in a
// flat grey void: a close shadow where its walls meet it, a faint warm light spilling a few metres out, and the plan of the
// floor still to be found: hairlines on the 8 m grid the rooms are laid on, with a small brass diamond where they cross.
// All of it fades out a little way from the hotel, and grows with it as rooms are revealed.
//
// One big square and one small shader: one draw call. It lies behind everything (its depth is the furthest there is) and is
// drawn last of the solid things, so only what shows of it is worked out, not what the rooms cover. How far each point is
// from the nearest room is kept in a small texture, worked out only when the hotel grows (and for the half second a new room
// takes to come up). Nothing here is read by a rule.
import * as THREE from 'three';

const N = 96;                 // the distance texture's size (it covers the hotel and REACH metres round it)
const REACH = 22;             // how far the plan shows (m)

const VERT = `
varying vec2 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
  gl_Position.z = gl_Position.w * 0.99999;      // behind everything, as a sky is drawn
}`;
const FRAG = `
uniform sampler2D uNear;
uniform vec4 uArea;        // the texture's place on the ground: min x, min z, size
uniform vec3 uFar;
uniform vec3 uNearBy;
uniform vec3 uBrass;
uniform float uTile;
varying vec2 vWorld;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = (vWorld - uArea.xy) / uArea.z;
  float inside = step(0.0, min(uv.x, uv.y)) * step(max(uv.x, uv.y), 1.0);
  float d = mix(${REACH.toFixed(1)}, (1.0 - texture2D(uNear, uv).r) * ${REACH.toFixed(1)}, inside);     // metres to the nearest room
  float glow = exp(-d / 5.5), plan = 1.0 - smoothstep(3.0, ${REACH.toFixed(1)}, d);
  vec3 col = mix(uFar, uNearBy, glow);
  // the plan: hairlines where rooms would meet, a diamond where four would
  vec2 g = vWorld / uTile + 0.5, px = max(fwidth(g), vec2(1e-5));
  vec2 e = abs(fract(g + 0.5) - 0.5);
  float line = max(1.0 - smoothstep(0.0, 1.0, e.x / px.x - 0.35), 1.0 - smoothstep(0.0, 1.0, e.y / px.y - 0.35));
  vec2 m = e * uTile;
  float r = m.x + m.y, w = max(px.x, px.y) * uTile;
  float stud = (1.0 - smoothstep(0.2, 0.2 + w, r)) + 0.6 * (1.0 - smoothstep(0.02, 0.02 + w, abs(r - 0.42)));
  line *= smoothstep(0.42, 0.7, r) * step(max(px.x, px.y), 0.25);
  col += uBrass * plan * (line * 0.085 + min(stud, 1.0) * 0.2);
  col *= 1.0 - 0.72 * exp(-d * d / 0.45);                                   // the shadow where the walls stand
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;                // (half a shade of grain: no bands in the dark)
}`;

export function createGround(scene, cfg) {
  const G = cfg.ground;
  const data = new Uint8Array(N * N);
  const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const area = new THREE.Vector4(-1, -1, 2, 0);
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, depthWrite: false, toneMapped: false,
    uniforms: {
      uNear: { value: tex }, uArea: { value: area }, uTile: { value: G.tile },
      uFar: { value: new THREE.Color(G.far) }, uNearBy: { value: new THREE.Color(G.near) }, uBrass: { value: new THREE.Color(G.brass) },
    },
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ground';
  mesh.position.y = -0.06;
  mesh.scale.set(600, 1, 600);
  mesh.renderOrder = 10;
  mesh.frustumCulled = false;
  scene.add(mesh);

  const rooms = new Map();    // view -> how far it has come up (0..1)
  let drawn = '';

  function redraw() {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const v of rooms.keys()) { x0 = Math.min(x0, v.room.min[0]); z0 = Math.min(z0, v.room.min[1]); x1 = Math.max(x1, v.room.max[0]); z1 = Math.max(z1, v.room.max[1]); }
    const size = Math.max(x1 - x0, z1 - z0) + 2 * REACH;
    area.set((x0 + x1 - size) / 2, (z0 + z1 - size) / 2, size, 0);
    const list = [...rooms].map(([v, k]) => [...v.room.min, ...v.room.max, (1 - k) * REACH]);
    for (let j = 0, i = 0; j < N; j++) {
      const z = area.y + (j + 0.5) / N * size;
      for (let k = 0; k < N; k++, i++) {
        const x = area.x + (k + 0.5) / N * size;
        let best = REACH * REACH;
        for (const q of list) {
          const dx = Math.max(q[0] - x, x - q[2], 0), dz = Math.max(q[1] - z, z - q[3], 0);
          let d2 = dx * dx + dz * dz;
          if (q[4] > 0) { const d = Math.sqrt(d2) + q[4]; d2 = d * d; }
          if (d2 < best) best = d2;
        }
        data[i] = 255 * (1 - Math.sqrt(best) / REACH);
      }
    }
    tex.needsUpdate = true;
  }

  return {
    mesh,
    // Every frame: catch up with the rooms on the board and how far each has come up.
    update(roomViews) {
      for (const v of rooms.keys()) if (roomViews.get(v.room.id) !== v) rooms.delete(v);
      let key = '';
      for (const v of roomViews.values()) { const k = v.group.visible ? Math.round(v.revealT * 12) / 12 : 0; rooms.set(v, k); key += `${v.room.id}:${v.room.center}:${k};`; }
      if (key === drawn || !rooms.size) return;
      drawn = key;
      redraw();
    },
  };
}
