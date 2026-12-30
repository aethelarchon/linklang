'use client';
import type { TemplateType } from '@/lib/schema';
import { fromSTL, type Draft } from '@/lib/templates';

const HINTS: Record<string, string> = {
  calc: 'One field per line (2 to 4): id|label|default',
  form: 'One field per line: id|label|type|option1;option2 (type: text, number, select, checkbox)',
  options: 'One option per line (2 to 6)',
  ws: 'Paste code, press Tab to insert a tab, or type S, T, L and convert.',
};

export default function BuilderPanel({ type, draft, onChange }: { type: TemplateType; draft: Draft; onChange: (d: Draft) => void }) {
  return (
    <div className="box space-y-3">
      {Object.entries(draft).map(([key, value]) => key === 'walls' ? (
        <fieldset key={key}>
          <legend>Walls (tap to toggle)</legend>
          <div className="grid max-w-xs grid-cols-12 gap-px">
            {value.split('').map((c, i) => (
              <button type="button" key={i} aria-label={`Row ${Math.floor(i / 12) + 1}, column ${(i % 12) + 1}`} aria-pressed={c === '#'} disabled={i < 4}
                className={`aspect-square ${c === '#' ? 'bg-ink' : i < 4 ? 'bg-mark' : 'bg-paper'}`}
                onClick={() => onChange({ ...draft, walls: value.slice(0, i) + (c === '#' ? '.' : '#') + value.slice(i + 1) })} />
            ))}
          </div>
        </fieldset>
      ) : (
        <label key={key} className="block capitalize">{key}
          <textarea
            className="inp font-mono text-sm"
            rows={['program', 'text', 'fields', 'options'].includes(key) ? 6 : 1}
            value={value}
            spellCheck={false}
            onChange={(e) => onChange({ ...draft, [key]: e.target.value })}
            onKeyDown={(e) => {
              if (type !== 'ws' || e.key !== 'Tab' || e.shiftKey) return;
              e.preventDefault();
              const el = e.currentTarget;
              el.setRangeText('\t', el.selectionStart, el.selectionEnd, 'end');
              onChange({ ...draft, [key]: el.value });
            }}
          />
          {(key === 'fields' || key === 'options') && <span className="text-sm normal-case text-ink/60">{HINTS[key === 'fields' ? type : key]}</span>}
        </label>
      ))}
      {type === 'ws' && (
        <>
          <p className="text-sm">{HINTS.ws}</p>
          <button className="btn" onClick={() => onChange({ program: fromSTL(draft.program) })}>Convert S/T/L</button>
        </>
      )}
    </div>
  );
}
