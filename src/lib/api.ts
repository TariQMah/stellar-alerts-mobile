import type {
  Payment,
  PaymentSummary,
  TelegramSyncLink,
  UserProfile,
  Wallet,
  WalletIngestionStatus,
} from '@/types/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  getToken: () => string | null;
  getWorkspaceId?: () => string | null;
  fetchImpl?: typeof fetch;
}

export class StellarAlertsApiClient {
  private readonly baseUrl: string;
  private readonly getToken: () => string | null;
  private readonly getWorkspaceId?: () => string | null;
  private readonly fetchImpl: typeof fetch;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.getToken = config.getToken;
    this.getWorkspaceId = config.getWorkspaceId;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };

    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const workspaceId = this.getWorkspaceId?.();
    if (workspaceId) {
      headers['X-Workspace-Id'] = workspaceId;
    }

    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        typeof data?.error === 'string'
          ? data.error
          : data?.error?.message || data?.message || `Request failed (${res.status})`;
      const code = typeof data?.error === 'object' ? data.error?.code : data?.code;
      throw new ApiError(message, res.status, code);
    }

    return data as T;
  }

  async requestMagicLink(email: string): Promise<{ success: boolean; token?: string }> {
    return this.request('/auth/request-link', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim() }),
    });
  }

  async verifyMagicLink(token: string): Promise<{ success: boolean; token: string; user: UserProfile }> {
    return this.request(`/auth/verify?token=${encodeURIComponent(token)}`, {
      method: 'GET',
    });
  }

  async getMe(): Promise<{ success: boolean; user: UserProfile }> {
    return this.request('/auth/me', { method: 'GET' });
  }

  async updateProfile(input: {
    displayName?: string | null;
    completeOnboarding?: boolean;
  }): Promise<{ success: boolean; user: UserProfile }> {
    return this.request('/users/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  }

  async listWallets(): Promise<Wallet[]> {
    const data = await this.request<{ success: boolean; wallets: Wallet[] }>('/wallets');
    return data.wallets ?? [];
  }

  async addWallet(publicKey: string, label?: string): Promise<Wallet> {
    const data = await this.request<{ success: boolean; wallet: Wallet }>('/wallets', {
      method: 'POST',
      body: JSON.stringify({
        publicKey: publicKey.trim(),
        label: label?.trim() || 'Watched Wallet',
      }),
    });
    return data.wallet;
  }

  async updateWalletLabel(walletId: string, label: string): Promise<Wallet> {
    const data = await this.request<{ success: boolean; wallet: Wallet }>(
      `/wallets/${encodeURIComponent(walletId)}/metadata`,
      {
        method: 'PATCH',
        body: JSON.stringify({ label: label.trim() }),
      },
    );
    return data.wallet;
  }

  async getWalletIngestionStatus(walletId: string): Promise<WalletIngestionStatus> {
    const data = await this.request<{
      success?: boolean;
      status?: string;
      lastCursor?: string | null;
      lastSyncedAt?: string | null;
      ingestion?: {
        status?: string;
        lastCursor?: string | null;
        lastSyncedAt?: string | null;
      };
    }>(`/wallets/${encodeURIComponent(walletId)}/ingestion-status`);

    const source = data.ingestion ?? data;
    const rawStatus = (source.status ?? '').toLowerCase();
    const status: WalletIngestionStatus['status'] =
      rawStatus === 'synced' || Boolean(source.lastCursor)
        ? 'synced'
        : rawStatus === 'syncing'
          ? 'syncing'
          : 'pending';

    return {
      walletId,
      status,
      lastCursor: source.lastCursor ?? null,
      lastSyncedAt: source.lastSyncedAt ?? null,
    };
  }

  async deleteWallet(walletId: string): Promise<void> {
    await this.request(`/wallets/${encodeURIComponent(walletId)}`, {
      method: 'DELETE',
    });
  }

  async listPayments(limit = 50): Promise<Payment[]> {
    const data = await this.request<{ success: boolean; payments: Payment[] }>(
      `/payments?limit=${limit}`,
    );
    return data.payments ?? [];
  }

  async getPaymentSummary(): Promise<PaymentSummary> {
    const data = await this.request<{
      success: boolean;
      summary?: PaymentSummary;
      totalPayments?: number;
      totalVolumeXLM?: number;
    }>('/payments/summary');

    if (data.summary) return data.summary;
    return {
      totalPayments: data.totalPayments ?? 0,
      totalVolumeXLM: data.totalVolumeXLM ?? 0,
    };
  }

  async createTelegramSyncCode(): Promise<TelegramSyncLink> {
    const data = await this.request<{
      success: boolean;
      code: string;
      deepLink?: string;
      botUsername?: string;
      expiresAt?: string;
    }>('/notifications/telegram/sync-code', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const botUsername = (data.botUsername || 'StellarAlertsBot').replace(/^@/, '');
    return {
      code: data.code,
      botUsername,
      deepLink: data.deepLink || `https://t.me/${botUsername}?start=${data.code}`,
      expiresAt: data.expiresAt,
    };
  }

  async updateNotificationPreferences(input: {
    emailEnabled?: boolean;
    telegramEnabled?: boolean;
  }): Promise<{ success: boolean; message?: string }> {
    return this.request('/notifications/preferences', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }
}
