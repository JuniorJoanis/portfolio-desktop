import { BufferAttribute, BufferGeometry, DynamicDrawUsage, LineBasicMaterial, LineSegments } from 'three';
import { PALETTE } from './sceneConfig';

/** One LineSegments for every edge slot; the position buffer is rewritten each frame. */
export function createEdges(count: number): LineSegments {
  const geometry = new BufferGeometry();
  const positions = new BufferAttribute(new Float32Array(count * 2 * 3), 3);
  positions.setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  const material = new LineBasicMaterial({ color: PALETTE.edge, transparent: true, opacity: 0, depthWrite: false });
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;
  return lines;
}

export function disposeEdges(lines: LineSegments): void {
  lines.geometry.dispose();
  (lines.material as LineBasicMaterial).dispose();
}
