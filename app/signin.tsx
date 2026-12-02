import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { extractMagicLinkToken } from '@/lib/magicLink';
import { colors, radii } from '@/lib/theme';

const RESEND_COOLDOWN_SECONDS = 30;

export default function SignInScreen() {
  const { api, isDemoMode, signInWithToken } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'input' | 'sent'>('input');
  const [devToken, setDevToken] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showManualToken, setShowManualToken] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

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
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send magic link.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async (rawToken: string) => {
    const token = extractMagicLinkToken(rawToken);
    if (!token) {
      setError('Paste a valid verification link or token.');
      return;
    }
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const verified = await api.verifyMagicLink(token);
      await signInWithToken(verified.token);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDevVerify = async () => {
    if (!devToken) return;
    await handleVerifyToken(devToken);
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

              {isDemoMode ? (
                <Pressable
                  onPress={() => handleVerifyToken('demo_magic_token')}
                  disabled={loading}
                  style={styles.devBtn}
                >
                  <Text style={styles.devBtnText}>
                    {loading ? 'Entering Demo…' : 'Preview with Demo Data'}
                  </Text>
                </Pressable>
              ) : null}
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
                onPress={handleRequestLink}
                disabled={loading || resendCooldown > 0}
                style={[
                  styles.outlineBtn,
                  (loading || resendCooldown > 0) && styles.disabledBtn,
                ]}
              >
                <Text style={styles.outlineBtnText}>
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : 'Resend Magic Link'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setShowManualToken((prev) => !prev)}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>
                  {showManualToken
                    ? 'Hide manual token input'
                    : 'Opened email on another device? Paste link/token'}
                </Text>
              </Pressable>

              {showManualToken ? (
                <View style={styles.manualBox}>
                  <TextInput
                    value={manualInput}
                    onChangeText={setManualInput}
                    placeholder="Paste verification URL or token"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.input}
                  />
                  <Pressable
                    onPress={() => handleVerifyToken(manualInput)}
                    disabled={loading || !manualInput.trim()}
                    style={[
                      styles.primaryBtn,
                      (loading || !manualInput.trim()) && styles.disabledBtn,
                    ]}
                  >
                    <Text style={styles.primaryBtnText}>Verify Token</Text>
                  </Pressable>
                </View>
              ) : null}

              <Pressable
                onPress={() => {
                  setStep('input');
                  setDevToken(null);
                  setResendCooldown(0);
                  setShowManualToken(false);
                  setManualInput('');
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
  outlineBtn: {
    borderWidth: 1,
    borderColor: colors.borderActive,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  outlineBtnText: { color: colors.cyan, fontSize: 14, fontWeight: '700' },
  manualBox: { gap: 10, marginTop: 4 },
  disabledBtn: { opacity: 0.5 },
  pressedBtn: { opacity: 0.85 },
  sentHeading: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  sentBody: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  error: { color: colors.danger, fontSize: 13 },
});
