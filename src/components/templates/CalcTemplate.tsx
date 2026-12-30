'use client';
import { useState } from 'react';
import type { DataOf } from '@/lib/schema';
import { evaluate } from '@/lib/templates';

export default function CalcTemplate({ data }: { data: DataOf<'calc'> }) {
  const [values, setValues] = useState(data.fields.map((f) => String(f.default)));
  let result: string;
  try {
    const n = evaluate(data.formula, Object.fromEntries(data.fields.map((f, i) => [f.id, Number(values[i])])));
    result = Number.isFinite(n) ? String(+n.toFixed(8)) : 'Cannot divide by zero';
  } catch (e) {
    result = e instanceof Error ? e.message : 'Invalid formula';
  }
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">{data.title}</h2>
      {data.fields.map((f, i) => (
        <label key={f.id} className="block">{f.label}
          <input className="inp" type="number" value={values[i]} onChange={(e) => setValues(values.map((v, j) => (i === j ? e.target.value : v)))} />
        </label>
      ))}
      <output className="block text-3xl font-bold text-link">{result}</output>
    </div>
  );
}
