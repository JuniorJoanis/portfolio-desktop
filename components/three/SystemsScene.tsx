import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import { CAMERA, HERO, PALETTE, TIERS, type Tier } from './sceneConfig';
import { buildHeroLayout, type Layout, type LayoutEnv } from './heroLayout';
import { createNodes, disposeNodes } from './Nodes';
import { createEdges, disposeEdges } from './Edges';
import { createParticles, disposeParticles } from './Particles';
import { clamp, damp, lerp, mulberry32 } from './math';

interface Props {
  tier: Tier;
  reducedMotion: boolean;
}

const LAMBDA = 4; // ~0.75 s to settle
const RING_PLANE_Z = -0.5;

/** Where the hero portrait sits, in world units on the ring plane, relative to the canvas. */
function measurePortrait(canvas: HTMLCanvasElement, aspect: number): LayoutEnv['portrait'] {
  const img = document.querySelector<HTMLElement>('#hero img');
  if (!img) return undefined;
  const r = img.getBoundingClientRect();
  const c = canvas.getBoundingClientRect();
  if (!c.width || !c.height) return undefined;
  const ndcX = ((r.left + r.width / 2 - c.left) / c.width) * 2 - 1;
  const ndcY = -(((r.top + r.height / 2 - c.top) / c.height) * 2 - 1);
  const d = CAMERA.position[2] - RING_PLANE_Z;
  const hh = Math.tan((CAMERA.fov / 2) * (Math.PI / 180)) * d;
  const hw = hh * aspect;
  return { x: ndcX * hw, y: CAMERA.position[1] + ndcY * hh, halfSize: (r.width / c.width) * hw };
}

/** Layout position of node `n`, axis `c`, at time `t`; ring nodes orbit over time. */
function layoutPos(l: Layout, n: number, c: number, t: number): number {
  const { ring } = l;
  if (n < ring.count) {
    const a = (n / ring.count) * Math.PI * 2 + t * HERO.ringRate;
    if (c === 0) return ring.center[0] + Math.cos(a) * ring.radius;
    if (c === 1) return ring.center[1] + Math.sin(a) * ring.radius * 0.9;
    return ring.center[2] + Math.sin(a) * 1.5;
  }
  return l.pos[n * 3 + c];
}

