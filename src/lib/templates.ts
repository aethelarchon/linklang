import { payloadSchema, type Payload, type TemplateType } from './schema';

export type Draft = Record<string, string>;
export const fromSTL = (s: string) => s.replace(/[^STL]/g, '').replace(/S/g, ' ').replace(/T/g, '\t').replace(/L/g, '\n');

export const TEMPLATES: { type: TemplateType; name: string; blurb: string; esolang?: boolean }[] = [
  { type: 'bf', name: 'Brainfuck', blurb: 'Eight commands, one link', esolang: true },
  { type: 'ws', name: 'Whitespace', blurb: 'An invisible program', esolang: true },
  { type: 'calc', name: 'Calculator', blurb: 'Your own formula' },
  { type: 'form', name: 'Form', blurb: 'Answers stay on the device' },
  { type: 'poll', name: 'Poll', blurb: 'Vote and pass it on' },
  { type: 'game', name: 'Byte-Arcade', blurb: 'Design a snake maze' },
  { type: 'text', name: 'Text page', blurb: 'Simple markdown' },
];

export const DEFAULTS: Record<TemplateType, Payload> = {
  bf: { v: 1, t: 'bf', d: { program: '++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+.>++.' } },
  ws: { v: 1, t: 'ws', d: { program: fromSTL('SSSTSSTSSSL TLSS SSSTTSTSSTL TLSS LLL') } },
  calc: { v: 1, t: 'calc', d: { title: 'Bill with tip', fields: [{ id: 'bill', label: 'Bill', default: 500 }, { id: 'tip', label: 'Tip %', default: 10 }], formula: 'bill+bill*tip/100' } },
  form: { v: 1, t: 'form', d: { title: 'RSVP', fields: [{ id: 'name', label: 'Name', type: 'text' }, { id: 'meal', label: 'Meal', type: 'select', options: ['Veg', 'Chicken'] }, { id: 'come', label: 'I will attend', type: 'checkbox' }] } },
  poll: { v: 1, t: 'poll', d: { question: 'Tabs or spaces?', options: ['Tabs', 'Spaces'] } },
  game: { v: 1, t: 'game', d: { title: 'Snake maze', message: 'You win!', speed: 5, goal: 5, walls: Array.from({ length: 144 }, (_, i) => ([40, 41, 42, 43, 100, 101, 102, 103].includes(i) ? '#' : '.')).join('') } },
  text: { v: 1, t: 'text', d: { text: '# Hello\nThis page **lives** in its *link*.\n- No server\n- [About Brainfuck](https://esolangs.org/wiki/Brainfuck)' } },
};

const lines = (s = '') => s.split('\n').map((x) => x.trim()).filter(Boolean);

export function toDraft(p: Payload): Draft {
  switch (p.t) {
    case 'bf': case 'ws': return { program: p.d.program };
    case 'calc': return { title: p.d.title, formula: p.d.formula, fields: p.d.fields.map((f) => `${f.id}|${f.label}|${f.default}`).join('\n') };
    case 'form': return { title: p.d.title, fields: p.d.fields.map((f) => `${f.id}|${f.label}|${f.type}|${f.options?.join(';') ?? ''}`).join('\n') };
    case 'poll': return { question: p.d.question, options: p.d.options.join('\n') };
    case 'game': return { title: p.d.title, message: p.d.message, speed: String(p.d.speed), goal: String(p.d.goal), walls: p.d.walls };
    case 'text': return { text: p.d.text };
  }
}

export function fromDraft(t: TemplateType, x: Draft): Payload {
  const rows = lines(x.fields).map((l) => l.split('|').map((s) => s.trim()));
  const d = t === 'calc' ? { title: x.title, formula: x.formula, fields: rows.map(([id, label, n]) => ({ id, label, default: Number(n) })) }
    : t === 'form' ? { title: x.title, fields: rows.map(([id, label, type, o]) => ({ id, label, type, options: o ? o.split(';') : undefined })) }
    : t === 'poll' ? { question: x.question, options: lines(x.options) }
    : t === 'game' ? { title: x.title, message: x.message, walls: x.walls, speed: Number(x.speed), goal: Number(x.goal) }
    : x;
  return payloadSchema.parse({ v: 1, t, d });
}

// Safe recursive-descent parser for + - * / and parentheses
export function evaluate(formula: string, vars: Record<string, number>): number {
  const tokens = formula.match(/\d+(\.\d+)?|[A-Za-z_]\w*|\S/g) ?? [];
  let i = 0;
  const factor = (): number => {
    const t = tokens[i++];
    if (t === '-') return -factor();
    if (t === '(') {
      const n = expr();
      if (tokens[i++] !== ')') throw new Error('Missing )');
      return n;
    }
    if (t && /^\d/.test(t)) return Number(t);
    if (t && Object.prototype.hasOwnProperty.call(vars, t)) return vars[t];
    throw new Error(`Unexpected "${t ?? 'end of formula'}"`);
  };
  const term = (): number => {
    let n = factor();
    while (tokens[i] === '*' || tokens[i] === '/') n = tokens[i++] === '*' ? n * factor() : n / factor();
    return n;
  };
  function expr(): number {
    let n = term();
    while (tokens[i] === '+' || tokens[i] === '-') n = tokens[i++] === '+' ? n + term() : n - term();
    return n;
  }
  const result = expr();
  if (i < tokens.length) throw new Error(`Unexpected "${tokens[i]}"`);
  return result;
}
