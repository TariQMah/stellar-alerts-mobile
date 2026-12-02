import { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { isValidStellarPublicKey } from '@/lib/strkey';
import { colors, radii } from '@/lib/theme';

export default function OnboardingScreen() {
  const { api, user, refreshProfile } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [publicKey, setPublicKey] = useState('');
  const [walletLabel, setWalletLabel] = useState('Main Freelance Wallet');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinueStep1 = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.updateProfile({ displayName: displayName.trim() || null });
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save display name.');
    } finally {
      setBusy(false);
    }
  };

  const handleConnectTelegram = async () => {
    setBusy(true);
    setError(null);
    try {
      const sync = await api.createTelegramSyncCode();
      await Linking.openURL(sync.deepLink);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate Telegram link.');
    } finally {
      setBusy(false);
    }
  };

  const handleFinish = async (skipWallet = false) => {
    setBusy(true);
    setError(null);
    try {
      if (!skipWallet && publicKey.trim()) {
        if (!isValidStellarPublicKey(publicKey)) {
          setError('Enter a valid 56-character Stellar public key starting with G.');
          setBusy(false);
          return;
        }
        await api.addWallet(publicKey, walletLabel);
      }
      await api.updateProfile({
        displayName: displayName.trim() || null,
        completeOnboarding: true,
      });
      await refreshProfile();
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete setup.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Step {step} of 2 · Personal Setup</Text>
        </View>

        {step === 1 ? (
          <View style={styles.card}>
            <Text style={styles.title}>Welcome to Stellar Alerts</Text>
            <Text style={styles.subtitle}>
              Add your name so payment receipts and alerts look personal and clear.
            </Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your name or freelance studio"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable
              onPress={handleContinueStep1}
              disabled={busy}
              style={[styles.primaryBtn, busy && styles.disabled]}
            >
              <Text style={styles.primaryBtnText}>
                {busy ? 'Saving…' : 'Continue'}
              </Text>
            </Pressable>
            <Pressable onPress={() => handleFinish(true)} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip setup for now</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.title}>Watch your first wallet</Text>
            <Text style={styles.subtitle}>
              Paste a public Stellar key (G...) to track incoming client payments. Secret keys are never requested.
            </Text>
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
              value={walletLabel}
              onChangeText={setWalletLabel}
              placeholder="Nickname (e.g. Client Invoices)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Pressable
              onPress={handleConnectTelegram}
              disabled={busy}
              style={styles.telegramBtn}
            >
              <Text style={styles.telegramBtnText}>1-Click Connect Telegram Alerts</Text>
            </Pressable>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              onPress={() => handleFinish(false)}
              disabled={busy}
              style={[styles.primaryBtn, busy && styles.disabled]}
            >
              <Text style={styles.primaryBtnText}>
                {busy ? 'Finishing…' : 'Finish Setup'}
              </Text>
            </Pressable>
            <Pressable onPress={() => handleFinish(true)} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip for now</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 14 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(6,182,212,0.12)',
    borderWidth: 1,
    borderColor: colors.borderActive,
  },
  badgeText: { color: colors.cyan, fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
    gap: 12,
  },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: colors.blue,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  telegramBtn: {
    backgroundColor: 'rgba(6,182,212,0.14)',
    borderWidth: 1,
    borderColor: colors.borderActive,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  telegramBtnText: { color: colors.cyan, fontSize: 14, fontWeight: '700' },
  skipBtn: { paddingVertical: 8, alignItems: 'center' },
  skipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  disabled: { opacity: 0.5 },
  error: { color: colors.danger, fontSize: 13 },
});
