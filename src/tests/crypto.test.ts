import { describe, expect, it } from 'vitest';
import { decrypt, encrypt } from '../lib/crypto';
import { decode, isExpired, toHash } from '../lib/codec';
import { DEFAULTS } from '../lib/templates';

describe('crypto', () => {
  it('round-trips and rejects a wrong password', async () => {
    const sealed = await encrypt('secret ✓', 'pw');
    expect(await decrypt(sealed, 'pw')).toBe('secret ✓');
    await expect(decrypt(sealed, 'no')).rejects.toThrow('Wrong password');
  });
  it('locks a payload and keeps its expiry', async () => {
    const hash = await toHash({ ...DEFAULTS.text, exp: 1000 }, 'pw');
    expect(hash.startsWith('e=')).toBe(true);
    const p = decode(await decrypt(hash.slice(2), 'pw'));
    expect(isExpired(p, 999)).toBe(false);
    expect(isExpired(p, 1001)).toBe(true);
  });
});
