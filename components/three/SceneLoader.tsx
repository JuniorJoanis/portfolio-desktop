import React, { Suspense, lazy, useEffect, useState } from 'react';
import type { Tier } from './sceneConfig';
import { startScrollTracking } from './scrollStore';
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
 * The only entry point to the 3D layer. Not lazy itself, but it defers the WebGL chunk
 * until after `load` so the HTML (and the hero image) always paint first.
 */
export default function SceneLoader() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('idle');
  const [tier, setTier] = useState<Tier>(tierFor);
  const [hidden, setHidden] = useState(() => document.hidden);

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
    if (phase === 'idle' || reducedMotion) return;
    return startScrollTracking();
  }, [phase, reducedMotion]);

  if (phase === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-1000 ease-out ${
        phase === 'ready' ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <SceneCanvas
            key={tier}
            tier={tier}
            reducedMotion={reducedMotion}
            hidden={hidden}
            onReady={() => setPhase('ready')}
          />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
}
