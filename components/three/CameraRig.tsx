import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, DirectionalLight, Vector3 } from 'three';
import { CAMERA, HERO, PALETTE } from './sceneConfig';
import { pointer } from './pointerStore';
import { damp } from './math';

interface Props {
  reducedMotion: boolean;
}

/** Fixed hero camera with damped mouse parallax, plus the warm key light. */
export default function CameraRig({ reducedMotion }: Props) {
  const { camera, invalidate } = useThree();
  const lightRef = useRef<DirectionalLight>(null);
  const s = useRef({ px: 0, py: 0, target: new Vector3(...CAMERA.target) }).current;

  const place = (px: number, py: number) => {
    camera.position.set(CAMERA.position[0] + px, CAMERA.position[1] + py, CAMERA.position[2]);
    camera.lookAt(s.target);
  };

  useEffect(() => {
    if (lightRef.current) lightRef.current.color.copy(new Color(PALETTE.keyLight)).lerp(new Color(PALETTE.keyLightWarm), HERO.warmth);
    place(0, 0);
    if (reducedMotion) invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = delta > 0 ? Math.min(delta, 1 / 30) : 0;
    s.px = damp(s.px, pointer.x * 0.45 * HERO.parallax, 4, dt);
    s.py = damp(s.py, pointer.y * 0.25 * HERO.parallax, 4, dt);
    place(s.px, s.py);
  });

  return <directionalLight ref={lightRef} position={[4, 6, 5]} intensity={1.3} />;
}
