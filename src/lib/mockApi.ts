import type {
  Payment,
  PaymentSummary,
  TelegramSyncLink,
  UserProfile,
  Wallet,
  WalletIngestionStatus,
} from '@/types/api';
import type { StellarAlertsApiClient } from './api';

export type ApiClientLike = Pick<
  StellarAlertsApiClient,
  | 'requestMagicLink'
  | 'verifyMagicLink'
  | 'getMe'
  | 'updateProfile'
  | 'listWallets'
  | 'addWallet'
  | 'updateWalletLabel'
  | 'getWalletIngestionStatus'
  | 'deleteWallet'
  | 'listPayments'
  | 'getPaymentSummary'
  | 'createTelegramSyncCode'
  | 'updateNotificationPreferences'
>;

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

function createInitialState() {
  const user: UserProfile = {
    id: 'usr_demo_freelancer',
    email: 'ada@stellarfreelance.dev',
    displayName: 'Ada Sterling',
    defaultWorkspaceId: 'ws_personal_demo',
    onboardingCompletedAt: hoursAgo(72),
    notifyPrefs: {
      emailEnabled: true,
      telegramEnabled: false,
      telegramChatId: null,
    },
    workspaces: [
      {
        id: 'ws_personal_demo',
        name: 'Personal Workspace',
        type: 'personal',
        status: 'active',
        memberId: 'mem_demo_1',
        membershipRole: 'owner',
        grantedExperiences: ['freelancer'],
        permissions: [
          'wallets:read',
          'wallets:write',
          'payments:read',
          'notifications:write',
        ],
      },
    ],
  };

  const wallets: Wallet[] = [
    {
      id: 'w_demo_1',
      publicKey: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
      label: 'Client Invoices (Primary)',
      createdAt: hoursAgo(240),
    },
    {
      id: 'w_demo_2',
      publicKey: 'GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37',
      label: 'Design Retainers',
      createdAt: hoursAgo(120),
    },
  ];

  const payments: Payment[] = [
    {
      id: 'pay_demo_1',
      walletId: 'w_demo_1',
      txHash: 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
      fromAddress: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
      amount: '1250.00',
      asset: 'USDC',
      memo: 'Invoice #1048 — Mobile UI Sprint',
      receivedAt: hoursAgo(1),
    },
    {
      id: 'pay_demo_2',
      walletId: 'w_demo_1',
      txHash: 'b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678',
      fromAddress: 'GBDEVU63Y6NTHJQQZIKVTC23NWLQVP3WJ2RI2OTSJTNYOIGICST6DUXR',
      amount: '840.5',
      asset: 'XLM',
      memo: 'Audit Milestone 2',
      receivedAt: hoursAgo(5),
    },
    {
      id: 'pay_demo_3',
      walletId: 'w_demo_2',
      txHash: 'c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567890',
      fromAddress: 'GCZJM35NKGVK47BB4SPBDV25477PZYIYPVVG453LPYFNXLS3FGHDXOCM',
      amount: '650.00',
      asset: 'USDC',
      memo: 'November Retainer',
      receivedAt: hoursAgo(26),
    },
    {
      id: 'pay_demo_4',
      walletId: 'w_demo_1',
      txHash: 'd4e5f6789012345678901234567890abcdef1234567890abcdef1234567890ab',
      fromAddress: 'GBVOL67TMUQBGL4TZYNMY3ZQ5WGQYFPFD5VJRWXR72VA33VFNL225PL5',
      amount: '320',
      asset: 'EURC',
      memo: 'EU Client Wire',
      receivedAt: hoursAgo(48),
    },
    {
      id: 'pay_demo_5',
      walletId: 'w_demo_2',
      txHash: 'e5f6789012345678901234567890abcdef1234567890abcdef1234567890abcd',
      fromAddress: 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7',
      amount: '415.25',
      asset: 'XLM',
      memo: 'Logo Kit Delivery',
      receivedAt: hoursAgo(75),
    },
  ];

  return { user, wallets, payments };
}

export class MockStellarAlertsApiClient implements ApiClientLike {
  private state = createInitialState();

