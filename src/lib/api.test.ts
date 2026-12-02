import { describe, expect, it, vi } from 'vitest';
import { ApiError, StellarAlertsApiClient } from './api';

describe('StellarAlertsApiClient', () => {
  it('attaches Authorization and X-Workspace-Id headers on authenticated calls', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, wallets: [] }),
    });

    const client = new StellarAlertsApiClient({
      baseUrl: 'https://api.stellaralerts.io/',
      getToken: () => 'jwt_123',
      getWorkspaceId: () => 'ws_personal_1',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const wallets = await client.listWallets();
    expect(wallets).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stellaralerts.io/wallets',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt_123',
          'X-Workspace-Id': 'ws_personal_1',
        }),
      }),
    );
  });

  it('throws ApiError with status and code on HTTP failure', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ error: { message: 'Forbidden', code: 'WORKSPACE_ACCESS_DENIED' } }),
    });

    const client = new StellarAlertsApiClient({
      baseUrl: 'https://api.stellaralerts.io',
      getToken: () => 'jwt_123',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    await expect(client.listWallets()).rejects.toMatchObject({
      name: 'ApiError',
      status: 403,
      code: 'WORKSPACE_ACCESS_DENIED',
    } satisfies Partial<ApiError>);
  });

  it('builds a fallback Telegram deepLink when backend returns only sync code', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, code: 'ABC123' }),
    });

    const client = new StellarAlertsApiClient({
      baseUrl: 'https://api.stellaralerts.io',
      getToken: () => 'jwt_123',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const sync = await client.createTelegramSyncCode();
    expect(sync.deepLink).toBe('https://t.me/StellarAlertsBot?start=ABC123');
  });

  it('updates wallet nickname via PATCH /wallets/:id/metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        wallet: {
          id: 'w1',
          publicKey: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
          label: 'Client Retainers',
          createdAt: '2026-12-01T00:00:00Z',
        },
      }),
    });

    const client = new StellarAlertsApiClient({
      baseUrl: 'https://api.stellaralerts.io',
      getToken: () => 'jwt_123',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const updated = await client.updateWalletLabel('w1', '  Client Retainers  ');
    expect(updated.label).toBe('Client Retainers');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.stellaralerts.io/wallets/w1/metadata',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ label: 'Client Retainers' }),
      }),
    );
  });

  it('parses wallet ingestion status for synced and newly added wallets', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          lastCursor: '987654321',
          lastSyncedAt: '2026-12-01T10:00:00Z',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          lastCursor: null,
        }),
      });

    const client = new StellarAlertsApiClient({
      baseUrl: 'https://api.stellaralerts.io',
      getToken: () => 'jwt_123',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    const synced = await client.getWalletIngestionStatus('w1');
    expect(synced).toEqual({
      walletId: 'w1',
      status: 'synced',
      lastCursor: '987654321',
      lastSyncedAt: '2026-12-01T10:00:00Z',
    });

    const pending = await client.getWalletIngestionStatus('w2');
    expect(pending.status).toBe('pending');
  });
});