export default function SystemsScene({ tier, reducedMotion }: Props) {
  const { size, gl, invalidate } = useThree();
  const cfg = TIERS[tier];
  const N = cfg.nodes, E = cfg.edges, P = cfg.particles;

  const nodes = useMemo(() => createNodes(N, cfg.sphere), [N, cfg.sphere]);
  const edges = useMemo(() => createEdges(E), [E]);
  const particles = useMemo(() => createParticles(P, gl.getPixelRatio()), [P, gl]);
  useEffect(() => () => { disposeNodes(nodes); }, [nodes]);
  useEffect(() => () => { disposeEdges(edges); }, [edges]);
  useEffect(() => () => { disposeParticles(particles); }, [particles]);

  // The layout depends on the visible width and the portrait position; rebuild on material changes.
  const aspectKey = Math.round((size.width / size.height) * 8) / 8;
  const wide = size.width >= 1024;
  const layout = useMemo(() => {
    const halfH = Math.tan((CAMERA.fov / 2) * (Math.PI / 180)) * CAMERA.position[2];
    const env: LayoutEnv = { nodes: N, edges: E, halfW: halfH * aspectKey, halfH, wide, mobile: tier === 'mobile' };
    env.portrait = measurePortrait(gl.domElement, aspectKey);
    return buildHeroLayout(env);
  }, [N, E, aspectKey, wide, tier, gl]);

  const cur = useMemo(() => ({ pos: new Float32Array(N * 3), snapped: false }), [N]);
  const idle = useMemo(() => {
    const rng = mulberry32(5);
    const freq = new Float32Array(N * 3), phase = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) { freq[i] = 0.3 + rng() * 0.4; phase[i] = rng() * Math.PI * 2; }
    return { freq, phase };
  }, [N]);
  const parts = useMemo(() => {
    const rng = mulberry32(9);
    const u = new Float32Array(P), rate = new Float32Array(P);
    for (let i = 0; i < P; i++) { u[i] = rng(); rate[i] = 0.7 + rng() * 0.6; }
    return { u, rate };
  }, [P]);
  const tmp = useRef({ obj: new Object3D(), color: new Color(), base: new Color(PALETTE.node), lit: new Color(PALETTE.lit) }).current;

  const step = (t: number, dt: number, snap: boolean, still: boolean) => {
    const { obj, color, base, lit } = tmp;
    const idleAmp = still ? 0 : HERO.idle;
    for (let n = 0; n < N; n++) {
      for (let c = 0; c < 3; c++) {
        const target = layoutPos(layout, n, c, t)
          + Math.sin(t * idle.freq[n * 3 + c] + idle.phase[n * 3 + c]) * 0.35 * idleAmp;
        cur.pos[n * 3 + c] = snap ? target : damp(cur.pos[n * 3 + c], target, LAMBDA, dt);
      }
      obj.position.set(cur.pos[n * 3], cur.pos[n * 3 + 1], cur.pos[n * 3 + 2]);
      obj.scale.setScalar(layout.scale[n]);
      obj.updateMatrix();
      nodes.setMatrixAt(n, obj.matrix);
      nodes.setColorAt(n, layout.lit[n] < HERO.litRatio ? color.copy(lit) : color.copy(base));
    }
    nodes.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;

    const ep = edges.geometry.attributes.position.array as Float32Array;
    for (let e = 0; e < E; e++) {
      const a = layout.edges[e * 2], b = layout.edges[e * 2 + 1];
      for (let c = 0; c < 3; c++) {
        ep[e * 6 + c] = cur.pos[a * 3 + c];
        ep[e * 6 + 3 + c] = cur.pos[b * 3 + c];
      }
    }
    edges.geometry.attributes.position.needsUpdate = true;
    (edges.material as { opacity: number }).opacity = HERO.edgeOpacity;

    // Particles ride the edges; collapsed (zero-length) slots hide theirs.
    const pp = particles.geometry.attributes.position.array as Float32Array;
    const pa = particles.geometry.attributes.aAlpha.array as Float32Array;
    for (let p = 0; p < P; p++) {
      const e = p % E;
      let u = parts.u[p] + HERO.particleSpeed * parts.rate[p] * dt;
      if (u >= 1) u -= 1;
      parts.u[p] = u;
      const dx = ep[e * 6 + 3] - ep[e * 6], dy = ep[e * 6 + 4] - ep[e * 6 + 1], dz = ep[e * 6 + 5] - ep[e * 6 + 2];
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      pp[p * 3] = ep[e * 6] + dx * u;
      pp[p * 3 + 1] = ep[e * 6 + 1] + dy * u;
      pp[p * 3 + 2] = ep[e * 6 + 2] + dz * u;
      pa[p] = clamp(len * 1.5 - 0.1, 0, 1);
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.geometry.attributes.aAlpha.needsUpdate = true;
    const uOpacity = particles.material.uniforms.uOpacity as { value: number };
    const target = still ? 0 : HERO.particleOpacity;
    uOpacity.value = snap ? target : lerp(uOpacity.value, target, 1 - Math.exp(-LAMBDA * dt));
  };

  // Reduced motion: a single still frame, no loop.
  useEffect(() => {
    if (!reducedMotion) return;
    step(0, 0, true, true);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, layout]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = delta > 0 ? Math.min(delta, 1 / 30) : 0; // spike guard; NaN or negative deltas become 0
    step(clock.elapsedTime, dt, !cur.snapped, false);
    cur.snapped = true;
  });

  return (
    <>
      <primitive object={nodes} />
      <primitive object={edges} />
      <primitive object={particles} />
    </>
  );
}
