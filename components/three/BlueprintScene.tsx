import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group } from 'three';
import { CAMERA, HERO, TIERS, type Tier } from './sceneConfig';
import { buildBlueprint, type BlueprintEnv } from './blueprint';
import { createLines, disposeLines } from './Lines';
import { createParticles, disposeParticles } from './Particles';
import { clamp, mulberry32 } from './math';

interface Props {
  tier: Tier;
  reducedMotion: boolean;
}

const PLANE_Z = -0.5;

/** Where the hero portrait sits, in world units on the cluster plane, relative to the canvas. */
function measurePortrait(canvas: HTMLCanvasElement, aspect: number): BlueprintEnv['portrait'] {
  const img = document.querySelector<HTMLElement>('#hero img');
  if (!img) return undefined;
  const r = img.getBoundingClientRect();
  const c = canvas.getBoundingClientRect();
  if (!c.width || !c.height) return undefined;
  const ndcX = ((r.left + r.width / 2 - c.left) / c.width) * 2 - 1;
  const ndcY = -(((r.top + r.height / 2 - c.top) / c.height) * 2 - 1);
  const d = CAMERA.position[2] - PLANE_Z;
  const hh = Math.tan((CAMERA.fov / 2) * (Math.PI / 180)) * d;
  const hw = hh * aspect;
  return { x: ndcX * hw, y: CAMERA.position[1] + ndcY * hh, halfSize: (r.width / c.width) * hw };
}

export default function BlueprintScene({ tier, reducedMotion }: Props) {
  const { size, gl, invalidate } = useThree();
  const cfg = TIERS[tier];
  const groupRef = useRef<Group>(null);

  const aspectKey = Math.round((size.width / size.height) * 8) / 8;
  const wide = size.width >= 1024;
  const blueprint = useMemo(() => {
    const halfH = Math.tan((CAMERA.fov / 2) * (Math.PI / 180)) * CAMERA.position[2];
    const env: BlueprintEnv = { satellites: cfg.satellites, farBlocks: cfg.farBlocks, halfW: halfH * aspectKey, wide };
    env.portrait = measurePortrait(gl.domElement, aspectKey);
    return buildBlueprint(env);
  }, [cfg, aspectKey, wide, gl]);

  const lines = useMemo(() => createLines(blueprint.positions, blueprint.colors, HERO.lineOpacity), [blueprint]);
  const particles = useMemo(() => createParticles(cfg.particles, gl.getPixelRatio()), [cfg.particles, gl]);
  useEffect(() => () => { disposeLines(lines); }, [lines]);
  useEffect(() => () => { disposeParticles(particles); }, [particles]);

  const parts = useMemo(() => {
    const rng = mulberry32(9);
    const P = cfg.particles;
    const u = new Float32Array(P), rate = new Float32Array(P), seg = new Uint16Array(P);
    for (let i = 0; i < P; i++) { u[i] = rng(); rate[i] = 0.7 + rng() * 0.6; seg[i] = Math.floor(rng() * blueprint.connectors.length); }
    return { u, rate, seg };
  }, [cfg.particles, blueprint]);

  const writeParticles = (dt: number, still: boolean) => {
    const { connectors } = blueprint;
    const pp = particles.geometry.attributes.position.array as Float32Array;
    const pa = particles.geometry.attributes.aAlpha.array as Float32Array;
    for (let p = 0; p < cfg.particles; p++) {
      const s = connectors[parts.seg[p]];
      if (!s) { pa[p] = 0; continue; }
      let u = parts.u[p] + HERO.particleSpeed * parts.rate[p] * dt;
      if (u >= 1) { u -= 1; parts.seg[p] = Math.floor(Math.random() * connectors.length); }
      parts.u[p] = u;
      pp[p * 3] = s.a[0] + (s.b[0] - s.a[0]) * u;
      pp[p * 3 + 1] = s.a[1] + (s.b[1] - s.a[1]) * u;
      pp[p * 3 + 2] = s.a[2] + (s.b[2] - s.a[2]) * u;
      // Fade in and out at the ends of each trace so particles do not pop at elbows.
      pa[p] = clamp(Math.min(u, 1 - u) * 6, 0, 1);
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.geometry.attributes.aAlpha.needsUpdate = true;
    (particles.material.uniforms.uOpacity as { value: number }).value = still ? 0 : HERO.particleOpacity;
  };

  const place = (t: number) => {
    const g = groupRef.current;
    if (!g) return;
    const [x, y, z] = blueprint.center;
    g.position.set(x, y + Math.sin(t * 0.4) * HERO.float, z);
    g.rotation.set(HERO.tilt, t * HERO.spin, 0);
  };

  // Reduced motion: a single still frame, no loop.
  useEffect(() => {
    if (!reducedMotion) return;
    place(0.6);
    writeParticles(0, true);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, blueprint]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = delta > 0 ? Math.min(delta, 1 / 30) : 0; // spike guard; NaN or negative deltas become 0
    place(clock.elapsedTime);
    writeParticles(dt, false);
  });

  return (
    <group ref={groupRef}>
      <primitive object={lines} />
      <primitive object={particles} />
    </group>
  );
}
