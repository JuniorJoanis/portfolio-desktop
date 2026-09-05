import type { LayoutName, Vec3 } from './sceneConfig';
import { mulberry32 } from './math';

/**
 * A layout fills fixed-size pools so any two layouts can be lerped index-by-index:
 * a node the layout does not need gets scale 0, an edge slot it does not need
 * collapses to (0, 0). Retracting edges then read as "disconnecting".
 */
export interface Layout {
  pos: Float32Array;     // N * 3
  scale: Float32Array;   // N, world radius (0 hides the node)
  lit: Float32Array;     // N, per-node priority in [0, 1]; lit when < keyframe.litRatio
  edges: Uint16Array;    // E * 2, directed (particles flow a -> b)
  hubs: number;          // leading nodes treated as hubs by litSweep
  ring?: { center: Vec3; radius: number; count: number };
}

export interface LayoutEnv {
  nodes: number;
  edges: number;
  /** Visible half-extents at z = 0 for the hero camera distance. */
  halfW: number;
  halfH: number;
  wide: boolean;
  mobile: boolean;
  /** Hero portrait in world units on the z = -0.5 plane, when it sits beside the copy. */
  portrait?: { x: number; y: number; halfSize: number };
}

class Builder {
  readonly l: Layout;
  readonly rng: () => number;
  private e = 0;

  constructor(env: LayoutEnv, seed: number) {
    this.rng = mulberry32(seed);
    const N = env.nodes;
    const lit = new Float32Array(N);
    for (let i = 0; i < N; i++) lit[i] = this.rng();
    this.l = {
      pos: new Float32Array(N * 3),
      scale: new Float32Array(N),
      lit,
      edges: new Uint16Array(env.edges * 2),
      hubs: 0,
    };
  }

  node(i: number, x: number, y: number, z: number, s: number): void {
    if (i >= this.l.scale.length) return;
    this.l.pos[i * 3] = x;
    this.l.pos[i * 3 + 1] = y;
    this.l.pos[i * 3 + 2] = z;
    this.l.scale[i] = s;
  }

  edge(a: number, b: number): void {
    if (this.e * 2 >= this.l.edges.length) return;
    if (a >= this.l.scale.length || b >= this.l.scale.length) return;
    this.l.edges[this.e * 2] = a;
    this.l.edges[this.e * 2 + 1] = b;
    this.e++;
  }

  get edgesLeft(): number {
    return this.l.edges.length / 2 - this.e;
  }
}

const TAU = Math.PI * 2;

/** Hero: sparse shell of nodes plus a ring that orbits behind the portrait. */
function drift(env: LayoutEnv): Layout {
  const b = new Builder(env, 11);
  const { rng } = b;
  const W = env.halfW;
  const ringCount = env.mobile ? 6 : 8;
  // Orbit just outside the portrait so nodes slide in and out from behind it.
  const p = env.portrait;
  const ring = {
    center: (p ? [p.x, p.y, -0.5] : env.wide ? [W * 0.58, 0.15, -0.5] : [0, -1.2, -1]) as Vec3,
    radius: p ? p.halfSize * 1.28 : env.wide ? 2.3 : 1.7,
    count: ringCount,
  };
  b.l.ring = ring;
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * TAU;
    b.node(i, ring.center[0] + Math.cos(a) * ring.radius, ring.center[1] + Math.sin(a) * ring.radius * 0.9,
      ring.center[2] + Math.sin(a) * 1.5, 0.15 + (i % 3) * 0.04);
  }
  const shell = Math.min(env.nodes - ringCount, env.mobile ? 10 : 18);
  for (let j = 0; j < shell; j++) {
    const i = ringCount + j;
    const x = (rng() * 2 - 1) * W * 0.95;
    const y = (rng() * 2 - 1) * 3.4;
    // Keep the copy column (left) clear: anything there sits far back in the fog, small.
    const behindCopy = env.wide ? x < W * 0.3 : y > -0.5;
    const z = behindCopy ? -8.5 + rng() * 3 : -5 + rng() * 5;
    b.node(i, x, y, z, behindCopy ? 0.07 + rng() * 0.08 : 0.1 + rng() * 0.12);
  }
  // A few nearest-neighbour links among the shell.
  for (let j = 0; j < Math.min(8, shell); j++) {
    const i = ringCount + j;
    let best = -1, bestD = Infinity;
    for (let k = 0; k < shell; k++) {
      const m = ringCount + k;
      if (m === i) continue;
      const dx = b.l.pos[i * 3] - b.l.pos[m * 3], dy = b.l.pos[i * 3 + 1] - b.l.pos[m * 3 + 1], dz = b.l.pos[i * 3 + 2] - b.l.pos[m * 3 + 2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < bestD) { bestD = d; best = m; }
    }
    if (best >= 0) b.edge(i, best);
  }
  return b.l;
}

