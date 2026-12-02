/**
 * Pure TypeScript Stellar StrKey (Ed25519 Public Key) validator with
 * RFC 4648 Base32 decoding and CRC16-XMODEM checksum verification.
 *
 * Ensures only valid watch-only public keys (`G...`) are accepted —
 * secret seeds (`S...`) are always rejected.
 */

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const ED25519_PUBLIC_KEY_VERSION_BYTE = 6 << 3; // 48 -> 'G'

function crc16Xmodem(bytes: Uint8Array): number {
  let crc = 0x0000;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc;
}

function decodeBase32(input: string): Uint8Array | null {
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (let i = 0; i < input.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(input[i]);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return new Uint8Array(output);
}

/**
 * Returns true if `value` is a syntactically and checksum-valid Stellar
 * Ed25519 public key (`G...`, 56 characters).
 */
export function isValidStellarPublicKey(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length !== 56 || !trimmed.startsWith('G')) {
    return false;
  }

  const decoded = decodeBase32(trimmed);
  if (!decoded || decoded.length !== 35) {
    return false;
  }

  if (decoded[0] !== ED25519_PUBLIC_KEY_VERSION_BYTE) {
    return false;
  }

  const payload = decoded.slice(0, 33);
  const expectedChecksum = decoded[33] | (decoded[34] << 8);
  return crc16Xmodem(payload) === expectedChecksum;
}

/**
 * Truncates a Stellar address or transaction hash for compact mobile display.
 */
export function truncateAddress(address: string, head = 6, tail = 4): string {
  const trimmed = address.trim();
  if (trimmed.length <= head + tail + 3) return trimmed;
  return `${trimmed.slice(0, head)}...${trimmed.slice(-tail)}`;
}
