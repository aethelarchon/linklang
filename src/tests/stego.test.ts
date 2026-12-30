import { describe, expect, it } from 'vitest';
import { embed, extract } from '../lib/stego';

const pixels = (n: number) => new Uint8ClampedArray(n * 4).fill(255);

describe('stego', () => {
  it('round-trips without touching alpha', () => {
    const px = pixels(400);
    embed(px, 'p=abc_-123');
    expect(extract(px)).toBe('p=abc_-123');
    expect(px.filter((_, i) => i % 4 === 3).every((a) => a === 255)).toBe(true);
  });
  it('rejects small and plain images', () => {
    expect(() => embed(pixels(4), 'too long')).toThrow('too small');
    expect(() => extract(pixels(400))).toThrow('No hidden app');
  });
});
