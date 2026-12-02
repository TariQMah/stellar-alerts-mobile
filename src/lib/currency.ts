export type DisplayCurrency = 'XLM' | 'USD' | 'EUR' | 'GBP' | 'NGN';

export const SUPPORTED_CURRENCIES: DisplayCurrency[] = ['XLM', 'USD', 'EUR', 'GBP', 'NGN'];

const SYMBOLS: Record<Exclude<DisplayCurrency, 'XLM'>, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  NGN: '₦',
};

export function isSupportedCurrency(value: string): value is DisplayCurrency {
  return (SUPPORTED_CURRENCIES as string[]).includes(value);
}

/**
 * Formats an XLM volume into the user's preferred display currency using a provided
 * XLM -> currency exchange rate. Falls back cleanly to XLM when rate is unavailable.
 */
export function formatDisplayVolume(
  amountXlm: number,
  currency: DisplayCurrency,
  xlmRate?: number | null,
): string {
  const safeAmount = Number.isFinite(amountXlm) ? amountXlm : 0;

  if (currency === 'XLM' || !xlmRate || !Number.isFinite(xlmRate) || xlmRate <= 0) {
    return `${safeAmount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 4,
    })} XLM`;
  }

  const converted = safeAmount * xlmRate;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${SYMBOLS[currency]}${formatted}`;
}
