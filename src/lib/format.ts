export function formatAssetAmount(amount: string | number, asset: string): string {
  const numeric = typeof amount === 'number' ? amount : Number.parseFloat(amount);
  if (!Number.isFinite(numeric)) return `0 ${asset}`;

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: numeric < 1 ? 2 : 0,
    maximumFractionDigits: numeric < 1 ? 7 : 2,
  }).format(numeric);

  return `${formatted} ${asset}`;
}

export function formatRelativeTime(isoDate: string, nowMs = Date.now()): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return '';

  const diffSec = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
