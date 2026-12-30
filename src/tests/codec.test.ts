import { describe, expect, it } from 'vitest';
import { decode, encode } from '../lib/codec';
import { DEFAULTS, evaluate, fromDraft, toDraft } from '../lib/templates';
import { runWhitespace } from '../lib/interpreters/whitespace';

describe('codec', () => {
  it('round-trips every template', () => {
    for (const p of Object.values(DEFAULTS)) {
      expect(decode(encode(p))).toEqual(p);
      expect(fromDraft(p.t, toDraft(p))).toEqual(p);
    }
  });
  it('rejects bad and oversized links', () => {
    expect(() => decode('!!!')).toThrow();
    expect(() => decode('a'.repeat(9000))).toThrow('8KB');
  });
  it('runs the whitespace demo and formulas', () => {
    const p = DEFAULTS.ws;
    if (p.t === 'ws') expect(runWhitespace(p.d.program).output).toBe('Hi');
    expect(evaluate('a*(b+1)', { a: 2, b: 3 })).toBe(8);
  });
});
