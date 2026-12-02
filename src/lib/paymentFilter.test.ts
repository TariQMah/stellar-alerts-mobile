import { describe, expect, it } from 'vitest';
import {
  countPaymentsByAsset,
  filterPayments,
  normalizeAssetCode,
} from './paymentFilter';
import type { Payment } from '@/types/api';

const samplePayments: Payment[] = [
  {
    id: 'p1',
    walletId: 'w1',
    txHash: 'abc123def456',
    fromAddress: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
    amount: '250.5',
    asset: 'native',
    memo: 'Invoice #1042',
    receivedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'p2',
    walletId: 'w1',
    txHash: 'fff999eee888',
    fromAddress: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
    amount: '1200',
    asset: 'USDC',
    memo: 'Design retainer',
    receivedAt: '2026-12-01T12:00:00Z',
  },
  {
    id: 'p3',
    walletId: 'w1',
    txHash: '777aaa555bbb',
    fromAddress: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
    amount: '50',
    asset: 'EURC',
    memo: null,
    receivedAt: '2026-12-01T14:00:00Z',
  },
];

describe('paymentFilter', () => {
  it('normalizes native asset to XLM', () => {
    expect(normalizeAssetCode('native')).toBe('XLM');
    expect(normalizeAssetCode(' usdc ')).toBe('USDC');
  });

  it('filters by asset chip accurately', () => {
    expect(filterPayments(samplePayments, { query: '', asset: 'ALL' })).toHaveLength(3);
    expect(filterPayments(samplePayments, { query: '', asset: 'XLM' }).map((p) => p.id)).toEqual(['p1']);
    expect(filterPayments(samplePayments, { query: '', asset: 'USDC' }).map((p) => p.id)).toEqual(['p2']);
    expect(filterPayments(samplePayments, { query: '', asset: 'OTHER' }).map((p) => p.id)).toEqual(['p3']);
  });

  it('filters case-insensitively across memo, sender, and txHash', () => {
    expect(filterPayments(samplePayments, { query: 'invoice #1042', asset: 'ALL' }).map((p) => p.id)).toEqual(['p1']);
    expect(filterPayments(samplePayments, { query: 'fff999', asset: 'ALL' }).map((p) => p.id)).toEqual(['p2']);
    expect(filterPayments(samplePayments, { query: 'gaazi4', asset: 'ALL' }).map((p) => p.id)).toEqual(['p3']);
  });

  it('counts payments per asset bucket', () => {
    expect(countPaymentsByAsset(samplePayments)).toEqual({
      ALL: 3,
      XLM: 1,
      USDC: 1,
      OTHER: 1,
    });
  });
});
