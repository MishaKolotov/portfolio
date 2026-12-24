import { experience, gigawork } from '../content';
import { monthIndex, type MonthSpan } from './months';

/** "To now": the scene has no panes after the current month, so any later one will do. */
const NOW = Number.MAX_SAFE_INTEGER;

/** Months that light up on the coil: every job, and my own product. */
export function coilSpans(): Record<string, MonthSpan> {
  const spans: Record<string, MonthSpan> = { [gigawork.id]: [monthIndex(gigawork.from), NOW] };
  for (const role of experience) spans[role.id] = [monthIndex(role.from), monthIndex(role.to)];
  return spans;
}
