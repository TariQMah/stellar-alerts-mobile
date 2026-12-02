import { describe, expect, it } from 'vitest';
import { escapeCsvField, serializePaymentsToCsv } from './csv';
import type { Payment } from '@/types/api';

describe('CSV export serializer', () => {
  it('quotes fields with commas, quotes, or newlines per RFC 4180', () => {
    expect(escapeCsvField('Invoice, "Q4"')).toBe('"Invoice, ""Q4"""');
    expect(escapeCsvField('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
  });

  it('neutralizes spreadsheet formula injection prefixes', () => {
    expect(escapeCsvField('=CMD()')).toBe("'=CMD()");
    expect(escapeCsvField('+1+1')).toBe("'+1+1");
    expect(escapeCsvField('-2+3')).toBe("'-2+3");
    expect(escapeCsvField('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
  });

  it('serializes payments with CRLF line endings and normalized asset codes', () => {
    const payments: Payment[] = [
      {
        id: 'p1',
        walletId: 'w1',
        txHash: 'abc123',
        fromAddress: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
        amount: '150.5',
        asset: 'native',
        memo: '=HYPERLINK("http://evil.example")',
        receivedAt: '2026-12-01T10:00:00Z',
      },
    ];

    const csv = serializePaymentsToCsv(payments);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe('date_utc,amount,asset,from_address,memo,tx_hash');
    expect(lines[1]).toContain(',150.5,XLM,');
    expect(lines[1]).toContain('"\'=HYPERLINK(""http://evil.example"")"');
  });
});
