import type { Vec3 } from './sceneConfig';
import { mulberry32 } from './math';

export interface Layout {
  pos: Float32Array;     // N * 3
  scale: Float32Array;   // N, world radius (0 hides the node)
  lit: Float32Array;     // N, per-node priority in [0, 1]; lit when < HERO.litRatio
  edges: Uint16Array;    // E * 2, directed (particles flow a -> b); unused slots collapse to (0, 0)
  ring: { center: Vec3; radius: number; count: number };
}

export interface LayoutEnv {
  nodes: number;
  edges: number;
  /** Visible half-extents at z = 0 from the hero camera. */
  halfW: number;
  halfH: number;
  wide: boolean;
  mobile: boolean;
  /** Portrait center and half-size in world units on the z = -0.5 plane, when measured. */
  portrait?: { x: number; y: number; halfSize: number };
}

const TAU = Math.PI * 2;

/**
 * Hero: a ring of nodes orbiting just outside the portrait, a sparse shell of nodes
 * around it, and a few far, small nodes behind the copy so that column stays clear.
 */
export function buildHeroLayout(env: LayoutEnv): Layout {
  const rng = mulberry32(11);
  const N = env.nodes, E = env.edges, W = env.halfW;
  const pos = new Float32Array(N * 3);
  const scale = new Float32Array(N);
  const lit = new Float32Array(N);
  const edges = new Uint16Array(E * 2);
  for (let i = 0; i < N; i++) lit[i] = rng();
  let e = 0;
  const edge = (a: number, b: number) => {
    if (e < E && a < N && b < N) { edges[e * 2] = a; edges[e * 2 + 1] = b; e++; }
  };
  const node = (i: number, x: number, y: number, z: number, s: number) => {
    if (i >= N) return;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; scale[i] = s;
  };

  const ringCount = env.mobile ? 6 : 8;
  const p = env.portrait;
  const ring = {
    center: (p ? [p.x, p.y, -0.5] : env.wide ? [W * 0.58, 0.15, -0.5] : [0, -1.2, -1]) as Vec3,
    radius: p ? p.halfSize * 1.28 : env.wide ? 2.3 : 1.7,
    count: ringCount,
  };
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * TAU;
    node(i, ring.center[0] + Math.cos(a) * ring.radius, ring.center[1] + Math.sin(a) * ring.radius * 0.9,
      ring.center[2] + Math.sin(a) * 1.5, 0.15 + (i % 3) * 0.04);
    edge(i, (i + 1) % ringCount); // the orbit itself, so particles travel around the portrait
  }

  const shell = Math.min(N - ringCount, env.mobile ? 8 : 16);
  for (let j = 0; j < shell; j++) {
    const i = ringCount + j;
    const x = (rng() * 2 - 1) * W * 0.95;
    const y = (rng() * 2 - 1) * 3.4;
    const behindCopy = env.wide ? x < W * 0.3 : y > -0.5;
    const z = behindCopy ? -8.5 + rng() * 3 : -5 + rng() * 5;
    node(i, x, y, z, behindCopy ? 0.07 + rng() * 0.08 : 0.1 + rng() * 0.12);
  }
  // A few nearest-neighbour links among the shell.
  for (let j = 0; j < Math.min(8, shell); j++) {
    const i = ringCount + j;
    let best = -1, bestD = Infinity;
    for (let k = 0; k < shell; k++) {
      const m = ringCount + k;
      if (m === i) continue;
      const dx = pos[i * 3] - pos[m * 3], dy = pos[i * 3 + 1] - pos[m * 3 + 1], dz = pos[i * 3 + 2] - pos[m * 3 + 2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < bestD) { bestD = d; best = m; }
    }
    if (best >= 0) edge(i, best);
  }

  return { pos, scale, lit, edges, ring };
}
