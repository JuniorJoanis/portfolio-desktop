import { BufferAttribute, BufferGeometry, LineBasicMaterial, LineSegments } from 'three';

/** One LineSegments with per-vertex color, transparent so it reads as pen on paper. */
export function createLines(positions: Float32Array, colors: Float32Array, opacity: number): LineSegments {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  const material = new LineBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false });
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;
  return lines;
}

export function disposeLines(lines: LineSegments): void {
  lines.geometry.dispose();
  (lines.material as LineBasicMaterial).dispose();
}
