import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { Tier } from './sceneConfig';
import { startPointerTracking } from './pointerStore';
import { useReducedMotion } from './useReducedMotion';

const SceneCanvas = lazy(() => import('./SceneCanvas'));

const MOBILE_BREAKPOINT = 768;
const tierFor = (): Tier => (window.innerWidth < MOBILE_BREAKPOINT ? 'mobile' : 'desktop');

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** If the scene throws for any reason the page simply renders without it. */
class SceneErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.warn('[scene] disabled after error', error); }
  render() { return this.state.failed ? null : this.props.children; }
}

type Phase = 'idle' | 'mount' | 'ready';

/**
 * The only entry point to the 3D layer. Renders an absolutely positioned layer that fills
 * its (position: relative) parent, defers the WebGL chunk until after `load` so the HTML
 * and hero image paint first, and pauses the render loop while off-screen or in a hidden tab.
 */
export default function SceneLoader() {
  const reducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [tier, setTier] = useState<Tier>(tierFor);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    if (!supportsWebGL()) return;
    let timer = 0;
    const schedule = () => { timer = window.setTimeout(() => setPhase('mount'), 200); };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    const onResize = () => setTier(tierFor());
    const onVisibility = () => setHidden(document.hidden);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', schedule);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || phase === 'idle') return;
    const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [phase]);

  useEffect(() => {
    if (phase === 'idle' || reducedMotion) return;
    return startPointerTracking();
  }, [phase, reducedMotion]);

  if (phase === 'idle') return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-1000 ease-out ${
        phase === 'ready' ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <SceneCanvas
            key={tier}
            tier={tier}
            reducedMotion={reducedMotion}
            paused={hidden || offscreen}
            onReady={() => setPhase('ready')}
          />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
}
