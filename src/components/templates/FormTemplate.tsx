'use client';
import { useState, type FormEvent } from 'react';
import type { DataOf } from '@/lib/schema';

export default function FormTemplate({ data }: { data: DataOf<'form'> }) {
  const [rows, setRows] = useState<[string, string][]>();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setRows(data.fields.map((f) => [f.label, f.type === 'checkbox' ? (fd.has(f.id) ? 'Yes' : 'No') : String(fd.get(f.id) ?? '')]));
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-lg font-bold">{data.title}</h2>
      {data.fields.map((f) => (
        <label key={f.id} className="block">{f.label}{' '}
          {f.type === 'select' ? (
            <select className="inp" name={f.id}>{f.options?.map((o, i) => <option key={i}>{o}</option>)}</select>
          ) : (
            <input className={f.type === 'checkbox' ? '' : 'inp'} type={f.type} name={f.id} />
          )}
        </label>
      ))}
      <button className="btn">Show answers</button>
      {rows && (
        <dl className="out">{rows.map(([k, v], i) => <div key={i}><dt className="inline">{k}: </dt><dd className="inline">{v}</dd></div>)}</dl>
      )}
      <p className="text-sm text-ink/60">Answers are not sent anywhere.</p>
    </form>
  );
}
