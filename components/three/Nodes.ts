import { Color, InstancedMesh, Matrix4, MeshStandardMaterial, SphereGeometry } from 'three';
import { PALETTE } from './sceneConfig';

/** One instanced mesh for every node. Material color is white so instanceColor is the actual tint. */
export function createNodes(count: number, sphere: [number, number]): InstancedMesh {
  const geometry = new SphereGeometry(1, sphere[0], sphere[1]);
  const material = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0 });
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  const hidden = new Matrix4().makeScale(0, 0, 0);
  const tint = new Color(PALETTE.node);
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, hidden);
    mesh.setColorAt(i, tint);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

export function disposeNodes(mesh: InstancedMesh): void {
  mesh.geometry.dispose();
  (mesh.material as MeshStandardMaterial).dispose();
  mesh.dispose();
}
