import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Matrix4, Object3D, type InstancedMesh } from 'three';
import { KEYFRAMES, PALETTE, STILL_KEYFRAME, TIERS, type Keyframe, type Tier } from './sceneConfig';
import { buildLayouts, type Layout, type LayoutEnv } from './layouts';
import { createNodes, disposeNodes } from './Nodes';
import { createEdges, disposeEdges } from './Edges';
import { createParticles, disposeParticles } from './Particles';
import { scroll } from './scrollStore';
import { clamp, damp, lerp, mulberry32, smoothstep } from './math';

interface Props {
  tier: Tier;
  reducedMotion: boolean;
}

const LAMBDA = 4;           // ~0.75 s to settle
const HERO_DISTANCE = 11;   // camera z at the hero keyframe, used to size layouts to the viewport
const RING_RATE = 0.15;     // rad/s orbit of the portrait ring
const PARTICLE_RATE = 0.25; // edge lengths per second at particleSpeed 1

/** Where the hero portrait sits, in world units on the z = -0.5 plane seen from the hero camera. */
function measurePortrait(aspect: number, wide: boolean): LayoutEnv['portrait'] {
  if (!wide) return undefined;
  const img = document.querySelector<HTMLElement>('#hero img');
  if (!img) return undefined;
  const r = img.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + window.scrollY + r.height / 2; // page coords: the hero is at the top of the page
  const ndcX = (cx / window.innerWidth) * 2 - 1;
  const ndcY = -((cy / window.innerHeight) * 2 - 1);
  const d = HERO_DISTANCE + 0.5;
  const hh = Math.tan((38 / 2) * (Math.PI / 180)) * d;
  const hw = hh * aspect;
  return { x: ndcX * hw, y: 0.4 + ndcY * hh, halfSize: (r.width / window.innerWidth) * hw };
}

/** Layout position of node `n`, axis `c`, at time `t` (rings orbit over time). */
function layoutPos(l: Layout, n: number, c: number, t: number): number {
  const ring = l.ring;
  if (ring && n < ring.count) {
    const a = (n / ring.count) * Math.PI * 2 + t * RING_RATE;
    if (c === 0) return ring.center[0] + Math.cos(a) * ring.radius;
    if (c === 1) return ring.center[1] + Math.sin(a) * ring.radius * 0.9;
    return ring.center[2] + Math.sin(a) * 1.5;
  }
  return l.pos[n * 3 + c];
}

