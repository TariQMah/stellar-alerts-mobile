/**
 * Extracts a magic link verification token from either:
 * - A raw token string (e.g. "eyJhbGciOi...")
 * - A full web or deep-link URL containing `?token=...`
 */
export function extractMagicLinkToken(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (trimmed.includes('://') || trimmed.includes('?')) {
    try {
      const normalized = trimmed.includes('://')
        ? trimmed
        : `https://placeholder.local/${trimmed.replace(/^\/+/, '')}`;
      const url = new URL(normalized);
      const token = url.searchParams.get('token')?.trim();
      return token && token.length > 0 ? token : null;
    } catch {
      const match = trimmed.match(/[?&]token=([^&#\s]+)/i);
      return match ? decodeURIComponent(match[1]).trim() : null;
    }
  }

  // Raw token must not contain whitespace
  if (/\s/.test(trimmed)) return null;
  return trimmed;
}
