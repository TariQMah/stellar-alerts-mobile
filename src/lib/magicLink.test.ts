import { describe, expect, it } from 'vitest';
import { extractMagicLinkToken } from './magicLink';

describe('extractMagicLinkToken', () => {
  it('returns raw token strings trimmed', () => {
    expect(extractMagicLinkToken('  tok_abc123  ')).toBe('tok_abc123');
  });

  it('extracts token from https web verify URLs', () => {
    expect(
      extractMagicLinkToken('https://app.stellaralerts.io/auth/verify?token=web_tok_999&source=email'),
    ).toBe('web_tok_999');
  });

  it('extracts token from custom stellaralerts:// deep links', () => {
    expect(
      extractMagicLinkToken('stellaralerts://verify?token=deep_tok_42'),
    ).toBe('deep_tok_42');
  });

  it('rejects empty input, missing query params, and strings with whitespace', () => {
    expect(extractMagicLinkToken('   ')).toBeNull();
    expect(extractMagicLinkToken('https://app.stellaralerts.io/auth/verify')).toBeNull();
    expect(extractMagicLinkToken('not a valid token')).toBeNull();
  });
});
