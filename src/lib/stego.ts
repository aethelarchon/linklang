// LSB steganography in the R, G, B channels. Alpha is left opaque so canvas cannot alter the bits.
const MAGIC = [76, 76, 49]; // "LL1"
const HEADER = MAGIC.length + 4;
const channel = (bit: number) => Math.floor(bit / 3) * 4 + (bit % 3);
const capacity = (px: Uint8ClampedArray) => Math.floor((px.length / 4) * 3 / 8) - HEADER;

export function embed(px: Uint8ClampedArray, text: string): void {
  const body = new TextEncoder().encode(text);
  if (body.length > capacity(px)) throw new Error('This image is too small. Use a larger one.');
  const n = body.length;
  const bytes = [...MAGIC, n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...body];
  bytes.forEach((byte, i) => {
    for (let b = 0; b < 8; b++) {
      const at = channel(i * 8 + b);
      px[at] = (px[at] & 254) | ((byte >> (7 - b)) & 1);
    }
  });
}

export function extract(px: Uint8ClampedArray): string {
  const read = (i: number) => {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | (px[channel(i * 8 + b)] & 1);
    return byte;
  };
  const fail = () => new Error('No hidden app found. Use the original PNG, not a screenshot or re-compressed copy.');
  if (capacity(px) < 0 || MAGIC.some((m, i) => read(i) !== m)) throw fail();
  const n = [3, 4, 5, 6].reduce((a, i) => a * 256 + read(i), 0);
  if (n > capacity(px)) throw fail();
  return new TextDecoder().decode(Uint8Array.from({ length: n }, (_, i) => read(HEADER + i)));
}

async function load(file: Blob) {
  const img = await createImageBitmap(file, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  if (img.width * img.height > 16_000_000) throw new Error('This image is over 16 megapixels.');
  return img;
}

function canvas(width: number, height: number) {
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  const ctx = el.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas is not available in this browser.');
  return { el, ctx };
}

function drawCover(ctx: CanvasRenderingContext2D, size: number) {
  const cell = size / 8;
  for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
    ctx.fillStyle = `hsl(${220 + Math.random() * 100} 70% ${25 + Math.random() * 45}%)`;
    ctx.fillRect(x * cell, y * cell, cell, cell);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(x * cell, y * cell);
    ctx.lineTo((x + 1) * cell, (y + Math.round(Math.random())) * cell);
    ctx.lineTo(x * cell, (y + 1) * cell);
    ctx.fill();
  }
}

export async function hideInPng(text: string, cover?: Blob): Promise<Blob> {
  const img = cover ? await load(cover) : undefined;
  const { el, ctx } = canvas(img?.width ?? 512, img?.height ?? 512);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, el.width, el.height);
  if (img) ctx.drawImage(img, 0, 0);
  else drawCover(ctx, el.width);
  const data = ctx.getImageData(0, 0, el.width, el.height);
  embed(data.data, text);
  ctx.putImageData(data, 0, 0);
  return new Promise((resolve, reject) => el.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed.'))), 'image/png'));
}

export async function revealFromPng(file: Blob): Promise<string> {
  const img = await load(file);
  const { ctx } = canvas(img.width, img.height);
  ctx.drawImage(img, 0, 0);
  const hash = extract(ctx.getImageData(0, 0, img.width, img.height).data);
  if (!/^[pe]=[\w-]+$/.test(hash)) throw new Error('This image does not hold a LinkLang app.');
  return hash;
}
