import { describe, expect, it } from 'vitest';
import {
  getStellarExpertAccountUrl,
  getStellarExpertTxUrl,
  resolveStellarNetwork,
} from './explorer';

describe('explorer URL builder', () => {
  it('resolves mainnet/public to public and defaults to testnet', () => {
    expect(resolveStellarNetwork('mainnet')).toBe('public');
    expect(resolveStellarNetwork('public')).toBe('public');
    expect(resolveStellarNetwork('testnet')).toBe('testnet');
    expect(resolveStellarNetwork(undefined)).toBe('testnet');
  });

  it('builds testnet and mainnet transaction URLs', () => {
    expect(getStellarExpertTxUrl('abc123', 'testnet')).toBe(
      'https://stellar.expert/explorer/testnet/tx/abc123',
    );
    expect(getStellarExpertTxUrl('abc123', 'mainnet')).toBe(
      'https://stellar.expert/explorer/public/tx/abc123',
    );
  });

  it('builds account explorer URLs', () => {
    expect(getStellarExpertAccountUrl('GABC123', 'public')).toBe(
      'https://stellar.expert/explorer/public/account/GABC123',
    );
  });
});
