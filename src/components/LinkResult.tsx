'use client';
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { hideInPng } from '@/lib/stego';

export default function LinkResult({ url }: { url: string }) {
  const [status, setStatus] = useState('');
  const copy = () => navigator.clipboard.writeText(url).then(() => setStatus('Link copied'), () => setStatus('Copy failed. Select the link and copy it.'));
  const [cover, setCover] = useState<File>();
  async function exportPng() {
    try {
      const href = URL.createObjectURL(await hideInPng(url.slice(url.indexOf('#') + 1), cover));
      const a = document.createElement('a');
      a.href = href;
      a.download = 'linklang-stealth.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      setStatus('PNG saved. Share it as a file so it is not re-compressed.');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'PNG export failed.');
    }
  }
  return (
    <div className="box space-y-3">
      <input className="inp" readOnly value={url} aria-label="Your link" onFocus={(e) => e.target.select()} />
      <button className="btn" onClick={copy}>Copy link</button>
      <label className="block text-sm">Cover PNG (optional)
        <input className="block" type="file" accept="image/png" onChange={(e) => setCover(e.target.files?.[0])} />
      </label>
      <button className="btn" onClick={exportPng}>Export as Stealth PNG</button>
      <p aria-live="polite">{status}</p>
      {url.length <= 2900
        ? <QRCodeSVG value={url} size={256} level="L" marginSize={4} className="h-auto max-w-full" />
        : <p>This link is too long for a QR code. Copy it instead.</p>}
    </div>
  );
}
