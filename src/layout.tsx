import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { encode } from '@/lib/codec';
import './globals.css';

export const metadata: Metadata = { title: 'LinkLang: The URL is the Program', description: 'Tiny apps that live entirely in a link.' };

// Easter egg: prints "Hi"
const egg = encode({ v: 1, t: 'bf', d: { program: '++++++++[>+++++++++<-]>.>++++++++++[>++++++++++<-]>+++++.' } });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-5xl px-4">
        <nav className="flex gap-4 py-4 font-semibold"><a href="/">LinkLang</a><a href="/about/">About</a></nav>
        <main>{children}</main>
        <footer className="py-8 text-sm text-ink/60">No server, no database<a href={`/run/#p=${egg}`} className="px-1" aria-label="Hidden demo">.</a></footer>
      </body>
    </html>
  );
}
