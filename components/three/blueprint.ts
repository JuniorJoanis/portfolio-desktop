import type { Vec3 } from './sceneConfig';
import { PALETTE } from './sceneConfig';
import { mulberry32 } from './math';
import { Color } from 'three';

/** Straight line segment in cluster space; particles travel a -> b. */
export interface Segment { a: Vec3; b: Vec3 }

export interface Blueprint {
  /** Line segment endpoints, 6 floats per segment. */
  positions: Float32Array;
  /** RGB per vertex, matching `positions`. */
  colors: Float32Array;
  /** Connector segments only, for particles. */
  connectors: Segment[];
  /** Cluster center in world units (z is the plane behind the portrait). */
  center: Vec3;
}

export interface BlueprintEnv {
  satellites: number;
  farBlocks: number;
  /** Visible half-extents at z = 0 from the hero camera. */
  halfW: number;
  wide: boolean;
  /** Portrait center and half-size in world units on the z = -0.5 plane, when measured. */
  portrait?: { x: number; y: number; halfSize: number };
}

type Box = { c: Vec3; s: Vec3; lit: boolean };

const stone = new Color(PALETTE.line);
const lit = new Color(PALETTE.lit);

class Lines {
  pos: number[] = [];
  col: number[] = [];
  seg(a: Vec3, b: Vec3, color: Color): void {
    this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    this.col.push(color.r, color.g, color.b, color.r, color.g, color.b);
  }
  /** The 12 edges of an axis-aligned box. */
  box({ c, s, lit: isLit }: Box): void {
    const [x, y, z] = c, [hx, hy, hz] = [s[0] / 2, s[1] / 2, s[2] / 2];
    const color = isLit ? lit : stone;
    const P = (i: number): Vec3 => [x + (i & 1 ? hx : -hx), y + (i & 2 ? hy : -hy), z + (i & 4 ? hz : -hz)];
    for (let i = 0; i < 8; i++) {
      if (!(i & 1)) this.seg(P(i), P(i | 1), color);
      if (!(i & 2)) this.seg(P(i), P(i | 2), color);
      if (!(i & 4)) this.seg(P(i), P(i | 4), color);
    }
  }
  /** Axis-aligned elbow path a -> b (x, then y, then z), like a schematic trace. */
  elbow(a: Vec3, b: Vec3, color: Color): Segment[] {
    const p1: Vec3 = [b[0], a[1], a[2]];
    const p2: Vec3 = [b[0], b[1], a[2]];
    const out: Segment[] = [];
    for (const [s, e] of [[a, p1], [p1, p2], [p2, b]] as [Vec3, Vec3][]) {
      if (s[0] === e[0] && s[1] === e[1] && s[2] === e[2]) continue;
      this.seg(s, e, color);
      out.push({ a: s, b: e });
    }
    return out;
  }
}

/**
 * A system diagram drawn in pen: a core block, satellite blocks around it at
 * different heights, elbow connectors, plus a few far blocks for depth.
 * Built in cluster space around the origin; the scene positions and rotates it.
 */
export function buildBlueprint(env: BlueprintEnv): Blueprint {
  const rng = mulberry32(17);
  const lines = new Lines();
  const p = env.portrait;
  const center: Vec3 = p ? [p.x, p.y, -0.5] : env.wide ? [env.halfW * 0.58, 0.15, -0.5] : [0, -1.2, -1];
  const R = p ? p.halfSize * 1.2 : env.wide ? 2.4 : 1.7;

  const core: Box = { c: [0, 0, 0], s: [R * 0.55, R * 0.32, R * 0.55], lit: false };
  const boxes: Box[] = [core];
  const litIndex = new Set([1, 4]);
  for (let i = 0; i < env.satellites; i++) {
    const a = (i / env.satellites) * Math.PI * 2 + rng() * 0.5;
    const r = R * (0.85 + rng() * 0.35);
    const y = (rng() * 2 - 1) * R * 0.55;
    const w = R * (0.18 + rng() * 0.22);
    boxes.push({ c: [Math.cos(a) * r, y, Math.sin(a) * r], s: [w, w * (0.6 + rng() * 0.8), w], lit: litIndex.has(i) });
  }
  for (const b of boxes) lines.box(b);

  const connectors: Segment[] = [];
  const face = (b: Box, toward: Vec3): Vec3 => {
    // Leave from the box face nearest to the destination along x, so traces do not start inside a block.
    const dir = Math.sign(toward[0] - b.c[0]) || 1;
    return [b.c[0] + (dir * b.s[0]) / 2, b.c[1], b.c[2]];
  };
  for (let i = 1; i < boxes.length; i++) {
    const b = boxes[i];
    // Every satellite links to the core; every other one also links to its neighbour.
    connectors.push(...lines.elbow(face(b, core.c), face(core, b.c), b.lit ? lit : stone));
    if (i % 2 === 0 && i + 1 < boxes.length) {
      const n = boxes[i + 1];
      connectors.push(...lines.elbow(face(b, n.c), face(n, b.c), stone));
    }
  }

  // Far blocks: small, deep, behind the cluster, for depth. Kept on the portrait side.
  for (let i = 0; i < env.farBlocks; i++) {
    const w = R * (0.12 + rng() * 0.12);
    const x = (rng() * 2 - 1) * R * 2.2;
    const y = (rng() * 2 - 1) * R * 1.4;
    lines.box({ c: [x, y, -R * (2.5 + rng() * 2)], s: [w, w * 0.8, w], lit: false });
  }

  return {
    positions: new Float32Array(lines.pos),
    colors: new Float32Array(lines.col),
    connectors,
    center,
  };
}
