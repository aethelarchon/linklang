const ITERATIONS = 310_000;
const utf8 = (s: string) => new Uint8Array(new TextEncoder().encode(s));

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey('raw', utf8(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

/** Returns base64url(salt[16] | iv[12] | ciphertext+tag). */
export async function encrypt(text: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(password, salt), utf8(text)));
  const all = [...salt, ...iv, ...data];
  return btoa(all.map((b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function decrypt(input: string, password: string): Promise<string> {
  try {
    if (input.length > 12_000) throw new Error();
    const all = Uint8Array.from(atob(input.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const key = await deriveKey(password, all.slice(0, 16));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(16, 28) }, key, all.slice(28));
    return new TextDecoder().decode(plain);
  } catch {
    throw new Error('Wrong password, or the link is damaged.');
  }
}
