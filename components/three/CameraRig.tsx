import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, DirectionalLight, Vector3 } from 'three';
import { KEYFRAMES, PALETTE, STILL_KEYFRAME } from './sceneConfig';
import { scroll } from './scrollStore';
import { clamp, damp, lerp } from './math';

interface Props {
  reducedMotion: boolean;
}

const LAMBDA = 3;

/** Damps the camera toward the blended keyframe, adds mouse parallax, warms the key light. */
export default function CameraRig({ reducedMotion }: Props) {
  const { camera, invalidate } = useThree();
  const lightRef = useRef<DirectionalLight>(null);
  const s = useRef({
    pos: new Vector3(),
    target: new Vector3(),
    px: 0,
    py: 0,
    warmth: 0,
    snapped: false,
    tmpA: new Vector3(),
    tmpB: new Vector3(),
    white: new Color(PALETTE.keyLight),
    warm: new Color(PALETTE.keyLightWarm),
  }).current;

  const step = (k: number, dt: number, snap: boolean) => {
    const last = KEYFRAMES.length - 1;
    const i = clamp(Math.floor(k), 0, last);
    const f = clamp(k - i, 0, 1);
    const a = KEYFRAMES[i], b = KEYFRAMES[Math.min(i + 1, last)];

    s.tmpA.fromArray(a.camera.position).lerp(s.tmpB.fromArray(b.camera.position), f);
    if (snap) s.pos.copy(s.tmpA); else s.pos.lerp(s.tmpA, 1 - Math.exp(-LAMBDA * dt));
    s.tmpA.fromArray(a.camera.target).lerp(s.tmpB.fromArray(b.camera.target), f);
    if (snap) s.target.copy(s.tmpA); else s.target.lerp(s.tmpA, 1 - Math.exp(-LAMBDA * dt));

    const par = reducedMotion ? 0 : lerp(a.parallax, b.parallax, f);
    s.px = snap ? 0 : damp(s.px, scroll.mx * 0.45 * par, 4, dt);
    s.py = snap ? 0 : damp(s.py, scroll.my * 0.25 * par, 4, dt);

    camera.position.set(s.pos.x + s.px, s.pos.y + s.py, s.pos.z);
    camera.lookAt(s.target);

    const wTarget = lerp(a.warmth, b.warmth, f);
    s.warmth = snap ? wTarget : damp(s.warmth, wTarget, LAMBDA, dt);
    if (lightRef.current) lightRef.current.color.copy(s.white).lerp(s.warm, s.warmth);
  };

  useEffect(() => {
    if (!reducedMotion) return;
    step(STILL_KEYFRAME, 0, true);
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    step(scroll.k, delta > 0 ? Math.min(delta, 1 / 30) : 0, !s.snapped);
    s.snapped = true;
  });

  return <directionalLight ref={lightRef} position={[4, 6, 5]} intensity={1.3} />;
}
