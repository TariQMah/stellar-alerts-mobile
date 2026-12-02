import type { Payment } from '@/types/api';

export type AssetFilter = 'ALL' | 'XLM' | 'USDC' | 'OTHER';

export interface PaymentFilterOptions {
  query: string;
  asset: AssetFilter;
}

export function normalizeAssetCode(asset: string): string {
  const trimmed = asset.trim().toUpperCase();
  if (!trimmed || trimmed === 'NATIVE') return 'XLM';
  return trimmed;
}

export function filterPayments(
  payments: Payment[],
  options: PaymentFilterOptions,
): Payment[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  return payments.filter((payment) => {
    const assetCode = normalizeAssetCode(payment.asset);

    if (options.asset === 'XLM' && assetCode !== 'XLM') return false;
    if (options.asset === 'USDC' && assetCode !== 'USDC') return false;
    if (options.asset === 'OTHER' && (assetCode === 'XLM' || assetCode === 'USDC')) {
      return false;
    }

    if (!normalizedQuery) return true;

    const haystack = [
      payment.memo ?? '',
      payment.fromAddress,
      payment.txHash,
      assetCode,
      String(payment.amount),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function countPaymentsByAsset(payments: Payment[]): Record<AssetFilter, number> {
  const counts: Record<AssetFilter, number> = {
    ALL: payments.length,
    XLM: 0,
    USDC: 0,
    OTHER: 0,
  };

  for (const payment of payments) {
    const code = normalizeAssetCode(payment.asset);
    if (code === 'XLM') counts.XLM += 1;
    else if (code === 'USDC') counts.USDC += 1;
    else counts.OTHER += 1;
  }

  return counts;
}
