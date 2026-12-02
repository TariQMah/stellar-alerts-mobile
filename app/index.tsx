import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/lib/theme';

export default function IndexScreen() {
  const { token, isRestoring } = useAuth();

  if (isRestoring) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.cyan} />
      </View>
    );
  }

  return <Redirect href={token ? '/(tabs)' : '/signin'} />;
}