/** Problem: three dense knots on the right, every edge slot used, a few orphans. */
function tangle(env: LayoutEnv): Layout {
  const b = new Builder(env, 23);
  const { rng } = b;
  const W = env.halfW;
  const centers: Vec3[] = env.mobile
    ? [[W * 0.35, 2.2, -1], [W * 0.5, -2.2, 0.3], [W * 0.1, 0, -3.5]]
    : [[W * 0.42, 2.3, -1], [W * 0.66, 0.6, 0.3], [W * 0.28, 1.0, -3.4]];
  const per = env.mobile ? 5 : 12;
  const knots: number[][] = [];
  let i = 0;
  for (const c of centers) {
    const ids: number[] = [];
    for (let j = 0; j < per; j++) {
      const r = 0.4 + rng() * 1.1;
      const th = rng() * TAU, ph = Math.acos(2 * rng() - 1);
      b.node(i, c[0] + r * Math.sin(ph) * Math.cos(th), c[1] + r * Math.sin(ph) * Math.sin(th), c[2] + r * Math.cos(ph) * 0.7, 0.12 + rng() * 0.16);
      ids.push(i++);
    }
    knots.push(ids);
  }
  const orphans = env.mobile ? 4 : 6;
  for (let j = 0; j < orphans; j++) {
    b.node(i++, -W * 0.75 + rng() * W * 0.55, -3.2 + rng() * 2, -6 + rng() * 2, 0.08 + rng() * 0.08);
  }
  const total = b.l.edges.length / 2;
  const within = Math.floor(total * 0.85);
  for (let e = 0; e < within; e++) {
    const k = knots[e % knots.length];
    const a = k[Math.floor(rng() * k.length)];
    let c = k[Math.floor(rng() * k.length)];
    if (c === a) c = k[(k.indexOf(a) + 1) % k.length];
    b.edge(a, c);
  }
  while (b.edgesLeft > 0) {
    const k1 = knots[Math.floor(rng() * knots.length)], k2 = knots[Math.floor(rng() * knots.length)];
    b.edge(k1[Math.floor(rng() * k1.length)], k2[Math.floor(rng() * k2.length)]);
  }
  return b.l;
}

/** Solution / services: three lanes merging into one trunk, left to right. */
function pipeline(env: LayoutEnv): Layout {
  const b = new Builder(env, 37);
  const { rng } = b;
  const W = env.halfW * 0.95;
  const lanesY = [-1.1, -2.2, -3.3];
  const perLane = env.mobile ? 3 : 4;
  let i = 0;
  const laneEnds: number[] = [];
  for (const y of lanesY) {
    let prev = -1;
    for (let j = 0; j < perLane; j++) {
      const x = -W + (j / (perLane - 1)) * (W * 0.72);
      b.node(i, x, y + (rng() - 0.5) * 0.25, -1 + (rng() - 0.5) * 1.2, 0.15);
      if (prev >= 0) b.edge(prev, i);
      prev = i++;
    }
    laneEnds.push(prev);
  }
  const merge = i++;
  b.node(merge, -W * 0.05, -2.2, -1, 0.26);
  for (const end of laneEnds) b.edge(end, merge);
  const trunkCount = env.mobile ? 2 : 4;
  let prev = merge;
  for (let j = 0; j < trunkCount; j++) {
    const x = W * 0.15 + (j / Math.max(trunkCount - 1, 1)) * (W * 0.45);
    b.node(i, x, -2.2 + (rng() - 0.5) * 0.2, -1 + (rng() - 0.5) * 0.6, 0.17);
    b.edge(prev, i);
    prev = i++;
  }
  const fan = env.mobile ? 3 : 6;
  for (let j = 0; j < fan; j++) {
    const y = -3.6 + (j / (fan - 1)) * 2.8;
    b.node(i, W * 0.85 + rng() * 0.4, y, -1 + (rng() - 0.5) * 2, 0.11 + rng() * 0.06);
    b.edge(prev, i);
    i++;
  }
  return b.l;
}

