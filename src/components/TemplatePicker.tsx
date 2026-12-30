import type { TemplateType } from '@/lib/schema';
import { TEMPLATES } from '@/lib/templates';

export default function TemplatePicker({ value, onChange }: { value: TemplateType; onChange: (t: TemplateType) => void }) {
  return (
    <div id="build" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {TEMPLATES.map((t) => (
        <button key={t.type} aria-pressed={value === t.type} onClick={() => onChange(t.type)} className={`box text-left ${value === t.type ? 'ring-2 ring-link' : ''}`}>
          <b className="block">{t.name}</b>
          <span className="block text-sm text-ink/60">{t.blurb}</span>
          {t.esolang && <span className="rounded bg-mark px-2 text-xs font-semibold">Esolang</span>}
        </button>
      ))}
    </div>
  );
}
