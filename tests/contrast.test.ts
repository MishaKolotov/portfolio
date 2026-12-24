import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast, over, type RGB } from '../src/lib/contrast';

const css = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');

/** A colour token of a rule, written as a six digit hex. */
function token(rule: string, name: string): RGB {
  const body = new RegExp(`(?:^|\\n)${rule.replace(/[.:]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';
  const hex = new RegExp(`--${name}\\s*:\\s*#([0-9a-f]{6});`, 'i').exec(body)?.[1];
  if (!hex) throw new Error(`--${name} is not a six digit hex in ${rule}`);
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;

describe('WCAG contrast helpers', () => {
  it('black on white is 21, same colour is 1', () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrast([10, 20, 30], [10, 20, 30])).toBeCloseTo(1, 5);
  });
  it('over blends by alpha', () => {
    expect(over([255, 255, 255, 0.5], [0, 0, 0])).toEqual([127.5, 127.5, 127.5]);
  });
});

describe('text on the night part, WCAG AA', () => {
  /* The page colour and the lightest blue the gradients and the cards reach under text. */
  const backgrounds = { night: token(':root', 'night'), card: rgb('#101c40') };
  it.each(['ink', 'soft', 'mute', 'faint', 'ice', 'pearl', 'amber'])('--%s >= 4.5', (name) => {
    for (const [where, bg] of Object.entries(backgrounds)) expect(contrast(token(':root', name), bg), where).toBeGreaterThanOrEqual(4.5);
  });
  it('dark text on both ends of the sun button', () => {
    for (const end of ['amber', 'ember']) expect(contrast(token(':root', 'coal'), token(':root', end)), end).toBeGreaterThanOrEqual(4.5);
  });
});

describe('text on the light part, WCAG AA', () => {
  it.each(['ink', 'mute'])('--%s >= 4.5 on the darkest sky under text', (name) => {
    expect(contrast(token('.day', name), rgb('#dfe9fb'))).toBeGreaterThanOrEqual(4.5);
  });
});
