# Architecture — Stellar Alerts Mobile

## 1. Product Scope

`stellar-alerts-mobile` is strictly scoped to the **Personal / Freelancer** experience defined in Stellar Alerts' 4-layer architecture (`Identity → Workspace → Authorization → Experience`).

It intentionally excludes Merchant/Treasury analytics, Developer API consoles, Soroban XDR tooling, and Internal SecOps surfaces so freelancers get a fast, uncluttered mobile experience.

## 2. Data Flow

```text
Stellar Network (Horizon SSE)
  → Stellar Alerts Fastify API (stellar-alerts)
    → REST (/auth/*, /wallets, /payments, /notifications/*) + WebSocket (/ws)
      → Stellar Alerts Mobile (Expo Router + React Native)
```

## 3. Directory Structure

```text
stellar-alerts-mobile/
├── app/
│   ├── _layout.tsx          # Root Stack + AuthProvider
│   ├── index.tsx            # Auth redirect gate
│   ├── signin.tsx           # Passwordless Magic Link sign-in
│   ├── verify.tsx           # Deep-link verification (stellaralerts://verify)
│   └── (tabs)/
│       ├── _layout.tsx      # 3-tab bottom navigation
│       ├── index.tsx        # Payments Overview & live feed
│       ├── wallets.tsx      # Watch-only wallet manager (StrKey guarded)
│       └── settings.tsx     # Profile, 1-click Telegram, email receipts
├── src/
│   ├── context/AuthContext.tsx
│   ├── lib/
│   │   ├── api.ts           # Typed REST client with Bearer + X-Workspace-Id
│   │   ├── strkey.ts        # Base32 + CRC16-XMODEM Ed25519 public key validator
│   │   ├── format.ts        # Plain-language amount & relative time formatters
│   │   └── theme.ts         # Unified dark-glass Cyan/Blue design tokens
│   └── types/api.ts         # Shared DTO contracts matching stellar-alerts API
└── docs/
    └── drips-wave-issues.json
```

## 4. Security Boundaries

- **Session Storage:** Session JWTs are stored exclusively in `expo-secure-store` (iOS Keychain / Android Keystore), never in unencrypted `AsyncStorage`.
- **Non-Custodial Guard:** `isValidStellarPublicKey` validates version byte `6 << 3` (`G...`) and CRC16-XMODEM checksum locally before any network request.
- **Workspace Context:** Every authenticated API call attaches `X-Workspace-Id` for the active Personal workspace.
