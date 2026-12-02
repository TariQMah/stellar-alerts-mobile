import { describe, expect, it } from 'vitest';
import { MockStellarAlertsApiClient } from './mockApi';

describe('MockStellarAlertsApiClient', () => {
  it('returns seeded wallets, payments, and summary in demo mode', async () => {
    const client = new MockStellarAlertsApiClient();

    const wallets = await client.listWallets();
    const payments = await client.listPayments();
    const summary = await client.getPaymentSummary();

    expect(wallets.length).toBeGreaterThanOrEqual(2);
    expect(payments.length).toBeGreaterThanOrEqual(5);
    expect(summary.totalPayments).toBe(payments.length);
    expect(summary.totalVolumeXLM).toBeGreaterThan(0);
  });

  it('supports adding, renaming, and deleting wallets in memory', async () => {
    const client = new MockStellarAlertsApiClient();

    const added = await client.addWallet(
      'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
      'New Client',
    );
    expect(added.label).toBe('New Client');

    const renamed = await client.updateWalletLabel(added.id, 'VIP Client');
    expect(renamed.label).toBe('VIP Client');

    await client.deleteWallet(added.id);
    const remaining = await client.listWallets();
    expect(remaining.some((w) => w.id === added.id)).toBe(false);
  });
});
