'use client';
import type { Payload } from '@/lib/schema';
import BFTemplate from './templates/BFTemplate';
import WSTemplate from './templates/WSTemplate';
import CalcTemplate from './templates/CalcTemplate';
import FormTemplate from './templates/FormTemplate';
import PollTemplate from './templates/PollTemplate';
import GameTemplate from './templates/GameTemplate';
import TextTemplate from './templates/TextTemplate';

function view(p: Payload) {
  switch (p.t) {
    case 'bf': return <BFTemplate program={p.d.program} />;
    case 'ws': return <WSTemplate program={p.d.program} />;
    case 'calc': return <CalcTemplate data={p.d} />;
    case 'form': return <FormTemplate data={p.d} />;
    case 'poll': return <PollTemplate data={p.d} exp={p.exp} />;
    case 'game': return <GameTemplate data={p.d} />;
    case 'text': return <TextTemplate text={p.d.text} />;
  }
}

export default function LivePreview({ payload }: { payload: Payload }) {
  return <div className="box" key={JSON.stringify(payload)}>{view(payload)}</div>;
}
