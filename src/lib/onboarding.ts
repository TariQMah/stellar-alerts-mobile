import type { UserProfile } from '@/types/api';

export type InitialAppRoute = '/signin' | '/onboarding' | '/(tabs)';

export function resolveInitialRoute(
  token: string | null,
  user: UserProfile | null,
): InitialAppRoute {
  if (!token) return '/signin';
  if (user && !user.onboardingCompletedAt) return '/onboarding';
  return '/(tabs)';
}
