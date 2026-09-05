export type Vec3 = [number, number, number];
export type Tier = 'desktop' | 'mobile';

export const PALETTE = {
  paper: '#FAFAF9',
  node: '#D6D3D1',
  lit: '#059669',
  edge: '#A8A29E',
  particle: '#10B981',
  keyLight: '#FFFFFF',
  keyLightWarm: '#FFF1E0',
} as const;

export const TIERS: Record<Tier, { nodes: number; edges: number; particles: number; sphere: [number, number] }> = {
  desktop: { nodes: 32, edges: 40, particles: 200, sphere: [16, 12] },
  mobile: { nodes: 16, edges: 20, particles: 80, sphere: [10, 8] },
};

export const CAMERA = {
  fov: 38,
  near: 0.1,
  far: 60,
  position: [0, 0.4, 11] as Vec3,
  target: [0, 0.3, 0] as Vec3,
} as const;

/** Tuning for the single hero scene. */
export const HERO = {
  /** Fraction of nodes tinted emerald. */
  litRatio: 0.15,
  /** Amplitude of the time-based sway. */
  idle: 0.35,
  /** Mouse parallax amplitude in camera units. */
  parallax: 1.0,
  /** rad/s orbit of the ring around the portrait. */
  ringRate: 0.15,
  edgeOpacity: 0.35,
  particleOpacity: 0.5,
  /** Edge lengths per second. */
  particleSpeed: 0.08,
  /** 0..1 blend of the key light toward a warm paper tone. */
  warmth: 0.2,
} as const;
