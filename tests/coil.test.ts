import { describe, expect, it } from 'vitest';
import { experience, gigawork } from '../src/content';
import { coilSpans } from '../src/lib/coil-spans';
import { formatSpan, monthIndex, nextMonthIndex } from '../src/lib/months';
import { pagePose } from '../src/lib/scenes';

describe('months', () => {
  it('January 2016 is the first pane, twelve panes make a turn', () => {
    expect(monthIndex('2016-01')).toBe(0);
    expect(monthIndex('2016-12')).toBe(11);
    expect(monthIndex('2017-01')).toBe(12);
  });
  it('the empty pane is the month after the current one', () => {
    expect(nextMonthIndex(new Date(2026, 11, 24))).toBe(monthIndex('2027-01'));
  });
  it('prints a span the short way', () => {
    expect(formatSpan('2026-02', '2026-06')).toBe('Feb to Jun 2026');
    expect(formatSpan('2021-08', '2025-02')).toBe('Aug 2021 to Feb 2025');
  });
  it('rejects what is not a month', () => {
    expect(() => monthIndex('2026-13')).toThrow('not a month');
    expect(() => monthIndex('2026-2')).toThrow('not a month');
  });
});

describe('months that light up', () => {
  const spans = coilSpans();
  it('every job and GigaWork have some, in the right order', () => {
    expect(Object.keys(spans).sort()).toEqual([gigawork.id, ...experience.map((r) => r.id)].sort());
    for (const [id, [first, last]] of Object.entries(spans)) {
      expect(first, id).toBeGreaterThanOrEqual(0);
      expect(last, id).toBeGreaterThanOrEqual(first);
    }
  });
  it('jobs are listed from the last one to the first', () => {
    const ends = experience.map((r) => monthIndex(r.to));
    expect(ends).toEqual([...ends].sort((a, b) => b - a));
  });
});

describe('where the page is', () => {
  const at = (...ys: number[]) => pagePose(ys.map((y, i) => ({ name: 'abc'[i], y })));
  it('rests on the first block above it and on the last one below it', () => {
    expect(at(10, 500, 900)).toEqual({ a: 'a', b: 'a', u: 0 });
    expect(at(-900, -500, -10)).toEqual({ a: 'c', b: 'c', u: 0 });
  });
  it('travels between two blocks, slow at both ends', () => {
    expect(at(-50, 450, 900)).toEqual({ a: 'a', b: 'b', u: 0 });
    expect(at(-250, 250, 900)).toMatchObject({ a: 'a', b: 'b', u: 0.5 });
    expect(at(-450, 50, 900)).toEqual({ a: 'a', b: 'b', u: 1 });
  });
});
