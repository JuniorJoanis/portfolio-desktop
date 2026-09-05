export type Vec3 = [number, number, number];
export type Tier = 'desktop' | 'mobile';
export type SceneId =
  | 'hero' | 'proof' | 'problem' | 'solution' | 'services'
  | 'process' | 'cases' | 'about' | 'testimonials' | 'cta';
export type LayoutName = 'drift' | 'tangle' | 'pipeline' | 'stages' | 'clusters' | 'calm' | 'converge';

export interface Keyframe {
  /** Matches the section's `data-scene` attribute. KEYFRAMES must be in DOM order. */
  id: SceneId;
  camera: { position: Vec3; target: Vec3 };
  layout: LayoutName;
  /** Fraction of nodes tinted emerald (per-node priority is decided by the layout). */
  litRatio: number;
  /** Light the layout's hubs one after another as the section is read. */
  litSweep?: boolean;
  /** 0 freezes particles. */
  particleSpeed: number;
  particleOpacity: number;
  edgeOpacity: number;
  nodeScale: number;
  /** Amplitude of time-based sway. */
  idle: number;
  /** Mouse parallax amplitude in camera units. */
  parallax: number;
  /** 0..1 blends the key light from white toward a warm paper tone. */
  warmth: number;
  /** Pushes the whole layout along z; negative sinks it into the fog behind the copy. */
  zOffset: number;
}

export const PALETTE = {
  paper: '#FAFAF9',
  node: '#D6D3D1',
  nodeDark: '#A8A29E',
  lit: '#059669',
  edge: '#A8A29E',
  particle: '#10B981',
  keyLight: '#FFFFFF',
  keyLightWarm: '#FFF1E0',
} as const;

export const TIERS: Record<Tier, { nodes: number; edges: number; particles: number; sphere: [number, number] }> = {
  desktop: { nodes: 48, edges: 72, particles: 360, sphere: [16, 12] },
  mobile: { nodes: 24, edges: 32, particles: 120, sphere: [10, 8] },
};

export const CAMERA = { fov: 38, near: 0.1, far: 60 } as const;

/** Index of the keyframe used as the still image under prefers-reduced-motion. */
export const STILL_KEYFRAME = 3;

export const KEYFRAMES: Keyframe[] = [
  { id: 'hero', camera: { position: [0, 0.4, 11], target: [0, 0.3, 0] }, layout: 'drift',
    litRatio: 0.15, particleSpeed: 0.3, particleOpacity: 0.5, edgeOpacity: 0.35, nodeScale: 1, idle: 0.35, parallax: 1.0, warmth: 0.2, zOffset: 0 },
  { id: 'proof', camera: { position: [0, 0.2, 13], target: [0, 0, 0] }, layout: 'drift',
    litRatio: 0.1, particleSpeed: 0.3, particleOpacity: 0.35, edgeOpacity: 0.2, nodeScale: 0.7, idle: 0.3, parallax: 0.6, warmth: 0.2, zOffset: -3 },
  { id: 'problem', camera: { position: [-1.6, -0.5, 10], target: [0.4, 0, 0] }, layout: 'tangle',
    litRatio: 0, particleSpeed: 0.12, particleOpacity: 0.35, edgeOpacity: 0.28, nodeScale: 0.55, idle: 0.15, parallax: 0.4, warmth: 0, zOffset: -5 },
  { id: 'solution', camera: { position: [0, 0.3, 11.5], target: [0, -0.4, 0] }, layout: 'pipeline',
    litRatio: 0.35, particleSpeed: 1.0, particleOpacity: 0.45, edgeOpacity: 0.22, nodeScale: 0.55, idle: 0.1, parallax: 0.6, warmth: 0.4, zOffset: -5 },
  { id: 'services', camera: { position: [3, 1.2, 10.5], target: [0, -0.6, 0] }, layout: 'pipeline',
    litRatio: 0.5, particleSpeed: 1.0, particleOpacity: 0.45, edgeOpacity: 0.22, nodeScale: 0.55, idle: 0.1, parallax: 0.6, warmth: 0.4, zOffset: -5 },
  { id: 'process', camera: { position: [0, 0.9, 12], target: [0, 0.2, 0] }, layout: 'stages',
    litRatio: 0.15, litSweep: true, particleSpeed: 0.8, particleOpacity: 0.45, edgeOpacity: 0.25, nodeScale: 0.6, idle: 0.1, parallax: 0.5, warmth: 0.5, zOffset: -5 },
  { id: 'cases', camera: { position: [-2, 0.6, 12], target: [0, 0, 0] }, layout: 'clusters',
    litRatio: 0.4, particleSpeed: 0.6, particleOpacity: 0.35, edgeOpacity: 0.2, nodeScale: 0.55, idle: 0.2, parallax: 0.5, warmth: 0.4, zOffset: -5 },
  { id: 'about', camera: { position: [0, 0.2, 12], target: [0, 0, -4] }, layout: 'calm',
    litRatio: 0.1, particleSpeed: 0.2, particleOpacity: 0.2, edgeOpacity: 0.12, nodeScale: 0.5, idle: 0.1, parallax: 0.2, warmth: 0.6, zOffset: -3 },
  { id: 'testimonials', camera: { position: [0, 0.6, 12], target: [0, 0.2, -4] }, layout: 'calm',
    litRatio: 0.1, particleSpeed: 0.15, particleOpacity: 0.2, edgeOpacity: 0.1, nodeScale: 0.5, idle: 0.1, parallax: 0.2, warmth: 0.7, zOffset: -3 },
  { id: 'cta', camera: { position: [0, 0.5, 9], target: [0, 0.9, 0] }, layout: 'converge',
    litRatio: 0.3, particleSpeed: 1.2, particleOpacity: 0.5, edgeOpacity: 0.22, nodeScale: 0.6, idle: 0.15, parallax: 0.3, warmth: 0.9, zOffset: -4 },
];
