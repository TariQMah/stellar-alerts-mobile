import { StyleSheet, View } from 'react-native';
import { colors, radii } from '@/lib/theme';

export function WalletSkeleton({ count = 2 }: { count?: number }) {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.left}>
            <View style={styles.titleBar} />
            <View style={styles.keyBar} />
          </View>
          <View style={styles.actionPill} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  left: { gap: 8, flex: 1, paddingRight: 16 },
  titleBar: {
    height: 14,
    width: '48%',
    borderRadius: 6,
    backgroundColor: colors.surfaceElevated,
  },
  keyBar: {
    height: 11,
    width: '72%',
    borderRadius: 6,
    backgroundColor: colors.surfaceElevated,
  },
  actionPill: {
    height: 28,
    width: 64,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
  },
});
