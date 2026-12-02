import { describe, expect, it } from 'vitest';
import { formatAssetAmount, formatRelativeTime } from './format';

describe('format helpers', () => {
  it('formats whole and fractional Stellar asset amounts', () => {
    expect(formatAssetAmount(1250, 'XLM')).toBe('1,250 XLM');
    expect(formatAssetAmount('0.005', 'USDC')).toBe('0.005 USDC');
    expect(formatAssetAmount('NaN', 'XLM')).toBe('0 XLM');
  });

  it('formats relative timestamps cleanly', () => {
    const now = Date.parse('2026-12-02T12:00:00.000Z');
    expect(formatRelativeTime('2026-12-02T11:59:30.000Z', now)).toBe('Just now');
    expect(formatRelativeTime('2026-12-02T11:45:00.000Z', now)).toBe('15m ago');
    expect(formatRelativeTime('2026-12-02T09:00:00.000Z', now)).toBe('3h ago');
    expect(formatRelativeTime('2026-11-30T12:00:00.000Z', now)).toBe('2d ago');
  });
});
