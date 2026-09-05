import { Canvas, useFrame } from '@react-three/fiber';
import { CAMERA, KEYFRAMES, PALETTE, type Tier } from './sceneConfig';
import CameraRig from './CameraRig';
import SystemsScene from './SystemsScene';
import { update } from './scrollStore';

/** Reads the page scroll once per frame, before the camera and scene callbacks. */
function ScrollSync() {
  useFrame(() => update(), -10);
  return null;
}

interface Props {
  tier: Tier;
  reducedMotion: boolean;
  hidden: boolean;
  onReady: () => void;
}

/**
 * Lazy entry for the 3D layer. Everything that imports `three` sits behind this file
 * so the blog and /desktop routes never pay for it.
 */
export default function SceneCanvas({ tier, reducedMotion, hidden, onReady }: Props) {
  const frameloop = reducedMotion ? 'demand' : hidden ? 'never' : 'always';

  return (
    <Canvas
      dpr={tier === 'mobile' ? [1, 1.25] : [1, 1.5]}
      flat
      frameloop={frameloop}
      camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: KEYFRAMES[0].camera.position }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power', stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady();
      }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <fog attach="fog" args={[PALETTE.paper, 9, 24]} />
      <hemisphereLight args={['#FFFFFF', '#E7E5E4', 1.1]} />
      <ambientLight intensity={0.35} />
      {/* The CSS grid paper continues into depth as a faint floor that dissolves into the fog. */}
      <gridHelper
        args={[60, 60, '#D6D3D1', '#E7E5E4']}
        position={[0, -3.5, 0]}
        material-transparent
        material-opacity={0.35}
        material-depthWrite={false}
      />
      {!reducedMotion && <ScrollSync />}
      <CameraRig reducedMotion={reducedMotion} />
      <SystemsScene tier={tier} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
