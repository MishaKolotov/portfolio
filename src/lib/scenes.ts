import type { Coil, CoilOptions, Frame, PagePose } from './coil';
import { nextMonthIndex, type MonthSpan } from './months';
import { screenHeight } from './page-effects';

const clamp01 = (u: number): number => Math.min(1, Math.max(0, u));
/** Still near both ends, quick in the middle: the coil rests while a job is being read. */
const ease = (u: number): number => {
  const x = clamp01((u - 0.2) / 0.6);
  return x * x * (3 - 2 * x);
};

/** Where the page is: between which two marked blocks the middle of the screen stands. */
export function pagePose(blocks: { name: string; y: number }[]): PagePose {
  const after = blocks.findIndex((b) => b.y > 0);
  if (after === 0) return { a: blocks[0].name, b: blocks[0].name, u: 0 };
  const a = blocks.at(after === -1 ? -1 : after - 1)!;
  const b = after === -1 ? a : blocks[after];
  return { a: a.name, b: b.name, u: a === b ? 0 : ease(-a.y / (b.y - a.y)) };
}

/** Holds "Open to a new role" next to the empty pane. */
function placeLabel(label: HTMLElement, stage: HTMLElement, next: number, { pane, pose }: Frame): void {
  const p = pane(next, 1.03);
  const w = label.offsetWidth, h = label.offsetHeight;
  /* Up to 48 px above the pane, down to 30 when the top bar is close. No room at all: sit to its left. */
  const gap = Math.min(48, p.y - h - 80);
  const side = gap < 30;
  const x = side ? p.x - w - 104 : Math.min(stage.clientWidth - w - 20, p.x - w + 26);
  const y = side ? Math.max(84, p.y - h / 2) : p.y - h - gap;
  const shift = stage.getBoundingClientRect().top - label.parentElement!.getBoundingClientRect().top;
  label.classList.toggle('side', side);
  label.style.setProperty('--gap', `${(gap - 4).toFixed(1)}px`);
  label.style.opacity = String(clamp01(1 - 4 * (pose.a === 'hero' ? pose.u : 1)));
  label.style.transform = `translate(${x.toFixed(1)}px, ${(y + shift).toFixed(1)}px)`;
}

/** Two views of one coil: behind the first screen and the jobs, and behind the last screen. */
export function startScenes(page: HTMLElement, spans: Record<string, MonthSpan>, signal: AbortSignal): void {
  const stage = page.querySelector<HTMLCanvasElement>('.stage canvas');
  const ring = page.querySelector<HTMLCanvasElement>('.ring canvas');
  const label = page.querySelector<HTMLElement>('.open.fly');
  if (!stage || !ring || !label) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const next = nextMonthIndex(new Date());
  const marks = [...page.querySelectorAll<HTMLElement>('[data-pose]')];
  const scenes: Coil[] = [];
  /** The one behind the page follows the pointer, the one at the end does not. */
  let behind: Coil | null = null;

  let highlight: string | null = null;
  const light = (e: Event) => { highlight = (e.target as Element).closest('[data-hi]')?.getAttribute('data-hi') ?? null; };
  const dark = () => { highlight = null; };

  const where = (): PagePose => {
    const box = stage.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    return pagePose(marks.map((m) => {
      const r = m.getBoundingClientRect();
      return { name: m.dataset.pose!, y: r.top + r.height / 2 - middle };
    }));
  };
  /* On a phone the text sits on top of the scene, so the scene steps back once the page moves. */
  const veil = (narrow: boolean): number => {
    if (!narrow) return 1;
    const scrolled = -marks[0].getBoundingClientRect().top;
    return 1 - 0.91 * ease(0.2 + 0.6 * clamp01(scrolled / 220));
  };

  /** Without WebGL the gradient behind the canvas stays, and the label stands still. */
  const giveUp = () => label.classList.add('is-still');

  const common = { next, spans, isPaused: () => page.classList.contains('is-paused') };
  const views: { canvas: HTMLCanvasElement; margin: string; options: Omit<CoilOptions, 'reduced'>; onFail?: () => void }[] = [
    {
      canvas: stage,
      margin: '0px',
      options: { ...common, getPose: where, getHighlight: () => highlight, getVeil: veil, onFrame: (f) => placeLabel(label, stage, next, f) },
      onFail: giveUp,
    },
    { canvas: ring, margin: '240px', options: { ...common, getPose: () => ({ a: 'contact', b: 'contact', u: 0 }) } },
  ];

  const open = async () => {
    if (signal.aborted) return;
    const { mountCoil } = await import('./coil').catch(() => ({ mountCoil: null }));
    if (signal.aborted) return;
    if (!mountCoil) return giveUp();

    page.addEventListener('pointermove', (e) => {
      behind?.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / screenHeight()) * 2 - 1);
    }, { passive: true, signal });
    page.addEventListener('pointerover', light, { signal });
    page.addEventListener('focusin', light, { signal });
    page.addEventListener('pointerleave', dark, { signal });
    page.addEventListener('focusout', dark, { signal });
    still.addEventListener('change', () => scenes.forEach((s) => s.setReduced(still.matches)), { signal });

    for (const { canvas, margin, options, onFail } of views) {
      let coil: Coil | null = null;
      const fail = () => { coil?.stop(); coil = null; seen.disconnect(); canvas.classList.remove('is-live'); label.classList.remove('is-live'); onFail?.(); };
      const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return coil?.stop();
        if (!coil) {
          try { coil = mountCoil(canvas, { ...options, reduced: still.matches }); } catch { coil = null; }
          if (!coil) return fail();
          scenes.push(coil);
          canvas.classList.add('is-live');
          if (canvas === stage) {
            behind = coil;
            label.classList.add('is-live');
          }
        }
        coil.start();
      }, { rootMargin: margin });
      seen.observe(canvas);
      canvas.addEventListener('webglcontextlost', fail, { signal });
      signal.addEventListener('abort', () => { seen.disconnect(); coil?.stop(); });
    }
  };

  /* The text comes first. The scene loads when the page has loaded and the browser is idle. */
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => void open(), { timeout: 1500 }) : setTimeout(() => void open(), 200));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true, signal });
}
