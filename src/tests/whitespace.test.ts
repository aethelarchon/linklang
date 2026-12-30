import { describe, expect, it } from 'vitest';
import { runWhitespace } from '../lib/interpreters/whitespace';
import { fromSTL } from '../lib/templates';

describe('whitespace', () => {
  it('prints a number', () => expect(runWhitespace(fromSTL('SSSTSTL TLST LLL')).output).toBe('5'));
  it('stops infinite loops', () => expect(runWhitespace(fromSTL('LSSSL LSLSL')).error).toContain('step limit'));
  it('reports an empty stack', () => expect(runWhitespace(fromSTL('TLST')).error).toBe('Stack is empty'));
});

describe('whitespace trace', () => {
  it('records the stack and output', () => {
    const t = runWhitespace(fromSTL('SSSTSTL TLST LLL'), '', true).trace;
    expect(t?.[1].cells).toEqual([5]);
    expect(t?.at(-1)?.out).toBe('5');
  });
});
