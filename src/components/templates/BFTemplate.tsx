'use client';
import { useEffect, useState } from 'react';
import { runBrainfuck, type RunResult, type Snapshot } from '@/lib/interpreters/brainfuck';

function Debugger({ trace, memory }: { trace: Snapshot[]; memory: string }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(10);
  const last = trace.length - 1;
  const s = trace[Math.min(at, last)];

  useEffect(() => {
    if (!playing) return;
    if (at >= last) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setAt(at + 1), 1000 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, at, speed, last]);

  const jump = (n: number) => { setPlaying(false); setAt(Math.max(0, Math.min(last, n))); };
  const key = 'rounded border border-green-400 px-3 py-1 disabled:opacity-40';

  return (
    <div className="space-y-2 rounded-md bg-black p-3 font-mono text-sm text-green-400">
      <p>step {s.step}/{trace[last].step} · op {s.op}</p>
      <p>{memory}</p>
      <div className="grid grid-cols-4 gap-1 sm:grid-cols-8">
        {s.cells.map((value, i) => (
          <div key={s.start + i} className={`overflow-hidden rounded border border-green-900 p-1 text-center ${s.start + i === s.active ? 'bg-green-400 text-black' : ''}`}>
            <span className="block text-xs opacity-60">{s.start + i}</span>{value}
          </div>
        ))}
        {!s.cells.length && <span>(empty)</span>}
      </div>
      {s.note && <p className="break-all">{s.note}</p>}
      <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-all" aria-label="Output so far">&gt; {s.out}</pre>
      <div className="flex gap-2">
        <button className={key} disabled={at === 0} onClick={() => jump(at - 1)}>◀ Back</button>
        <button className={key} onClick={() => { if (!playing && at >= last) setAt(0); setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button>
        <button className={key} disabled={at >= last} onClick={() => jump(at + 1)}>Step ▶</button>
      </div>
      <label className="block">Timeline<input className="w-full" type="range" min={0} max={last} value={at} onChange={(e) => jump(Number(e.target.value))} /></label>
      <label className="block">Speed {speed}/s<input className="w-full" type="range" min={1} max={60} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /></label>
    </div>
  );
}

interface Props { program: string; run?: (p: string, i: string, record?: boolean) => RunResult; label?: string; memory?: string }

export default function BFTemplate({ program, run = runBrainfuck, label = 'Brainfuck', memory = 'Memory tape' }: Props) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<RunResult>();
  const [debug, setDebug] = useState<{ id: number; result: RunResult }>();
  useEffect(() => { setResult(run(program, '')); setDebug(undefined); }, [program, run]);
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">{label}</h2>
      <textarea className="inp font-mono text-sm" rows={5} readOnly value={program} aria-label="Program" />
      <textarea className="inp" rows={2} value={input} onChange={(e) => { setInput(e.target.value); setDebug(undefined); }} placeholder="Input (optional)" />
      <div className="flex gap-2">
        <button className="btn" onClick={() => setResult(run(program, input))}>Run</button>
        <button className="btn" onClick={() => setDebug({ id: (debug?.id ?? 0) + 1, result: run(program, input, true) })}>Debug</button>
      </div>
      <pre className="out" aria-live="polite">{result?.output || '(no output)'}</pre>
      {result?.error && <p role="alert" className="text-red-700">{result.error}</p>}
      <p className="text-sm text-ink/60">{result?.steps ?? 0} steps</p>
      {debug?.result.trace?.length ? <Debugger key={debug.id} trace={debug.result.trace} memory={memory} /> : null}
      {debug?.result.error && <p role="alert" className="text-red-700">Debugger: {debug.result.error}</p>}
    </div>
  );
}
