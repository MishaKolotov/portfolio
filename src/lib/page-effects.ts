/* Small things CSS cannot do alone. Each one stops when the signal aborts. */

/** First screen or 1080 px, whichever is smaller: the page is laid out for screens, not for tall windows. */
export const screenHeight = (): number => Math.min(window.innerHeight, 1080);

/** Keeps --mx and --my on the surface under the pointer. */
export function lightSurfaces(page: HTMLElement, signal: AbortSignal): void {
  page.addEventListener(
    'pointermove',
    (e) => {
      const lit = (e.target as Element).closest<HTMLElement>('.lit');
      if (!lit) return;
      const box = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', `${e.clientX - box.left}px`);
      lit.style.setProperty('--my', `${e.clientY - box.top}px`);
    },
    { passive: true, signal },
  );
}

/** Project list: one beam slides between the rows. */
export function slideBeam(page: HTMLElement, signal: AbortSignal): void {
  const rows = page.querySelector<HTMLElement>('.rows');
  const beam = rows?.querySelector<HTMLElement>('.beam');
  if (!rows || !beam) return;
  const hide = () => beam.style.setProperty('--o', '0');
  const move = (e: Event) => {
    const li = (e.target as Element).closest('a.row')?.closest('li');
    if (!li) return hide();
    beam.style.setProperty('--y', `${li.offsetTop}px`);
    beam.style.setProperty('--h', `${li.offsetHeight}px`);
    beam.style.setProperty('--o', '1');
  };
  rows.addEventListener('pointerover', move, { signal });
  rows.addEventListener('focusin', move, { signal });
  rows.addEventListener('pointerleave', hide, { signal });
  rows.addEventListener('focusout', hide, { signal });
}

/** Top bar: the line under the menu follows the section on screen, or the pointer. */
export function followSections(page: HTMLElement, signal: AbortSignal): void {
  const bar = page.querySelector<HTMLElement>('.bar');
  const menu = page.querySelector<HTMLElement>('.menu');
  const hero = page.querySelector<HTMLElement>('.hero');
  if (!bar || !menu || !hero) return;
  const items = [...menu.querySelectorAll<HTMLAnchorElement>('[data-sec]')];
  const sections = items.flatMap((a) => {
    const section = page.querySelector(`#${a.dataset.sec}`);
    return section ? [{ a, section }] : [];
  });

  let active: HTMLAnchorElement | null = null;
  const underline = (a: HTMLAnchorElement | null) => {
    for (const item of items) item.classList.toggle('is-on', item === a);
    menu.style.setProperty('--to', a ? '1' : '0');
    if (!a) return;
    const { paddingLeft, paddingRight } = getComputedStyle(a);
    const left = parseFloat(paddingLeft);
    menu.style.setProperty('--tx', `${a.offsetLeft + left}px`);
    menu.style.setProperty('--tw', `${a.offsetWidth - left - parseFloat(paddingRight)}px`);
  };
  for (const a of items) a.addEventListener('pointerenter', () => underline(a), { signal });
  menu.addEventListener('pointerleave', () => underline(active), { signal });

  const look = () => {
    bar.style.setProperty('--bar', hero.getBoundingClientRect().top < -24 ? '1' : '0');
    const line = screenHeight() * 0.45;
    const now = sections.findLast(({ section }) => section.getBoundingClientRect().top < line)?.a ?? null;
    if (now === active) return;
    active = now;
    for (const item of items) {
      if (item === now) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
    underline(now);
  };
  window.addEventListener('scroll', look, { passive: true, signal });
  window.addEventListener('resize', look, { signal });
  look();
}
