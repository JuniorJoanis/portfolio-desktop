import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, NormalBlending, Points, ShaderMaterial, type IUniform } from 'three';
import { PALETTE } from './sceneConfig';

const vertexShader = /* glsl */ `
  attribute float aAlpha;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * uPixelRatio * (300.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
    vAlpha = aAlpha;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.15, d) * uOpacity * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

export interface ParticleUniforms extends Record<string, IUniform> {
  uSize: { value: number };
  uPixelRatio: { value: number };
  uColor: { value: Color };
  uOpacity: { value: number };
}

/** Soft emerald discs that travel along edges. Normal blending: additive reads as neon on paper. */
export function createParticles(count: number, pixelRatio: number): Points<BufferGeometry, ShaderMaterial> {
  const geometry = new BufferGeometry();
  const positions = new BufferAttribute(new Float32Array(count * 3), 3);
  positions.setUsage(DynamicDrawUsage);
  const alphas = new BufferAttribute(new Float32Array(count), 1);
  alphas.setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  geometry.setAttribute('aAlpha', alphas);
  const uniforms: ParticleUniforms = {
    uSize: { value: 0.13 },
    uPixelRatio: { value: pixelRatio },
    uColor: { value: new Color(PALETTE.particle) },
    uOpacity: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}

export function disposeParticles(points: Points<BufferGeometry, ShaderMaterial>): void {
  points.geometry.dispose();
  points.material.dispose();
}
