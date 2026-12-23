// Mood lighting. Rooms do not own lights: each lists where its lights are (colour, strength, reach,
// optional flicker), and a fixed POOL of point lights is handed to the ones nearest the camera.
// The number of lights never changes, so Three.js never has to rebuild a shader as the hotel grows
// (a stall on the iPad), and far-off rooms simply fall back to the ambient light.
// A global light level also eases toward the mood of the room the active guest is in.
// The rooms' own light is in their light maps: here each is set, every frame it changes, to how bright the room is now: its
// bulb (a flickering corridor; the lamps coming on in a room just discovered), and a little less for the rooms the guest is
// not in, so the eye goes to the one they are in (zoomed out to look over the hotel, all the same).
import * as THREE from 'three';
import { easeOutCubic } from './materials.js';
import { flickerLevel, bakedScale, lightsOn, LIGHTS_ON } from './flicker.js';
import { reducedMotion } from '../motion.js';

export function createMood(roomViews, hemi, cfg, scene) {
  const skyBase = new THREE.Color(cfg.render.hemisphere.sky);
  const target = new THREE.Color();
  const pool = [];
  for (let i = 0; i < cfg.render.lightPool; i++) {
    const light = new THREE.PointLight(0xffffff, 0, 10, 2);
    light.position.set(0, -50, 0);
    scene.add(light);
    pool.push(light);
  }
  const candidates = [];
  const aside = cfg.render.aside ?? 1;
  return {
    pool,
    // `roomId` is the room the active guest is in (the scene's light level follows it); `focus` is
    // the point the camera looks at (the pool goes to the lights nearest it).
    // `far`: 0 at the standard zoom, 1 looking over the whole hotel.
    update(roomId, dt, time, focus, far = 1) {
      const room = roomViews.get(roomId)?.room;
      const ambient = room?.mood.ambient ?? 0.6;
      const k = Math.min(1, dt * cfg.render.ambientLerp);
      hemi.intensity += (cfg.render.hemisphere.baseIntensity * ambient - hemi.intensity) * k;
      target.set(room?.mood.color || '#ffffff').lerp(skyBase, 0.5);
      hemi.color.lerp(target, k);

      candidates.length = 0;
      const calm = reducedMotion();     // (Reduce Motion: a flickering room holds steady: src/render/flicker.js)
      for (const view of roomViews.values()) {
        if (!view.group.visible) continue;
        const reveal = easeOutCubic(view.revealT);
        let fl = view.room.mood.flicker ? flickerLevel(time, view.room.mood.flicker, view.seed, calm) : 1;
        let level = bakedScale(fl);
        if (view.lit !== Infinity) {
          const on = lightsOn(view.lit, calm);
          level *= on; fl *= on;
          if (view.lit >= LIGHTS_ON) view.lit = Infinity;
        }
        view.bulb = fl;
        const want = view.room.id === roomId ? 1 : aside + (1 - aside) * far;
        view.spot = view.spot === undefined ? want : view.spot + (want - view.spot) * Math.min(1, dt * 3.5);
        if (view.bakedMats) {
          level *= view.spot;
          if (Math.abs(level - (view.level ?? -1)) > 0.0015) { view.level = level; for (const b of view.bakedMats) b.mat.lightMapIntensity = b.base * level; }
        }
        for (const L of view.lights) {
          const d = focus ? Math.hypot(L.pos.x - focus.x, L.pos.z - focus.z) : 0;
          candidates.push({ L, d, intensity: L.base * reveal * fl });
        }
      }
      candidates.sort((a, b) => a.d - b.d);
      for (let i = 0; i < pool.length; i++) {
        const c = candidates[i], light = pool[i];
        if (!c) { light.intensity = 0; continue; }
        light.position.copy(c.L.pos);
        light.color.copy(c.L.color);
        light.distance = c.L.reach;
        light.intensity = c.intensity;
      }
    },
    snap(roomId) {
      const room = roomViews.get(roomId)?.room;
      hemi.intensity = cfg.render.hemisphere.baseIntensity * (room?.mood.ambient ?? 0.6);
      hemi.color.set(room?.mood.color || '#ffffff').lerp(skyBase, 0.5);
    },
  };
}
