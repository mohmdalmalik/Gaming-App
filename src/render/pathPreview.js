// The chosen-move preview: a dotted path on the floor from the guest to where they will stand (the very line they will
// walk: src/player.js layTrack), its dots drifting that way, a brass outline round the room they are about to walk to, and a small tag over their standing spot with
// what it costs ("Move · 2 AP"). Shown only while a move is waiting for confirmation; the rules never
// see it.
//
// The dots are ONE InstancedMesh (one draw call), the outline one mesh, and the tag a plain HTML label
// positioned over the canvas, so the preview costs next to nothing on the iPad. Dots that would lie
// under the Move/Cancel bar are left out (the bar would hide them anyway, and the path then reads as
// running behind it): `hideUnder` gives the bar's box on the canvas, or null.
const PAD = 10;   // px kept clear round the bar
import * as THREE from 'three';
import { layTrack } from '../player.js';
import { reducedMotion } from '../motion.js';
import { INTERFACE, interfaceRects } from '../ui/screenTags.js';

const MAX_DOTS = 80;
const SPACING = 0.34;   // metres between dots
const DRIFT = 0.55;     // how fast they drift along the path (m/s); still with Reduce Motion
const STEP = 0.42;      // the outline's stepped corners (m), as the unexplored rooms' frames have (fog.js)

