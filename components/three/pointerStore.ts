/** Normalized pointer position in [-1, 1], read every frame for parallax. Mutable on purpose. */
export const pointer = { x: 0, y: 0 };

export function startPointerTracking(): () => void {
  if (!window.matchMedia('(pointer: fine)').matches) return () => {};
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    window.removeEventListener('pointermove', onMove);
    pointer.x = 0;
    pointer.y = 0;
  };
}
