import { describe, expect, it } from 'vitest';
import { formatPaymentReceipt } from './receipt';

describe('formatPaymentReceipt', () => {
  it('formats a complete freelancer payment receipt with memo and verification link', () => {
    const text = formatPaymentReceipt({
      amount: '450.25',
      asset: 'USDC',
      fromAddress: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
      txHash: 'txhash123456',
      receivedAt: '2026-12-01T14:30:00Z',
      memo: 'Invoice #88',
      recipientName: 'Ada Freelance',
      network: 'mainnet',
    });

    expect(text).toContain('Amount: +450.25 USDC');
    expect(text).toContain('Recipient: Ada Freelance');
    expect(text).toContain('Memo: Invoice #88');
    expect(text).toContain('https://stellar.expert/explorer/public/tx/txhash123456');
  });

  it('omits memo and recipient lines when absent', () => {
    const text = formatPaymentReceipt({
      amount: 100,
      asset: 'native',
      fromAddress: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
      txHash: 'tx999',
      receivedAt: '2026-12-01T14:30:00Z',
      network: 'testnet',
    });

    expect(text).toContain('Amount: +100 XLM');
    expect(text).not.toContain('Memo:');
    expect(text).not.toContain('Recipient:');
    expect(text).toContain('https://stellar.expert/explorer/testnet/tx/tx999');
  });
});
