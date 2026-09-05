export type Vec3 = [number, number, number];
export type Tier = 'desktop' | 'mobile';

export const PALETTE = {
  paper: '#FAFAF9',
  line: '#A8A29E',
  lit: '#059669',
  particle: '#10B981',
} as const;

export const TIERS: Record<Tier, { satellites: number; farBlocks: number; particles: number }> = {
  desktop: { satellites: 7, farBlocks: 5, particles: 140 },
  mobile: { satellites: 5, farBlocks: 2, particles: 60 },
};

export const CAMERA = {
  fov: 38,
  near: 0.1,
  far: 60,
  position: [0, 0.4, 11] as Vec3,
  target: [0, 0.3, 0] as Vec3,
} as const;

/** Tuning for the hero blueprint scene. */
export const HERO = {
  /** rad/s rotation of the block cluster around its vertical axis. */
  spin: 0.07,
  /** Fixed tilt of the cluster, radians, for the isometric read. */
  tilt: 0.42,
  /** Amplitude of the slow vertical float, world units. */
  float: 0.12,
  /** Mouse parallax amplitude in camera units. */
  parallax: 1.0,
  lineOpacity: 0.55,
  particleOpacity: 0.7,
  /** Connector lengths per second. */
  particleSpeed: 0.12,
} as const;