/** Target lit amount (0..1) of node `n` for keyframe `kf` at keyframe index `ki`. */
function litOf(l: Layout, kf: Keyframe, ki: number, n: number): number {
  if (kf.litSweep && n < l.hubs) {
    if (scroll.section < ki) return 0;
    if (scroll.section > ki) return 1;
    const th = 0.1 + (n / l.hubs) * 0.8;
    return smoothstep(th - 0.06, th + 0.06, scroll.local);
  }
  return l.lit[n] < kf.litRatio ? 1 : 0;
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

  // Layouts depend on the visible width so they are rebuilt when the aspect ratio changes materially.
  const aspect = size.width / size.height;
  const aspectKey = Math.round(aspect * 8) / 8;
  const wide = size.width >= 1024;
  const layouts = useMemo(() => {
    const halfH = Math.tan((38 / 2) * (Math.PI / 180)) * HERO_DISTANCE;
    const env: LayoutEnv = { nodes: N, edges: E, halfW: halfH * aspectKey, halfH, wide, mobile: tier === 'mobile' };
    env.portrait = measurePortrait(aspectKey, wide);
    return buildLayouts(env);
  }, [N, E, aspectKey, wide, tier]);

  // Current (damped) state and per-node idle sway parameters.
  const cur = useMemo(() => ({
    pos: new Float32Array(N * 3),
    scale: new Float32Array(N),
    lit: new Float32Array(N),
    snapped: false,
  }), [N]);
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

  const tmp = useRef({ obj: new Object3D(), m: new Matrix4(), color: new Color(), base: new Color(PALETTE.node), lit: new Color(PALETTE.lit) }).current;

  const step = (k: number, t: number, dt: number, snap: boolean) => {
    const last = KEYFRAMES.length - 1;
    const i = clamp(Math.floor(k), 0, last);
    const f = clamp(k - i, 0, 1);
    const a = KEYFRAMES[i], b = KEYFRAMES[Math.min(i + 1, last)];
    const la = layouts[a.layout], lb = layouts[b.layout];
    const idleAmp = lerp(a.idle, b.idle, f);
    const nodeScale = lerp(a.nodeScale, b.nodeScale, f);
    const zOffset = lerp(a.zOffset, b.zOffset, f);
    const { obj, color, base, lit } = tmp;
    const mesh = nodes as InstancedMesh;

    for (let n = 0; n < N; n++) {
      for (let c = 0; c < 3; c++) {
        const target = lerp(layoutPos(la, n, c, t), layoutPos(lb, n, c, t), f)
          + Math.sin(t * idle.freq[n * 3 + c] + idle.phase[n * 3 + c]) * 0.35 * idleAmp
          + (c === 2 ? zOffset : 0);
        cur.pos[n * 3 + c] = snap ? target : damp(cur.pos[n * 3 + c], target, LAMBDA, dt);
      }
      const sTarget = lerp(la.scale[n], lb.scale[n], f) * nodeScale;
      cur.scale[n] = snap ? sTarget : damp(cur.scale[n], sTarget, LAMBDA, dt);
      const lTarget = lerp(litOf(la, a, i, n), litOf(lb, b, Math.min(i + 1, last), n), f);
      cur.lit[n] = snap ? lTarget : damp(cur.lit[n], lTarget, LAMBDA, dt);

      obj.position.set(cur.pos[n * 3], cur.pos[n * 3 + 1], cur.pos[n * 3 + 2]);
      obj.scale.setScalar(Math.max(cur.scale[n], 0));
      obj.updateMatrix();
      mesh.setMatrixAt(n, obj.matrix);
      mesh.setColorAt(n, color.copy(base).lerp(lit, cur.lit[n]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    // Edges glide between endpoints: each slot lerps from layout A's pair to layout B's pair.
    const ep = edges.geometry.attributes.position.array as Float32Array;
    for (let e = 0; e < E; e++) {
      const a0 = la.edges[e * 2], a1 = la.edges[e * 2 + 1], b0 = lb.edges[e * 2], b1 = lb.edges[e * 2 + 1];
      for (let c = 0; c < 3; c++) {
        ep[e * 6 + c] = lerp(cur.pos[a0 * 3 + c], cur.pos[b0 * 3 + c], f);
        ep[e * 6 + 3 + c] = lerp(cur.pos[a1 * 3 + c], cur.pos[b1 * 3 + c], f);
      }
    }
    edges.geometry.attributes.position.needsUpdate = true;
    const edgeMat = edges.material as { opacity: number };
    const eTarget = lerp(a.edgeOpacity, b.edgeOpacity, f);
    edgeMat.opacity = snap ? eTarget : damp(edgeMat.opacity, eTarget, LAMBDA, dt);

    // Particles ride the edges; collapsed (zero-length) edges hide their particles.
    const speed = lerp(a.particleSpeed, b.particleSpeed, f) * PARTICLE_RATE;
    const pp = particles.geometry.attributes.position.array as Float32Array;
    const pa = particles.geometry.attributes.aAlpha.array as Float32Array;
    for (let p = 0; p < P; p++) {
      const e = p % E;
      let u = parts.u[p] + speed * parts.rate[p] * dt;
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
    const pTarget = reducedMotion ? 0 : lerp(a.particleOpacity, b.particleOpacity, f);
    const uOpacity = particles.material.uniforms.uOpacity as { value: number };
    uOpacity.value = snap ? pTarget : damp(uOpacity.value, pTarget, LAMBDA, dt);
  };

  // Reduced motion: one still frame at the pipeline keyframe, no loop.
  useEffect(() => {
    if (!reducedMotion) return;
    step(STILL_KEYFRAME, 0, 0, true);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, layouts]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const dt = delta > 0 ? Math.min(delta, 1 / 30) : 0; // spike guard; NaN or negative deltas become 0
    step(scroll.k, clock.elapsedTime, dt, !cur.snapped);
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
