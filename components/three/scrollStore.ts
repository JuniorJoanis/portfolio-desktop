import { clamp, smoothstep } from './math';

/**
 * Scroll + pointer state for the scene. The frame loop calls update() once per frame
 * (see ScrollSync in SceneCanvas), so there is no scroll listener to throttle.
 * Plain mutable object on purpose: no React state, no re-renders, no scroll hijack.
 * `k` is a float in keyframe-index space (section index + blend toward the next).
 */
export interface ScrollState {
  y: number;
  progress: number;
  section: number;
  local: number;
  k: number;
  mx: number;
  my: number;
}

export const scroll: ScrollState = { y: 0, progress: 0, section: 0, local: 0, k: 0, mx: 0, my: 0 };

interface SectionRect { top: number; height: number }
let sections: SectionRect[] = [];

export function measure(): void {
  const y = window.scrollY;
  sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]')).map((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + y, height: Math.max(r.height, 1) };
  });
}

export function update(): void {
  if (!sections.length) return;
  const vh = window.innerHeight;
  const y = window.scrollY;
  const center = y + vh * 0.5;
  const maxScroll = document.documentElement.scrollHeight - vh;

  scroll.y = y;
  scroll.progress = maxScroll > 0 ? clamp(y / maxScroll, 0, 1) : 0;

  let i = sections.findIndex((s) => center < s.top + s.height);
  if (i < 0) i = sections.length - 1;
  const s = sections[i];

  scroll.section = i;
  scroll.local = clamp((center - s.top) / s.height, 0, 1);
  // Hold a section's own keyframe for its first ~60%, then blend toward the next one.
  scroll.k = Math.min(i + smoothstep(0.6, 1, scroll.local), sections.length - 1);
}

/** Keeps section rects fresh and tracks the pointer. Returns a full cleanup. */
export function startScrollTracking(): () => void {
  const onResize = () => { measure(); update(); };
  const onPointer = (e: PointerEvent) => {
    scroll.mx = (e.clientX / window.innerWidth) * 2 - 1;
    scroll.my = -((e.clientY / window.innerHeight) * 2 - 1);
  };

  measure();
  update();

  // Body height changes (e.g. the Services "See deliverables" expander) shift every section below.
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  ro?.observe(document.body);
  window.addEventListener('resize', onResize);
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true });

  return () => {
    ro?.disconnect();
    window.removeEventListener('resize', onResize);
    if (finePointer) window.removeEventListener('pointermove', onPointer);
    scroll.mx = 0;
    scroll.my = 0;
  };
}
