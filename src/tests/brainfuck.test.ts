import { describe, expect, it } from 'vitest';
import { runBrainfuck } from '../lib/interpreters/brainfuck';
import { DEFAULTS } from '../lib/templates';

describe('brainfuck', () => {
  it('prints Hello World', () => {
    const p = DEFAULTS.bf;
    if (p.t === 'bf') expect(runBrainfuck(p.d.program).output).toBe('Hello World!\n');
  });
  it('echoes input', () => expect(runBrainfuck(',[.,]', 'abc').output).toBe('abc'));
  it('stops infinite loops', () => expect(runBrainfuck('+[]').error).toContain('step limit'));
  it('reports bad brackets and bounds', () => {
    expect(runBrainfuck('[').error).toBeDefined();
    expect(runBrainfuck('<').error).toBeDefined();
  });
});

describe('brainfuck trace', () => {
  it('records each step and caps at 50,000', () => {
    expect(runBrainfuck('+>+', '', true).trace?.map((s) => s.active)).toEqual([0, 0, 1, 1]);
    expect(runBrainfuck('+[]', '', true).trace).toHaveLength(50_001);
  });
});
