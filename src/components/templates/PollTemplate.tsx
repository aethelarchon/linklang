'use client';
import { useState } from 'react';
import type { DataOf } from '@/lib/schema';
import { encode } from '@/lib/codec';

export default function PollTemplate({ data, exp }: { data: DataOf<'poll'>; exp?: number }) {
  const [vote, setVote] = useState<number>();
  const [status, setStatus] = useState('');
  async function share() {
    let url = '';
    try {
      url = `${location.origin}/#p=${encode({ v: 1, exp, t: 'poll', d: { ...data, vote } })}`;
      await navigator.clipboard.writeText(url);
      setStatus(`Copied: ${url}`);
    } catch {
      setStatus(url || 'Could not create the link.');
    }
  }
  return (
    <div className="space-y-2">
      <h2 className="text-lg font-bold">{data.question}</h2>
      {data.vote !== undefined && <p className="rounded bg-mark p-2">The sender voted: {data.options[data.vote]}</p>}
      {data.options.map((o, i) => (
        <button key={i} className="inp block text-left" aria-pressed={vote === i} onClick={() => setVote(i)}>
          {o}{vote !== undefined && <span className="float-right">{vote === i ? '100% (your vote)' : '0%'}</span>}
        </button>
      ))}
      {vote !== undefined && <button className="btn" onClick={share}>Share my vote</button>}
      <p className="break-all text-sm" aria-live="polite">{status}</p>
    </div>
  );
}
