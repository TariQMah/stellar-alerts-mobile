export type StellarNetwork = 'testnet' | 'public';

export function resolveStellarNetwork(raw?: string | null): StellarNetwork {
  const normalized = (raw ?? '').trim().toLowerCase();
  if (normalized === 'mainnet' || normalized === 'public') {
    return 'public';
  }
  return 'testnet';
}

export function getStellarExpertTxUrl(
  txHash: string,
  network?: string | null,
): string {
  const envNetwork =
    network ??
    (typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_STELLAR_NETWORK : undefined);
  const net = resolveStellarNetwork(envNetwork);
  return `https://stellar.expert/explorer/${net}/tx/${encodeURIComponent(txHash.trim())}`;
}

export function getStellarExpertAccountUrl(
  publicKey: string,
  network?: string | null,
): string {
  const envNetwork =
    network ??
    (typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_STELLAR_NETWORK : undefined);
  const net = resolveStellarNetwork(envNetwork);
  return `https://stellar.expert/explorer/${net}/account/${encodeURIComponent(publicKey.trim())}`;
}
