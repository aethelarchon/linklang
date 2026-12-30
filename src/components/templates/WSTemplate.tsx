'use client';
import BFTemplate from './BFTemplate';
import { runWhitespace } from '@/lib/interpreters/whitespace';

export default function WSTemplate({ program }: { program: string }) {
  const visible = program.replace(/[^ \t\n]/g, '').replace(/ /g, 'S').replace(/\t/g, 'T').replace(/\n/g, 'L\n');
  return (
    <div className="space-y-3">
      <BFTemplate program={program} run={runWhitespace} label="Whitespace" memory="Stack" />
      <details>
        <summary>Show the invisible code (S, T, L)</summary>
        <pre className="out">{visible}</pre>
      </details>
    </div>
  );
}
