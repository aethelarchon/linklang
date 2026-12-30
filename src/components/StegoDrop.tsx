'use client';
import { useState } from 'react';
import { revealFromPng } from '@/lib/stego';

export default function StegoDrop() {
  const [error, setError] = useState('');
  async function open(file?: File) {
    if (!file) return;
    try {
      setError('');
      location.assign(`/run/#${await revealFromPng(file)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read this image.');
    }
  }
  return (
    <label className="box block border-dashed" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void open(e.dataTransfer.files[0]); }}>
      <b className="block">Open a Stealth PNG</b>
      <span className="block text-sm text-ink/60">Drop it here or choose a file.</span>
      <input type="file" accept="image/png" onChange={(e) => { void open(e.target.files?.[0]); e.target.value = ''; }} />
      {error && <span role="alert" className="block text-red-700">{error}</span>}
    </label>
  );
}
