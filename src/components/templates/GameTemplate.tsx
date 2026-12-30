'use client';
import { useEffect, useRef, useState } from 'react';
import type { DataOf } from '@/lib/schema';

const N = 12;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
type Dir = keyof typeof DIRS;
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
interface Game { snake: number[]; dir: Dir; food: number; score: number; status: 'ready' | 'playing' | 'won' | 'lost' }

function move(cell: number, dir: Dir, walls: string) {
  const x = (cell % N) + DIRS[dir][0];
  const y = Math.floor(cell / N) + DIRS[dir][1];
  const next = y * N + x;
  return x < 0 || y < 0 || x >= N || y >= N || walls[next] === '#' ? -1 : next;
}

// Food only appears on cells connected to the snake's head.
function spawn(snake: number[], walls: string) {
  const seen = new Set([snake[0]]);
  for (const cell of seen) {
    for (const dir of Object.keys(DIRS) as Dir[]) {
      const next = move(cell, dir, walls);
      if (next >= 0) seen.add(next);
    }
  }
  const free = [...seen].filter((c) => !snake.includes(c));
  return free.length ? free[Math.floor(Math.random() * free.length)] : -1;
}

const initial: Game = { snake: [2, 1, 0], dir: 'right', food: -1, score: 0, status: 'ready' };

export default function GameTemplate({ data }: { data: DataOf<'game'> }) {
  const [game, setGame] = useState<Game>(initial);
  const wanted = useRef<Dir>('right');
  const playing = game.status === 'playing';

  function start() {
    wanted.current = 'right';
    setGame({ ...initial, food: spawn(initial.snake, data.walls), status: 'playing' });
  }

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key.replace('Arrow', '').toLowerCase();
      if (!e.key.startsWith('Arrow') || !(dir in DIRS)) return;
      e.preventDefault();
      wanted.current = dir as Dir;
    };
    const timer = window.setInterval(() => {
      setGame((g) => {
        if (g.status !== 'playing') return g;
        const dir = wanted.current === OPPOSITE[g.dir] ? g.dir : wanted.current;
        const head = move(g.snake[0], dir, data.walls);
        const eats = head === g.food;
        const body = eats ? g.snake : g.snake.slice(0, -1);
        if (head < 0 || body.includes(head)) return { ...g, status: 'lost' };
        const snake = [head, ...body];
        if (!eats) return { ...g, dir, snake };
        const score = g.score + 1;
        const food = spawn(snake, data.walls);
        return { snake, dir, food, score, status: score >= data.goal || food < 0 ? 'won' : 'playing' };
      });
    }, 1000 / data.speed);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [playing, data]);

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">{data.title}</h2>
      <p aria-live="polite">Score {game.score}/{data.goal}</p>
      <div className="grid max-w-sm grid-cols-12 gap-px rounded bg-ink p-1">
        {data.walls.split('').map((c, i) => (
          <div key={i} className={`aspect-square ${c === '#' ? 'bg-paper' : i === game.snake[0] ? 'bg-mark' : game.snake.includes(i) ? 'bg-green-400' : i === game.food ? 'rounded-full bg-red-500' : 'bg-ink'}`} />
        ))}
      </div>
      {game.status === 'won' && <p role="status" className="rounded bg-mark p-2 font-bold">{data.message}</p>}
      {game.status === 'lost' && <p role="status" className="text-red-700">Crashed. Try again.</p>}
      {!playing && <button className="btn" onClick={start}>{game.status === 'ready' ? 'Play' : 'Play again'}</button>}
      <div className="flex gap-2">
        {([['left', '◀'], ['up', '▲'], ['down', '▼'], ['right', '▶']] as const).map(([dir, icon]) => (
          <button key={dir} className="btn flex-1" aria-label={dir} disabled={!playing} onClick={() => { wanted.current = dir; }}>{icon}</button>
        ))}
      </div>
    </div>
  );
}
