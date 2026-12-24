'use client';

import { useEffect } from 'react';
import type { MonthSpan } from '../lib/months';
import { followSections, lightSurfaces, slideBeam } from '../lib/page-effects';
import { startScenes } from '../lib/scenes';

/** Everything that listens to the pointer and the scroll. The page reads and works without it. */
export function PageEffects({ spans }: { spans: Record<string, MonthSpan> }) {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.page');
    if (!page) return;
    const leaving = new AbortController();
    const { signal } = leaving;
    lightSurfaces(page, signal);
    slideBeam(page, signal);
    followSections(page, signal);
    startScenes(page, spans, signal);
    return () => leaving.abort();
  }, [spans]);
  return null;
}
