import { z } from 'zod';

const short = z.string().max(200);
const id = z.string().regex(/^[A-Za-z_]\w{0,20}$/);
const unique = (a: { id: string }[]) => new Set(a.map((f) => f.id)).size === a.length;
const v = z.literal(1);
const exp = z.number().int().positive().optional(); // expiry, ms since epoch
const code = z.object({ program: z.string().max(20000) });

export const payloadSchema = z.discriminatedUnion('t', [
  z.object({ v, exp, t: z.literal('bf'), d: code }),
  z.object({ v, exp, t: z.literal('ws'), d: code }),
  z.object({ v, exp, t: z.literal('calc'), d: z.object({
    title: short,
    fields: z.array(z.object({ id, label: short, default: z.number().finite() })).min(2).max(4).refine(unique, 'Field ids must be unique'),
    formula: short.min(1),
  }) }),
  z.object({ v, exp, t: z.literal('form'), d: z.object({
    title: short,
    fields: z.array(z.object({
      id, label: short, type: z.enum(['text', 'number', 'select', 'checkbox']),
      options: z.array(short).max(20).optional(),
    }).refine((f) => f.type !== 'select' || !!f.options?.length, 'A select field needs options'))
      .min(1).max(12).refine(unique, 'Field ids must be unique'),
  }) }),
  z.object({ v, exp, t: z.literal('poll'), d: z.object({
    question: short, options: z.array(short.min(1)).min(2).max(6), vote: z.number().int().min(0).max(5).optional(),
  }).refine((d) => d.vote === undefined || d.vote < d.options.length, 'Invalid vote') }),
  z.object({ v, exp, t: z.literal('game'), d: z.object({
    title: short, message: short, speed: z.number().int().min(1).max(15), goal: z.number().int().min(1).max(50),
    walls: z.string().regex(/^[.#]{144}$/),
  }).refine((d) => d.walls.startsWith('....'), 'Keep the first four cells of the top row empty')
    .refine((d) => d.walls.split('.').length - 1 >= d.goal + 3, 'Not enough open cells for that goal') }),
  z.object({ v, exp, t: z.literal('text'), d: z.object({ text: z.string().max(20000) }) }),
]);

export type Payload = z.infer<typeof payloadSchema>;
export type TemplateType = Payload['t'];
export type DataOf<T extends TemplateType> = Extract<Payload, { t: T }>['d'];
