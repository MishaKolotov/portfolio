'use client';

import { useEffect, useRef, useState } from 'react';

interface Result {
  label: string;
  passes: number;
}

interface Props {
  total: number;
  shipped: Result;
  old: Result;
  unit: string;
  text: string;
  plus: { figure: string; text: string };
}

/** Sixty postings a scorer must not lose, one pane each: amber ones are what the new scorer gained. */
export function Scorer({ total, shipped, old, unit, text, plus }: Props) {
  const [isOld, setIsOld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  /* On the first look the old result shows for a second, then the panes it was missing light up. */
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (touched.current) return;
        setIsOld(true);
        timer = setTimeout(() => {
          if (!touched.current) setIsOld(false);
        }, 1100);
      },
      { threshold: 0.65 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const pick = (value: boolean) => () => {
    touched.current = true;
    setIsOld(value);
  };
  const passes = (isOld ? old : shipped).passes;
  const pane = (i: number) => (i < old.passes ? 'a' : i < passes ? 'b' : undefined);

  return (
    <div className="score" ref={box}>
      <div className={isOld ? 'seg old' : 'seg'}>
        <button type="button" aria-pressed={!isOld} onClick={pick(false)}>
          {shipped.label}
        </button>
        <button type="button" aria-pressed={isOld} onClick={pick(true)}>
          {old.label}
        </button>
      </div>
      <p className="tally" aria-live="polite">
        <b>{passes}</b> <span className="of">{unit}</span>
      </p>
      <div className="panes" role="img" aria-label={`${passes} ${unit} this scorer`}>
        {Array.from({ length: total }, (_, i) => (
          <i
            key={i}
            className={pane(i)}
            style={i >= old.passes && i < shipped.passes ? { transitionDelay: `${(i - old.passes) * 55}ms` } : undefined}
          />
        ))}
      </div>
      <p>{text}</p>
      <p className="plus">
        <b>{plus.figure}</b> <span className="of">{plus.text}</span>
      </p>
    </div>
  );
}
