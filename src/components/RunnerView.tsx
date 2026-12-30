'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { decode, encode, isExpired } from '@/lib/codec';
import { decrypt } from '@/lib/crypto';
import type { Payload } from '@/lib/schema';
import LivePreview from './LivePreview';
import StegoDrop from './StegoDrop';

const message = (e: unknown) => (e instanceof Error ? e.message : 'Could not open this link.');

export default function RunnerView() {
  const [state, setState] = useState<{ payload?: Payload; locked?: string; error?: string }>({});
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const [copied, setCopied] = useState('Copy link');

  useEffect(() => {
    const load = () => {
      const hash = window.location.hash.replace(/^#/, '');
      const q = new URLSearchParams(hash);
      setCopied('Copy link');
      setPassword('');
      setExpired(false);
      try {
        const locked = q.get('e');
        const raw = q.get('p');
        if (locked) setState({ locked });
        else if (raw) setState({ payload: decode(raw) });
        else setState({ error: 'This link has no app in it.' });
      } catch (e) {
        setState({ error: message(e) });
      }
    };
    load();
    window.addEventListener('hashchange', load);
    return () => window.removeEventListener('hashchange', load);
  }, []);

  useEffect(() => {
    const p = state.payload;
    if (!p) return;
    const check = () => setExpired(isExpired(p));
    check();
    const timer = window.setInterval(check, 1000);
    return () => window.clearInterval(timer);
  }, [state.payload]);

  async function unlock(e: FormEvent) {
    e.preventDefault();
    const { locked } = state;
    if (!locked) return;
    const hash = window.location.hash;
    setBusy(true);
    try {
      const payload = decode(await decrypt(locked, password));
      if (window.location.hash === hash) setState({ payload });
    } catch (err) {
      if (window.location.hash === hash) setState({ locked, error: message(err) });
    } finally {
      setBusy(false);
    }
  }

  if (state.locked) return (
    <form className="box space-y-3" onSubmit={unlock}>
      <h2 className="text-lg font-bold">This app is locked</h2>
      <input className="inp" type="password" value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Password" placeholder="Password" />
      <button className="btn" disabled={!password || busy}>{busy ? 'Unlocking…' : 'Unlock'}</button>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
    </form>
  );
  if (state.error) return (
    <div className="space-y-3">
      <div className="box" role="alert"><p>{state.error}</p><a className="text-link underline" href="/">Build a new one</a></div>
      <StegoDrop />
    </div>
  );
  const { payload } = state;
  if (!payload) return <p className="font-mono text-sm">Decrypting URL payload…</p>;
  if (expired || isExpired(payload)) return (
    <div role="alert" className="rounded-lg bg-ink p-8 text-center font-mono text-white">
      <p className="text-5xl" aria-hidden>💥</p>
      <h2 className="my-3 animate-pulse text-2xl font-bold text-red-400">LINK EXPIRED / SELF-DESTRUCTED</h2>
      <a className="underline" href="/">Build a new one</a>
    </div>
  );
  return (
    <div className="space-y-4">
      <LivePreview payload={payload} />
      <div className="flex gap-3">
        <a className="btn" href={`/#edit=${encode(payload)}`}>Edit this</a>
        <button className="btn" onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setCopied('Link copied'), () => setCopied('Copy from the address bar'))}>{copied}</button>
      </div>
    </div>
  );
}