/** Process: four hubs in a row under the four steps, each with satellites. */
function stages(env: LayoutEnv): Layout {
  const b = new Builder(env, 41);
  const { rng } = b;
  const W = env.halfW * 0.95;
  const hubX = env.mobile ? [-0.6, -0.2, 0.2, 0.6] : [-0.7, -0.23, 0.23, 0.7];
  const y = env.mobile ? -3.2 : -2.9;
  b.l.hubs = 4;
  for (let h = 0; h < 4; h++) b.node(h, hubX[h] * W, y, 0, env.mobile ? 0.3 : 0.42);
  for (let h = 0; h < 3; h++) b.edge(h, h + 1);
  const sats = env.mobile ? 2 : 3;
  let i = 4;
  for (let h = 0; h < 4; h++) {
    for (let s = 0; s < sats; s++) {
      const a = (s / sats) * TAU + h * 0.7 + rng() * 0.4;
      const r = env.mobile ? 0.8 : 1.15;
      b.node(i, hubX[h] * W + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, (rng() - 0.5) * 1.5, 0.12 + rng() * 0.06);
      b.edge(h, i);
      i++;
    }
  }
  return b.l;
}

/** Case studies: four tight mini-graphs, one per corner. */
function clusters(env: LayoutEnv): Layout {
  const b = new Builder(env, 53);
  const { rng } = b;
  const W = env.halfW;
  const corners: Vec3[] = env.mobile
    ? [[-W * 0.55, 3.2, -2], [W * 0.55, 3.2, -2], [-W * 0.55, -3.2, -2], [W * 0.55, -3.2, -2]]
    : [[-W * 0.65, 2.4, -2], [W * 0.65, 2.4, -2], [-W * 0.65, -2.4, -2], [W * 0.65, -2.4, -2]];
  const per = env.mobile ? 4 : 7;
  let i = 0;
  for (const c of corners) {
    const center = i;
    b.node(i++, c[0], c[1], c[2], 0.28);
    const outer: number[] = [];
    for (let j = 0; j < per - 1; j++) {
      const a = (j / (per - 1)) * TAU + rng() * 0.3;
      const r = 0.9 + rng() * 0.4;
      b.node(i, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.85, c[2] + (rng() - 0.5) * 1.2, 0.13 + rng() * 0.06);
      b.edge(center, i);
      outer.push(i++);
    }
    for (let j = 0; j < outer.length; j++) b.edge(outer[j], outer[(j + 1) % outer.length]);
  }
  return b.l;
}

/** About / testimonials: small nodes far back, mostly eaten by the fog. */
function calm(env: LayoutEnv): Layout {
  const b = new Builder(env, 67);
  const { rng } = b;
  const W = env.halfW;
  const count = Math.min(env.nodes, env.mobile ? 12 : 28);
  for (let i = 0; i < count; i++) {
    b.node(i, (rng() * 2 - 1) * W * 1.2, (rng() * 2 - 1) * 3.5, -5 - rng() * 4, 0.1 + rng() * 0.12);
  }
  const links = env.mobile ? 6 : 10;
  for (let e = 0; e < links; e++) {
    const a = Math.floor(rng() * count);
    let c = Math.floor(rng() * count);
    if (c === a) c = (a + 1) % count;
    b.edge(a, c);
  }
  return b.l;
}

/** Final CTA: everything spirals into one bright hub behind the CTA. */
function converge(env: LayoutEnv): Layout {
  const b = new Builder(env, 79);
  const { rng } = b;
  const hub: Vec3 = [0, 0.9, -0.5];
  b.l.hubs = 1;
  b.l.lit[0] = 0;
  b.node(0, hub[0], hub[1], hub[2], env.mobile ? 0.5 : 0.62);
  const step = env.mobile ? 0.2 : 0.11;
  for (let i = 1; i < env.nodes; i++) {
    const a = i * 0.55 + rng() * 0.2;
    const r = 1.5 + i * step;
    b.node(i, hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r * 0.6, hub[2] - i * 0.07, 0.09 + rng() * 0.1);
    b.edge(i, 0);
  }
  return b.l;
}

const GENERATORS: Record<LayoutName, (env: LayoutEnv) => Layout> = {
  drift, tangle, pipeline, stages, clusters, calm, converge,
};

export function buildLayouts(env: LayoutEnv): Record<LayoutName, Layout> {
  const out = {} as Record<LayoutName, Layout>;
  for (const name of Object.keys(GENERATORS) as LayoutName[]) out[name] = GENERATORS[name](env);
  return out;
}