  async requestMagicLink(email: string): Promise<{ success: boolean; token?: string }> {
    const trimmed = email.trim();
    if (trimmed) {
      this.state.user = { ...this.state.user, email: trimmed };
    }
    return { success: true, token: 'demo_magic_token' };
  }

  async verifyMagicLink(
    _token: string,
  ): Promise<{ success: boolean; token: string; user: UserProfile }> {
    return {
      success: true,
      token: 'demo_session_jwt',
      user: { ...this.state.user },
    };
  }

  async getMe(): Promise<{ success: boolean; user: UserProfile }> {
    return { success: true, user: { ...this.state.user } };
  }

  async updateProfile(input: {
    displayName?: string | null;
    completeOnboarding?: boolean;
  }): Promise<{ success: boolean; user: UserProfile }> {
    this.state.user = {
      ...this.state.user,
      displayName:
        input.displayName !== undefined ? input.displayName : this.state.user.displayName,
      onboardingCompletedAt: input.completeOnboarding
        ? new Date().toISOString()
        : this.state.user.onboardingCompletedAt,
    };
    return { success: true, user: { ...this.state.user } };
  }

  async listWallets(): Promise<Wallet[]> {
    return [...this.state.wallets];
  }

  async addWallet(publicKey: string, label?: string): Promise<Wallet> {
    const wallet: Wallet = {
      id: `w_demo_${Date.now()}`,
      publicKey: publicKey.trim(),
      label: label?.trim() || 'Watched Wallet',
      createdAt: new Date().toISOString(),
    };
    this.state.wallets = [wallet, ...this.state.wallets];
    return wallet;
  }

  async updateWalletLabel(walletId: string, label: string): Promise<Wallet> {
    const trimmed = label.trim();
    let updated: Wallet | undefined;
    this.state.wallets = this.state.wallets.map((w) => {
      if (w.id !== walletId) return w;
      updated = { ...w, label: trimmed };
      return updated;
    });
    if (!updated) {
      throw new Error('Wallet not found');
    }
    return updated;
  }

  async getWalletIngestionStatus(walletId: string): Promise<WalletIngestionStatus> {
    const isInitial = walletId === 'w_demo_1' || walletId === 'w_demo_2';
    return {
      walletId,
      status: isInitial ? 'synced' : 'syncing',
      lastCursor: isInitial ? '2194857329104' : null,
      lastSyncedAt: isInitial ? new Date(Date.now() - 120_000).toISOString() : null,
    };
  }

  async deleteWallet(walletId: string): Promise<void> {
    this.state.wallets = this.state.wallets.filter((w) => w.id !== walletId);
  }

  async listPayments(limit = 50): Promise<Payment[]> {
    return this.state.payments.slice(0, limit);
  }

  async getPaymentSummary(): Promise<PaymentSummary> {
    const totalVolumeXLM = this.state.payments
      .filter((p) => p.asset.toUpperCase() === 'XLM' || p.asset.toLowerCase() === 'native')
      .reduce((acc, p) => acc + Number(p.amount), 0);

    return {
      totalPayments: this.state.payments.length,
      totalVolumeXLM,
    };
  }

  async createTelegramSyncCode(): Promise<TelegramSyncLink> {
    return {
      code: 'DEMO2026',
      botUsername: 'StellarAlertsBot',
      deepLink: 'https://t.me/StellarAlertsBot?start=DEMO2026',
      expiresAt: new Date(Date.now() + 600_000).toISOString(),
    };
  }

  async updateNotificationPreferences(input: {
    emailEnabled?: boolean;
    telegramEnabled?: boolean;
  }): Promise<{ success: boolean; message?: string }> {
    this.state.user = {
      ...this.state.user,
      notifyPrefs: {
        emailEnabled: input.emailEnabled ?? this.state.user.notifyPrefs?.emailEnabled ?? true,
        telegramEnabled:
          input.telegramEnabled ?? this.state.user.notifyPrefs?.telegramEnabled ?? false,
        telegramChatId: this.state.user.notifyPrefs?.telegramChatId ?? null,
      },
    };
    return { success: true, message: 'Demo preferences updated' };
  }
}
