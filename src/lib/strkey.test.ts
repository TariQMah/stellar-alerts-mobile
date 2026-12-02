import { describe, expect, it } from 'vitest';
import { isValidStellarPublicKey, truncateAddress } from './strkey';

const VALID_PUBLIC_KEY = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';

describe('StrKey validator', () => {
  it('accepts a checksum-valid Stellar public key', () => {
    expect(isValidStellarPublicKey(VALID_PUBLIC_KEY)).toBe(true);
    expect(isValidStellarPublicKey(`  ${VALID_PUBLIC_KEY}  `)).toBe(true);
  });

  it('rejects a key with a corrupted checksum', () => {
    const corrupted = `${VALID_PUBLIC_KEY.slice(0, -1)}A`;
    expect(isValidStellarPublicKey(corrupted)).toBe(false);
  });

  it('rejects secret seeds, short strings, and non-Base32 input', () => {
    expect(isValidStellarPublicKey('SBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5')).toBe(false);
    expect(isValidStellarPublicKey('GSHORT')).toBe(false);
    expect(isValidStellarPublicKey('')).toBe(false);
  });

  it('truncates long addresses cleanly', () => {
    expect(truncateAddress(VALID_PUBLIC_KEY)).toBe('GBBD47...FLA5');
    expect(truncateAddress('GSHORT')).toBe('GSHORT');
  });
});
