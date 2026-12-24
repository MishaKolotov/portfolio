/** Calendar months as numbers: 0 is January 2016, the first pane of the coil. */
export const YEAR0 = 2016;

/** A month written as "2026-02". */
export type YearMonth = `${number}-${number}`;
/** First and last month, both included. */
export type MonthSpan = readonly [first: number, last: number];

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parts(ym: YearMonth): [year: number, month: number] {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  const month = m ? Number(m[2]) : 0;
  if (!m || month < 1 || month > 12) throw new Error(`not a month: "${ym}"`);
  return [Number(m[1]), month];
}

export function monthIndex(ym: YearMonth): number {
  const [year, month] = parts(ym);
  return (year - YEAR0) * 12 + month - 1;
}

/** The pane after the current month: the empty one. */
export function nextMonthIndex(now: Date): number {
  return (now.getFullYear() - YEAR0) * 12 + now.getMonth() + 1;
}

/** "Feb to Jun 2026", or "Aug 2021 to Feb 2025" when the years differ. */
export function formatSpan(from: YearMonth, to: YearMonth): string {
  const [y1, m1] = parts(from);
  const [y2, m2] = parts(to);
  return `${NAMES[m1 - 1]}${y1 === y2 ? '' : ` ${y1}`} to ${NAMES[m2 - 1]} ${y2}`;
}
