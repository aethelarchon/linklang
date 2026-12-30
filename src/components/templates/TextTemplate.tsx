'use client';
import { useEffect, useRef } from 'react';

function inline(parent: HTMLElement, text: string) {
  for (const part of text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/)) {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    let node: Node;
    if (link && /^(https?:|mailto:)/i.test(link[2])) {
      const a = document.createElement('a');
      a.href = link[2];
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      a.className = 'text-link underline';
      a.textContent = link[1];
      node = a;
    } else {
      const m = part.match(/^(\*\*|\*)([^*]+)\1$/);
      if (m) {
        const el = document.createElement(m[1] === '**' ? 'strong' : 'em');
        el.textContent = m[2];
        node = el;
      } else node = document.createTextNode(part);
    }
    parent.appendChild(node);
  }
}

export default function TextTemplate({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.replaceChildren();
    let list: HTMLUListElement | null = null;
    for (const line of text.split('\n')) {
      const h = line.match(/^(#{1,3})\s+(.*)/);
      const li = line.match(/^[-*]\s+(.*)/);
      const el = document.createElement(li ? 'li' : h ? `h${h[1].length}` : 'p');
      el.className = h ? ['text-3xl', 'text-2xl', 'text-xl'][h[1].length - 1] + ' font-bold' : 'min-h-4';
      inline(el, li ? li[1] : h ? h[2] : line);
      if (li) {
        if (!list) {
          list = root.appendChild(document.createElement('ul'));
          list.className = 'list-disc pl-6';
        }
        list.appendChild(el);
      } else {
        list = null;
        root.appendChild(el);
      }
    }
  }, [text]);
  return <div ref={ref} className="space-y-2 break-words" />;
}
