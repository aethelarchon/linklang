import { MAX_STEPS, TAPE, MAX_OUT, TRACE_CAP, type RunResult, type Snapshot } from './brainfuck';

// s = space, t = tab, l = linefeed
const OPS = {
  ss: 'push', sls: 'dup', sts: 'copy', slt: 'swap', sll: 'drop', stl: 'slide',
  tsss: 'add', tsst: 'sub', tssl: 'mul', tsts: 'div', tstt: 'mod', tts: 'store', ttt: 'load',
  lss: 'label', lst: 'call', lsl: 'jmp', lts: 'jz', ltt: 'jn', ltl: 'ret', lll: 'end',
  tlss: 'outc', tlst: 'outn', tlts: 'readc', tltt: 'readn',
} as const;
type Op = (typeof OPS)[keyof typeof OPS];
interface Ins { op: Op; num: number; label: string }

function parse(src: string): Ins[] {
  const c = src.replace(/[^ \t\n]/g, '').replace(/ /g, 's').replace(/\t/g, 't').replace(/\n/g, 'l');
  const table = new Map<string, Op>(Object.entries(OPS));
  const list: Ins[] = [];
  let i = 0;
  const arg = () => {
    const end = c.indexOf('l', i);
    if (end < 0) throw new Error('Unterminated number or label');
    const a = c.slice(i, end);
    i = end + 1;
    return a;
  };
  while (i < c.length) {
    let key = '';
    while (!table.has(key)) {
      if (i >= c.length || key.length >= 4) throw new Error(`Unknown instruction near token ${i}`);
      key += c[i++];
    }
    const op = table.get(key)!;
    const ins: Ins = { op, num: 0, label: '' };
    if (op === 'push' || op === 'copy' || op === 'slide') {
      const a = arg();
      const n = a.length > 1 ? parseInt(a.slice(1).replace(/s/g, '0').replace(/t/g, '1'), 2) : 0;
      if (!Number.isSafeInteger(n)) throw new Error('Number is too large');
      ins.num = a[0] === 't' ? -n : n;
    } else if (['label', 'call', 'jmp', 'jz', 'jn'].includes(op)) ins.label = arg();
    list.push(ins);
  }
  return list;
}

export function runWhitespace(src: string, input = '', record = false): RunResult {
  let output = '', steps = 0, pos = 0;
  const limit = record ? TRACE_CAP : MAX_STEPS;
  const trace: Snapshot[] | undefined = record ? [] : undefined;
  try {
    const code = parse(src);
    const labels = new Map<string, number>();
    code.forEach((x, i) => {
      if (x.op !== 'label') return;
      if (labels.has(x.label)) throw new Error('Duplicate label');
      labels.set(x.label, i);
    });
    const stack: number[] = [], calls: number[] = [];
    const heap = new Map<number, number>();
    const push = (n: number) => {
      if (!Number.isSafeInteger(n)) throw new Error('Integer overflow');
      if (stack.length >= TAPE) throw new Error('Stack limit reached');
      stack.push(n);
    };
    const pop = () => {
      const n = stack.pop();
      if (n === undefined) throw new Error('Stack is empty');
      return n;
    };
    const addr = (a: number) => {
      if (a < 0 || a >= TAPE) throw new Error('Heap address out of range');
      return a;
    };
    const target = (l: string) => {
      const t = labels.get(l);
      if (t === undefined) throw new Error('Missing label');
      return t;
    };
    const print = (s: string) => {
      if (output.length >= MAX_OUT) throw new Error('Output limit reached');
      output += s;
    };
    const snap = (op: string) => {
      if (!trace) return;
      const start = Math.max(0, stack.length - 16);
      const note = 'heap ' + ([...heap].slice(-8).map(([k, v]) => `${k}:${v}`).join(' ') || 'empty');
      trace.push({ step: steps, op, start, active: stack.length - 1, cells: stack.slice(start), out: output, note });
    };
    snap('start');
    for (let pc = 0; pc < code.length; pc++) {
      if (steps >= limit) throw new Error(`Stopped at the ${limit.toLocaleString('en-US')} step limit (infinite loop?)`);
      steps++;
      const { op, num, label } = code[pc];
      switch (op) {
        case 'push': push(num); break;
        case 'dup': { const a = pop(); push(a); push(a); break; }
        case 'copy':
          if (num < 0 || num >= stack.length) throw new Error('Copy out of range');
          push(stack[stack.length - 1 - num]); break;
        case 'swap': { const b = pop(), a = pop(); push(b); push(a); break; }
        case 'drop': pop(); break;
        case 'slide': {
          const top = pop();
          stack.length -= num < 0 ? stack.length : Math.min(num, stack.length);
          push(top); break;
        }
        case 'add': case 'sub': case 'mul': case 'div': case 'mod': {
          const b = pop(), a = pop();
          if (!b && (op === 'div' || op === 'mod')) throw new Error('Division by zero');
          push(op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b
            : op === 'div' ? Math.floor(a / b) : ((a % b) + b) % b);
          break;
        }
        case 'store': { const val = pop(); heap.set(addr(pop()), val); break; }
        case 'load': push(heap.get(addr(pop())) ?? 0); break;
        case 'label': break;
        case 'call':
          if (calls.length >= TAPE) throw new Error('Call stack limit reached');
          calls.push(pc); pc = target(label); break;
        case 'jmp': pc = target(label); break;
        case 'jz': if (pop() === 0) pc = target(label); break;
        case 'jn': if (pop() < 0) pc = target(label); break;
        case 'ret': {
          const r = calls.pop();
          if (r === undefined) throw new Error('Return without call');
          pc = r; break;
        }
        case 'end': snap(op); return { output, steps, trace };
        case 'outc': {
          const n = pop();
          if (n < 0 || n > 0x10ffff) throw new Error('Invalid character code');
          print(String.fromCodePoint(n)); break;
        }
        case 'outn': print(String(pop())); break;
        case 'readc': {
          const a = addr(pop());
          const ch = input.codePointAt(pos);
          if (ch !== undefined) pos += ch > 0xffff ? 2 : 1;
          heap.set(a, ch ?? -1); break;
        }
        case 'readn': {
          const a = addr(pop());
          const nl = input.indexOf('\n', pos);
          const end = nl < 0 ? input.length : nl;
          const line = input.slice(pos, end).trim();
          const n = Number(line);
          if (!line || !Number.isSafeInteger(n)) throw new Error('Input is not an integer');
          pos = end + 1;
          heap.set(a, n); break;
        }
      }
      snap(op);
    }
    throw new Error('Program ended without the end instruction');
  } catch (e) {
    return { output, steps, trace, error: e instanceof Error ? e.message : 'Run failed' };
  }
}
