import type { Payment } from '@/types/api';
import { normalizeAssetCode } from './paymentFilter';

const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

export function escapeCsvField(raw: string | number | null | undefined): string {
  let value = raw === null || raw === undefined ? '' : String(raw);

  // Neutralize CSV formula injection in Excel / Google Sheets
  if (value.length > 0 && FORMULA_PREFIXES.includes(value[0])) {
    value = `'${value}`;
  }

  const needsQuotes = /[",\r\n]/.test(value);
  if (!needsQuotes) return value;

  return `"${value.replace(/"/g, '""')}"`;
}

export function serializePaymentsToCsv(payments: Payment[]): string {
  const header = ['date_utc', 'amount', 'asset', 'from_address', 'memo', 'tx_hash'];
  const rows = payments.map((p) =>
    [
      escapeCsvField(p.receivedAt),
      escapeCsvField(p.amount),
      escapeCsvField(normalizeAssetCode(p.asset)),
      escapeCsvField(p.fromAddress),
      escapeCsvField(p.memo ?? ''),
      escapeCsvField(p.txHash),
    ].join(','),
  );

  return [header.join(','), ...rows].join('\r\n');
}
