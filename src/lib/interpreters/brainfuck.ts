export const MAX_STEPS = 1_000_000;
export const TAPE = 30_000;
export const MAX_OUT = 100_000;
export const TRACE_CAP = 50_000;
export interface Snapshot { step: number; op: string; cells: number[]; start: number; active: number; out: string; note?: string }
export interface RunResult { output: string; steps: number; error?: string; trace?: Snapshot[] }

export function runBrainfuck(src: string, input = '', record = false): RunResult {
  const code = src.replace(/[^<>+\-.,[\]]/g, '');
  const jump: number[] = [];
  const open: number[] = [];
  for (let i = 0; i < code.length; i++) {
    if (code[i] === '[') open.push(i);
    if (code[i] === ']') {
      const j = open.pop();
      if (j === undefined) return { output: '', steps: 0, error: 'Unmatched ]' };
      jump[i] = j;
      jump[j] = i;
    }
  }
  if (open.length) return { output: '', steps: 0, error: 'Unmatched [' };

  const tape = new Uint8Array(TAPE);
  const bytes = new TextEncoder().encode(input);
  const out: number[] = [];
  let p = 0, pc = 0, read = 0, steps = 0;
  const limit = record ? TRACE_CAP : MAX_STEPS;
  const trace: Snapshot[] | undefined = record ? [] : undefined;
  const live = new TextDecoder();
  let shown = '';
  const snap = (op: string) => {
    const start = Math.max(0, Math.min(p - 8, TAPE - 16));
    trace?.push({ step: steps, op, start, active: p, cells: Array.from(tape.subarray(start, start + 16)), out: shown });
  };
  const done = (error?: string): RunResult => ({ output: new TextDecoder().decode(new Uint8Array(out)), steps, error, trace });
  snap('start');

  for (; pc < code.length; pc++) {
    if (steps >= limit) return done(`Stopped at the ${limit.toLocaleString('en-US')} step limit (infinite loop?)`);
    steps++;
    const op = code[pc];
    switch (op) {
      case '>': if (++p >= TAPE) return done('Pointer moved past the end of the tape'); break;
      case '<': if (--p < 0) return done('Pointer moved before cell 0'); break;
      case '+': tape[p]++; break;
      case '-': tape[p]--; break;
      case '.':
        if (out.length >= MAX_OUT) return done('Output limit reached');
        out.push(tape[p]);
        if (record) shown += live.decode(new Uint8Array([tape[p]]), { stream: true });
        break;
      case ',': tape[p] = bytes[read++] ?? 0; break;
      case '[': if (!tape[p]) pc = jump[pc]; break;
      case ']': if (tape[p]) pc = jump[pc]; break;
    }
    snap(op);
  }
  return done();
}
