import LZString from 'lz-string';
import { payloadSchema, type Payload } from './schema';
import { encrypt } from './crypto';

export const MAX_PAYLOAD = 8192;

export function encode(payload: Payload): string {
  const packed = LZString.compressToEncodedURIComponent(JSON.stringify(payloadSchema.parse(payload)));
  const out = btoa(packed).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (out.length > MAX_PAYLOAD) throw new Error('This app is over the 8KB link limit. Shorten it and try again.');
  return out;
}

export function decode(input: string): Payload {
  if (input.length > MAX_PAYLOAD) throw new Error('This link is over the 8KB limit.');
  try {
    const packed = atob(input.replace(/-/g, '+').replace(/_/g, '/'));
    const json = LZString.decompressFromEncodedURIComponent(packed);
    if (!json || json.length > 100_000) throw new Error();
    return payloadSchema.parse(JSON.parse(json));
  } catch {
    throw new Error('This link is damaged or incomplete. Ask the sender to copy it again.');
  }
}

export const isExpired = (p: Payload, now = Date.now()) => p.exp !== undefined && now > p.exp;

/** Hash body for a link or PNG: "p=..." or, with a password, "e=...". */
export async function toHash(payload: Payload, password = ''): Promise<string> {
  const packed = encode(payload);
  return password ? `e=${await encrypt(packed, password)}` : `p=${packed}`;
}
