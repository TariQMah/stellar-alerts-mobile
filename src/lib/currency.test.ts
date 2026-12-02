import { describe, expect, it } from 'vitest';
import {
  formatDisplayVolume,
  isSupportedCurrency,
  SUPPORTED_CURRENCIES,
} from './currency';

describe('display currency helper', () => {
  it('validates supported currency codes', () => {
    expect(SUPPORTED_CURRENCIES).toEqual(['XLM', 'USD', 'EUR', 'GBP', 'NGN']);
    expect(isSupportedCurrency('USD')).toBe(true);
    expect(isSupportedCurrency('NGN')).toBe(true);
    expect(isSupportedCurrency('BTC')).toBe(false);
  });

  it('converts XLM volume to fiat when rate is provided', () => {
    expect(formatDisplayVolume(1000, 'USD', 0.12)).toBe('$120.00');
    expect(formatDisplayVolume(500, 'EUR', 0.11)).toBe('€55.00');
    expect(formatDisplayVolume(200, 'NGN', 180)).toBe('₦36,000.00');
  });

  it('falls back gracefully to XLM when rate is unavailable', () => {
    expect(formatDisplayVolume(250.5, 'USD', null)).toBe('250.5 XLM');
    expect(formatDisplayVolume(250.5, 'XLM', 0.12)).toBe('250.5 XLM');
  });
});
