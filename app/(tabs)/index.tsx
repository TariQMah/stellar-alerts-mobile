import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { formatAssetAmount, formatRelativeTime } from '@/lib/format';
import { truncateAddress } from '@/lib/strkey';
import { colors, radii } from '@/lib/theme';
import type { Payment, PaymentSummary, Wallet } from '@/types/api';

export default function PaymentsTabScreen() {
  const { api } = useAuth();
  const router = useRouter();

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<PaymentSummary>({ totalPayments: 0, totalVolumeXLM: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [walletList, paymentList, paymentSummary] = await Promise.all([
        api.listWallets(),
        api.listPayments(30),
        api.getPaymentSummary(),
      ]);
      setWallets(walletList);
      setPayments(paymentList);
      setSummary(paymentSummary);
    } catch {
      // Keep last known state on transient network error
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={payments}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor={colors.cyan} />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Total Received</Text>
              <Text style={styles.statValue}>
                {formatAssetAmount(summary.totalVolumeXLM, 'XLM')}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Payments</Text>
              <Text style={styles.statValue}>{summary.totalPayments}</Text>
            </View>
          </View>

          {wallets.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Watch your first Stellar wallet</Text>
              <Text style={styles.emptyBody}>
                Add any public Stellar key (G...) to receive instant alerts and track incoming freelance payments.
              </Text>
              <Pressable
                onPress={() => router.push('/(tabs)/wallets')}
                style={styles.ctaBtn}
              >
                <Text style={styles.ctaBtnText}>+ Add Watch-Only Wallet</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.sectionTitle}>Recent Payments</Text>
          )}
        </View>
      }
      ListEmptyComponent={
        wallets.length > 0 ? (
          <View style={styles.emptyList}>
            <Text style={styles.emptyBody}>
              No incoming payments recorded yet. Pull down to refresh.
            </Text>
          </View>
        ) : null
      }
      renderItem={({ item }) => (
        <View style={styles.paymentRow}>
          <View style={styles.paymentLeft}>
            <Text style={styles.paymentAmount}>
              +{formatAssetAmount(item.amount, item.asset)}
            </Text>
            <Text style={styles.paymentSender}>
              From {truncateAddress(item.fromAddress)}
            </Text>
            {item.memo ? <Text style={styles.paymentMemo}>Memo: {item.memo}</Text> : null}
          </View>
          <Text style={styles.paymentTime}>{formatRelativeTime(item.receivedAt)}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12 },
  header: { gap: 16, marginBottom: 4 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
  },
  statLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  statValue: { color: colors.textPrimary, fontSize: 20, fontWeight: '800' },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderActive,
    padding: 20,
    gap: 10,
  },
  emptyTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '800' },
  emptyBody: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
  ctaBtn: {
    marginTop: 6,
    backgroundColor: colors.blue,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ctaBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  sectionTitle: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  emptyList: { paddingVertical: 24, alignItems: 'center' },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  paymentLeft: { gap: 3, flex: 1, paddingRight: 8 },
  paymentAmount: { color: colors.emerald, fontSize: 16, fontWeight: '700' },
  paymentSender: { color: colors.textSecondary, fontSize: 12 },
  paymentMemo: { color: colors.textMuted, fontSize: 11 },
  paymentTime: { color: colors.textMuted, fontSize: 12 },
});
