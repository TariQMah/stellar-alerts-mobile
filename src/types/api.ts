export type WorkspaceType = 'personal' | 'business' | 'project';
export type ExperienceId = 'freelancer' | 'merchant' | 'developer' | 'soroban';
export type MembershipRole = 'owner' | 'administrator' | 'member' | 'viewer';

export interface WorkspaceSummary {
  id: string;
  name: string;
  type: WorkspaceType;
  status: string;
  memberId: string;
  membershipRole: MembershipRole;
  grantedExperiences: ExperienceId[];
  permissions: string[];
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  telegramEnabled: boolean;
  telegramChatId?: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName?: string | null;
  defaultWorkspaceId?: string | null;
  onboardingCompletedAt?: string | null;
  workspaces?: WorkspaceSummary[];
  notifyPrefs?: NotificationPreferences | null;
}

export interface Wallet {
  id: string;
  publicKey: string;
  label?: string | null;
  createdAt: string;
}

export interface WalletIngestionStatus {
  walletId: string;
  status: 'synced' | 'syncing' | 'pending';
  lastCursor?: string | null;
  lastSyncedAt?: string | null;
}

export interface Payment {
  id: string;
  walletId: string;
  txHash: string;
  fromAddress: string;
  amount: string | number;
  asset: string;
  memo?: string | null;
  receivedAt: string;
}

export interface PaymentSummary {
  totalPayments: number;
  totalVolumeXLM: number;
}

export interface TelegramSyncLink {
  code: string;
  deepLink: string;
  botUsername: string;
  expiresAt?: string;
}
