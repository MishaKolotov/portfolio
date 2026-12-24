'use client';

import { useState } from 'react';

/** Stops everything that moves by itself. The scenes and the CSS animations look at the class on the page. */
export function CalmButton() {
  const [calm, setCalm] = useState(false);
  const toggle = () => {
    document.querySelector('.page')?.classList.toggle('is-paused', !calm);
    setCalm(!calm);
  };
  return (
    <button className="calm" type="button" aria-pressed={calm} aria-label="Pause motion" onClick={toggle}>
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path d={calm ? 'M3 1.5 12 7 3 12.5Z' : 'M3 2h2.6v10H3zM8.4 2H11v10H8.4z'} />
      </svg>
    </button>
  );
}
