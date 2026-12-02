import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { isValidStellarPublicKey, truncateAddress } from '@/lib/strkey';
import { colors, radii } from '@/lib/theme';
import type { Wallet } from '@/types/api';

export default function WalletsTabScreen() {
  const { api } = useAuth();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [publicKey, setPublicKey] = useState('');
  const [label, setLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWallets = useCallback(async () => {
    try {
      const list = await api.listWallets();
      setWallets(list);
    } catch {
      // ignore transient error
    }
  }, [api]);

  useEffect(() => {
    void loadWallets();
  }, [loadWallets]);

  const handleAdd = async () => {
    if (!isValidStellarPublicKey(publicKey)) {
      setError('Enter a valid 56-character Stellar public key starting with G.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.addWallet(publicKey, label);
      setPublicKey('');
      setLabel('');
      await loadWallets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add wallet.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (wallet: Wallet) => {
    Alert.alert(
      'Remove Wallet',
      `Stop watching ${wallet.label || truncateAddress(wallet.publicKey)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await api.deleteWallet(wallet.id);
            await loadWallets();
          },
        },
      ],
    );
  };

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={wallets}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.formCard}>
          <Text style={styles.heading}>Add Watch-Only Wallet</Text>
          <Text style={styles.hint}>Only public keys (G...) are accepted. Secret keys are never stored.</Text>

          <TextInput
            value={publicKey}
            onChangeText={setPublicKey}
            placeholder="G... (56 characters)"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
            autoCorrect={false}
            style={styles.input}
          />

          <TextInput
            value={label}
            onChangeText={setLabel}
            placeholder="Nickname (optional, e.g. Client Invoices)"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            onPress={handleAdd}
            disabled={submitting || !publicKey.trim()}
            style={[styles.primaryBtn, (submitting || !publicKey.trim()) && styles.disabled]}
          >
            <Text style={styles.primaryBtnText}>
              {submitting ? 'Adding…' : 'Watch Address'}
            </Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.walletRow}>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.walletLabel}>{item.label || 'Watched Wallet'}</Text>
            <Text style={styles.walletKey}>{truncateAddress(item.publicKey, 8, 6)}</Text>
          </View>
          <Pressable onPress={() => handleDelete(item)} style={styles.removeBtn}>
            <Text style={styles.removeBtnText}>Remove</Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12 },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 10,
    marginBottom: 8,
  },
  heading: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.textPrimary,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: colors.blue,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  disabled: { opacity: 0.5 },
  error: { color: colors.danger, fontSize: 12 },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  walletLabel: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  walletKey: { color: colors.cyan, fontSize: 12 },
  removeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.dangerBg,
  },
  removeBtnText: { color: colors.danger, fontSize: 12, fontWeight: '700' },
});
