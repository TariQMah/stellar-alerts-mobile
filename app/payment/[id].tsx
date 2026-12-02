import { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { getStellarExpertTxUrl } from '@/lib/explorer';
import { formatAssetAmount, formatRelativeTime } from '@/lib/format';
import { formatPaymentReceipt } from '@/lib/receipt';
import { colors, radii } from '@/lib/theme';

export default function PaymentDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    txHash?: string;
    fromAddress?: string;
    amount?: string;
    asset?: string;
    memo?: string;
    receivedAt?: string;
  }>();

  const { user } = useAuth();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const amount = params.amount ?? '0';
  const asset = params.asset ?? 'XLM';
  const fromAddress = params.fromAddress ?? '';
  const txHash = params.txHash ?? '';
  const memo = params.memo ?? '';
  const receivedAt = params.receivedAt ?? '';
  const explorerUrl = txHash ? getStellarExpertTxUrl(txHash) : null;

  const handleOpenExplorer = async () => {
    if (!explorerUrl) return;
    await Linking.openURL(explorerUrl);
  };

  const handleShareReceipt = async () => {
    const message = formatPaymentReceipt({
      amount,
      asset,
      fromAddress,
      txHash,
      receivedAt,
      memo: memo || null,
      recipientName: user?.displayName ?? null,
    });
    await Share.share({
      title: 'Stellar Payment Receipt',
      message,
    });
  };

  const handleMarkCopied = (field: string) => {
    setCopiedField(field);
    setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 1800);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Payment Received</Text>
        <Text style={styles.heroAmount}>+{formatAssetAmount(amount, asset)}</Text>
        {receivedAt ? (
          <Text style={styles.heroTime}>
            {formatRelativeTime(receivedAt)} · {new Date(receivedAt).toLocaleString()}
          </Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.label}>Sender Public Key</Text>
          <Text selectable style={styles.monoValue}>
            {fromAddress || 'Unavailable'}
          </Text>
          {fromAddress ? (
            <Pressable
              onPress={() => handleMarkCopied('sender')}
              style={styles.inlineBtn}
            >
              <Text style={styles.inlineBtnText}>
                {copiedField === 'sender' ? 'Selected — long-press to copy' : 'Select Sender Key'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.divider} />

        <View style={styles.field}>
          <Text style={styles.label}>Transaction Hash</Text>
          <Text selectable style={styles.monoValue}>
            {txHash || 'Unavailable'}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.field}>
          <Text style={styles.label}>Memo</Text>
          <Text selectable style={styles.value}>
            {memo || 'No memo attached'}
          </Text>
        </View>
      </View>

      <Pressable onPress={handleShareReceipt} style={styles.shareBtn}>
        <Text style={styles.shareBtnText}>Share Payment Receipt</Text>
      </Pressable>

      {explorerUrl ? (
        <Pressable onPress={handleOpenExplorer} style={styles.explorerBtn}>
          <Text style={styles.explorerBtnText}>Open in Stellar Expert ↗</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16 },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderActive,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  heroLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  heroAmount: { color: colors.emerald, fontSize: 30, fontWeight: '800' },
  heroTime: { color: colors.textMuted, fontSize: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 14,
  },
  field: { gap: 6 },
  label: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  value: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  monoValue: {
    color: colors.cyan,
    fontSize: 12,
    lineHeight: 18,
  },
  divider: { height: 1, backgroundColor: colors.border },
  inlineBtn: { alignSelf: 'flex-start', paddingVertical: 4 },
  inlineBtnText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  shareBtn: {
    backgroundColor: colors.blue,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  shareBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  explorerBtn: {
    backgroundColor: 'rgba(6,182,212,0.14)',
    borderWidth: 1,
    borderColor: colors.borderActive,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  explorerBtnText: { color: colors.cyan, fontSize: 14, fontWeight: '700' },
});
