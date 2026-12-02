import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { colors, radii } from '@/lib/theme';

export default function VerifyDeepLinkScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const { api, signInWithToken } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Missing verification token.');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await api.verifyMagicLink(String(token));
        if (!cancelled) {
          await signInWithToken(res.token);
          router.replace('/(tabs)');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Magic link expired or invalid.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, api, signInWithToken, router]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        {error ? (
          <>
            <Text style={styles.error}>{error}</Text>
            <Pressable onPress={() => router.replace('/signin')} style={styles.btn}>
              <Text style={styles.btnText}>Back to Sign In</Text>
            </Pressable>
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={colors.cyan} />
            <Text style={styles.label}>Signing you into Personal Workspace…</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  label: { color: colors.textSecondary, fontSize: 14 },
  error: { color: colors.danger, fontSize: 14, textAlign: 'center' },
  btn: {
    backgroundColor: colors.blue,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radii.md,
  },
  btnText: { color: '#fff', fontWeight: '700' },
});
