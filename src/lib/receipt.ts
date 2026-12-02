import { getStellarExpertTxUrl } from './explorer';
import { formatAssetAmount } from './format';
import { normalizeAssetCode } from './paymentFilter';

export interface ReceiptInput {
  amount: string | number;
  asset: string;
  fromAddress: string;
  txHash: string;
  receivedAt: string;
  memo?: string | null;
  recipientName?: string | null;
  network?: string | null;
}

export function formatPaymentReceipt(input: ReceiptInput): string {
  const formattedAmount = formatAssetAmount(input.amount, normalizeAssetCode(input.asset));
  const timestamp = input.receivedAt
    ? new Date(input.receivedAt).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
    : 'Confirmed';

  const lines = [
    'Stellar Payment Receipt',
    '───────────────────────',
    `Amount: +${formattedAmount}`,
    `Date: ${timestamp}`,
    `From: ${input.fromAddress}`,
  ];

  if (input.recipientName?.trim()) {
    lines.push(`Recipient: ${input.recipientName.trim()}`);
  }

  if (input.memo?.trim()) {
    lines.push(`Memo: ${input.memo.trim()}`);
  }

  lines.push(`Transaction: ${input.txHash}`);
  if (input.txHash) {
    lines.push(`Verify: ${getStellarExpertTxUrl(input.txHash, input.network)}`);
  }

  return lines.join('\n');
}
