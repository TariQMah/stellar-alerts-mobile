import { describe, expect, it } from 'vitest';
import { resolveInitialRoute } from './onboarding';

describe('resolveInitialRoute', () => {
  it('routes unauthenticated users to /signin', () => {
    expect(resolveInitialRoute(null, null)).toBe('/signin');
  });

  it('routes first-time authenticated users without onboardingCompletedAt to /onboarding', () => {
    expect(
      resolveInitialRoute('jwt_tok', {
        id: 'u1',
        email: 'ada@example.com',
        onboardingCompletedAt: null,
      }),
    ).toBe('/onboarding');
  });

  it('routes returning users with onboardingCompletedAt to /(tabs)', () => {
    expect(
      resolveInitialRoute('jwt_tok', {
        id: 'u1',
        email: 'ada@example.com',
        onboardingCompletedAt: '2026-12-01T10:00:00Z',
      }),
    ).toBe('/(tabs)');
  });
});