export function createPathPreview(scene, camera, canvas, container, hideUnder = () => null, cornerRadius = 0) {
  // Each dot is a brass bead with a dark rim, so it shows on the lobby's cream stone as well as on a dark carpet.
  const dotGeo = new THREE.RingGeometry(0.01, 0.1, 16, 3);
  {
    const pos = dotGeo.attributes.position, col = new Float32Array(pos.count * 3);
    const gold = new THREE.Color('#ffd873'), dark = new THREE.Color('#3a2408'), radii = [0, 0.062, 0.07, 0.1], per = pos.count / 4;
    for (let i = 0; i < pos.count; i++) {
      const ring = Math.floor(i / per), a = Math.atan2(pos.getY(i), pos.getX(i));
      pos.setXY(i, Math.cos(a) * radii[ring], Math.sin(a) * radii[ring]);
      (ring < 2 ? gold : dark).toArray(col, i * 3);
    }
    dotGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  dotGeo.rotateX(-Math.PI / 2);
  const paint = { transparent: true, depthWrite: false, toneMapped: false };
  const dotMat = new THREE.MeshBasicMaterial({ ...paint, vertexColors: true });
  const lineMat = new THREE.MeshBasicMaterial({ ...paint, color: new THREE.Color('#f4cf6a') });
  const dots = new THREE.InstancedMesh(dotGeo, dotMat, MAX_DOTS);
  dots.count = 0;
  dots.renderOrder = 3;
  dots.frustumCulled = false;
  dots.visible = false;
  scene.add(dots);

  // The outline round the destination room: a thin square frame with stepped corners, built once per room size.
  const frames = new Map();
  const frameGeo = size => {
    if (frames.has(size)) return frames.get(size);
    const stepped = h => [[-h, -h], [h, -h], [h, h], [-h, h]].flatMap(([x, y], k) => {
      const sx = Math.sign(x), sy = Math.sign(y), a = [x, y - sy * STEP], m = [x - sx * STEP, y - sy * STEP], b = [x - sx * STEP, y];
      return (k % 2 ? [b, m, a] : [a, m, b]).map(q => new THREE.Vector2(...q));
    });
    const h = size / 2 - 0.3, w = 0.1;
    const shape = new THREE.Shape(stepped(h));
    shape.holes.push(new THREE.Path(stepped(h - w).reverse()));
    const g = new THREE.ShapeGeometry(shape);
    g.rotateX(-Math.PI / 2);
    frames.set(size, g);
    return g;
  };
  const outline = new THREE.Mesh(frameGeo(8), lineMat);
  outline.renderOrder = 3;
  outline.visible = false;
  scene.add(outline);

  const label = document.createElement('div');
  label.className = 'path-label';
  label.hidden = true;
  container.appendChild(label);

  const m = new THREE.Matrix4();
  const anchor = new THREE.Vector3();
  const p = new THREE.Vector3();
  let shown = null;   // the plan currently drawn
  let track = null;   // the line it is walked along

  // The tag keeps clear of the buttons and panels: where it would lie under one, it moves aside by as little as it takes.
  const OTHERS = INTERFACE.filter(q => q !== '.path-label');
  let ui = [], frame = 0;
  function clearOf(x, y, half, tall, r) {
    const free = (x, y) => x - half >= 0 && x + half <= r.width && y - tall >= 0 && y + 8 <= r.height
      && !ui.some(q => x - half < q.r && x + half > q.l && y - tall < q.b && y + 8 > q.t);
    if (free(x, y)) return [x, y];
    let best = [x, y], far = Infinity;
    for (const q of ui) for (const [cx, cy] of [[x, q.b + tall + 1], [q.l - half - 1, y], [q.r + half + 1, y], [x, q.t - 9]]) {
      const d = Math.hypot(cx - x, cy - y);
      if (d < far && free(cx, cy)) { far = d; best = [cx, cy]; }
    }
    return best;
  }

  // The dots, as they lie this moment: always the same number for a path, each drifting to the next one's place; the first
  // grows out of the guest and the last shrinks into the spot they will stand on.
  function layDots(time) {
    const { line, at, length } = track;
    const r = canvas.getBoundingClientRect(), bar = hideUnder();
    const under = (x, z) => {
      if (!bar) return false;
      p.set(x, 0.03, z).project(camera);
      const sx = r.left + (p.x + 1) / 2 * r.width, sy = r.top + (1 - p.y) / 2 * r.height;
      return sx > bar.left - PAD && sx < bar.right + PAD && sy > bar.top - PAD && sy < bar.bottom + PAD;
    };
    const count = Math.max(1, Math.min(MAX_DOTS, Math.floor(length / SPACING))), gap = length / count;
    const phase = reducedMotion() ? 0.5 : (time * DRIFT / gap) % 1;
    let n = 0, i = 0;
    for (let k = 0; k < count; k++) {
      const d = (k + phase) * gap;
      while (i < at.length - 2 && at[i + 1] < d) i++;
      const t = (d - at[i]) / (at[i + 1] - at[i] || 1);
      const x = line[i][0] + (line[i + 1][0] - line[i][0]) * t, z = line[i][1] + (line[i + 1][1] - line[i][1]) * t;
      if (under(x, z)) continue;
      const size = Math.max(0.01, Math.min(1, d / 0.35, (length - d) / 0.35));
      m.makeScale(size, 1, size).setPosition(x, 0.03, z);
      dots.setMatrixAt(n++, m);
    }
    dots.count = n;
    dots.instanceMatrix.needsUpdate = true;
  }

  return {
    // `plan` is a confirmed-pending door move ({ waypoints, preview: { label, anchor: [x, z] } })
    // or null. Cheap to call every frame.
    update(plan, time) {
      if (plan !== shown) {
        shown = plan; frame = 0;
        dots.visible = !!plan;
        label.hidden = !plan;
        const room = plan?.preview?.room;
        outline.visible = !!room;
        if (room) {
          outline.geometry = frameGeo(room.size[0]);
          outline.position.set(room.center[0], 0.07, room.center[1]);
        }
        if (plan) { label.textContent = plan.preview?.label || ''; track = layTrack(plan.waypoints, cornerRadius); }
      }
      if (!plan) return;
      if (track.line.length > 1) layDots(time); else dots.count = 0;
      lineMat.opacity = 0.7 + 0.25 * Math.sin(time * 4);
      const [ax, az] = plan.preview?.anchor || plan.waypoints[plan.waypoints.length - 1];
      anchor.set(ax, 2.55, az).project(camera);
      const r = canvas.getBoundingClientRect(), c = container.getBoundingClientRect();
      // Kept on screen: a door on the far wall can sit near the top edge. (The tag hangs above its
      // point: `top` is the tag's bottom edge.)
      const half = (label.offsetWidth || 120) / 2 + 8, tall = (label.offsetHeight || 34) + 12;
      let x = THREE.MathUtils.clamp(((anchor.x + 1) / 2) * r.width, half, r.width - half);
      let y = THREE.MathUtils.clamp(((1 - anchor.y) / 2) * r.height, tall + 56, r.height - 12);
      if (frame++ % 6 === 0) ui = interfaceRects(document, container, OTHERS, 6);
      [x, y] = clearOf(x, y, half - 8, tall - 12, r);
      label.style.left = `${r.left - c.left + x}px`;
      label.style.top = `${r.top - c.top + y}px`;
    },
    get visible() { return dots.visible; },
    get outlined() { return outline.visible ? [outline.position.x, outline.position.z] : null; },
    get dotCount() { return dots.count; },
    // Tests: each dot laid now, on the ground ({ x, z }) and on the page ({ sx, sy }, CSS px).
    dotPoints() {
      const r = canvas.getBoundingClientRect(), out = [];
      for (let i = 0; i < dots.count; i++) {
        dots.getMatrixAt(i, m); p.setFromMatrixPosition(m);
        const x = p.x, z = p.z; p.project(camera);
        out.push({ x, z, sx: r.left + (p.x + 1) / 2 * r.width, sy: r.top + (1 - p.y) / 2 * r.height });
      }
      return out;
    },
    get labelText() { return label.hidden ? '' : label.textContent; },
  };
}
