import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { colors, radii } from '@/lib/theme';

export default function SignInScreen() {
  const { api, signInWithToken } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'input' | 'sent'>('input');
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestLink = async () => {
    const target = email.trim();
    if (!target || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.requestMagicLink(target);
      if (res.success) {
        setStep('sent');
        setDevToken(res.token ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send magic link.');
    } finally {
      setLoading(false);
    }
  };

  const handleDevVerify = async () => {
    if (!devToken || loading) return;
    setLoading(true);
    setError(null);
    try {
      const verified = await api.verifyMagicLink(devToken);
      await signInWithToken(verified.token);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Personal &amp; Freelancer</Text>
          </View>

          <Text style={styles.title}>Stellar Alerts</Text>
          <Text style={styles.subtitle}>
            Instant incoming Stellar payment alerts and clean receipts — 100% non-custodial.
          </Text>

          {step === 'input' ? (
            <View style={styles.form}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                style={styles.input}
              />

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                onPress={handleRequestLink}
                disabled={loading || !email.trim()}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  (loading || !email.trim()) && styles.disabledBtn,
                  pressed && styles.pressedBtn,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryBtnText}>Send Magic Link</Text>
                )}
              </Pressable>
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.sentHeading}>Check your inbox</Text>
              <Text style={styles.sentBody}>
                We sent a passwordless sign-in link to {email.trim()}.
              </Text>

              {devToken ? (
                <Pressable
                  onPress={handleDevVerify}
                  disabled={loading}
                  style={styles.devBtn}
                >
                  <Text style={styles.devBtnText}>
                    {loading ? 'Signing in…' : 'Dev Mode: Authenticate Instantly'}
                  </Text>
                </Pressable>
              ) : null}

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                onPress={() => {
                  setStep('input');
                  setDevToken(null);
                  setError(null);
                }}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Use another email</Text>
              </Pressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    gap: 14,
  },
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
  title: { color: colors.textPrimary, fontSize: 28, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  form: { gap: 12, marginTop: 8 },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.textPrimary,
    fontSize: 15,
  },
  primaryBtn: {
    backgroundColor: colors.blue,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  devBtn: {
    backgroundColor: colors.emeraldBg,
    borderWidth: 1,
    borderColor: colors.emerald,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  devBtnText: { color: colors.emerald, fontSize: 14, fontWeight: '700' },
  secondaryBtn: { paddingVertical: 10, alignItems: 'center' },
  secondaryBtnText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  disabledBtn: { opacity: 0.5 },
  pressedBtn: { opacity: 0.85 },
  sentHeading: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  sentBody: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  error: { color: colors.danger, fontSize: 13 },
});
