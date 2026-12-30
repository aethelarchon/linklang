'use client';
import { useEffect, useRef, useState } from 'react';
import { ZodError } from 'zod';
import LandingHero from '@/components/LandingHero';
import TemplatePicker from '@/components/TemplatePicker';
import BuilderPanel from '@/components/BuilderPanel';
import LivePreview from '@/components/LivePreview';
import LinkResult from '@/components/LinkResult';
import StegoDrop from '@/components/StegoDrop';
import { decode, encode, toHash } from '@/lib/codec';
import { DEFAULTS, fromDraft, toDraft, type Draft } from '@/lib/templates';
import type { Payload, TemplateType } from '@/lib/schema';

const message = (e: unknown) => e instanceof ZodError ? e.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') : e instanceof Error ? e.message : 'Something went wrong';
const demo = (t: TemplateType) => `/run/#p=${encode(DEFAULTS[t])}`;

export default function Home() {
  const [type, setType] = useState<TemplateType>('bf');
  const [draft, setDraft] = useState<Draft>(toDraft(DEFAULTS.bf));
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const [password, setPassword] = useState('');
  const [expiry, setExpiry] = useState('');
  const version = useRef(0);

  useEffect(() => {
    const load = () => {
      const q = new URLSearchParams(location.hash.slice(1));
      if (q.get('p') || q.get('e')) return location.replace(`/run/${location.hash}`);
      const edit = q.get('edit');
      if (!edit) return;
      try {
        const p = decode(edit);
        setType(p.t);
        setDraft(toDraft(p));
      } catch (e) {
        setError(message(e));
      }
    };
    load();
    window.addEventListener('hashchange', load);
    return () => window.removeEventListener('hashchange', load);
  }, []);

  let payload: Payload | undefined;
  let invalid = '';
  try { payload = fromDraft(type, draft); } catch (e) { invalid = message(e); }

  function reset() { version.current++; setUrl(''); setError(''); }
  function change(next: Draft) { setDraft(next); reset(); }
  async function generate() {
    if (!payload) return;
    const current = ++version.current;
    try {
      const exp = expiry ? new Date(expiry).getTime() : undefined;
      if (exp !== undefined && !(exp > Date.now())) throw new Error('Pick an expiry time in the future.');
      const hash = await toHash({ ...payload, exp }, password);
      if (current !== version.current) return;
      setUrl(`${location.origin}/#${hash}`);
      setError('');
    } catch (e) {
      setError(message(e));
    }
  }

  return (
    <div className="space-y-6">
      <LandingHero />
      <TemplatePicker value={type} onChange={(t) => { setType(t); change(toDraft(DEFAULTS[t])); }} />
      <div className="grid gap-4 md:grid-cols-2">
        <BuilderPanel type={type} draft={draft} onChange={change} />
        {payload ? <LivePreview payload={payload} /> : <p className="box" role="status">{invalid}</p>}
      </div>
      <div className="box grid gap-3 md:grid-cols-2">
        <label className="block">Password (optional)
          <input className="inp" type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); reset(); }} />
        </label>
        <label className="block">Self-destruct at (optional)
          <input className="inp" type="datetime-local" value={expiry} onChange={(e) => { setExpiry(e.target.value); reset(); }} />
        </label>
      </div>
      <button className="btn" disabled={!payload} onClick={generate}>Generate Link</button>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {url && <LinkResult key={url} url={url} />}
      <StegoDrop />
      <p>Try a demo: <a className="text-link underline" href={demo('bf')}>Brainfuck Hello World</a> or <a className="text-link underline" href={demo('calc')}>Tip calculator</a></p>
    </div>
  );
}
