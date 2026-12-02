# Stellar Alerts Mobile ⚡📱

[![CI](https://github.com/stellar-alerts-labs/stellar-alerts-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/stellar-alerts-labs/stellar-alerts-mobile/actions/workflows/ci.yml)
[![Security](https://github.com/stellar-alerts-labs/stellar-alerts-mobile/actions/workflows/security.yml/badge.svg)](https://github.com/stellar-alerts-labs/stellar-alerts-mobile/actions/workflows/security.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Expo](https://img.shields.io/badge/Expo-SDK_58-black.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.88-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)](https://www.typescriptlang.org/)

**Non-Custodial Mobile Payment Tracker & Instant Alert App for Stellar Personal & Freelancer Accounts**

`stellar-alerts-mobile` is the official React Native + Expo companion app for [Stellar Alerts](https://github.com/stellar-alerts-labs/stellar-alerts), purpose-built for **Personal & Freelancer** users who want instant incoming payment notifications, searchable payment history, shareable client receipts, and CSV exports on iOS and Android — without any enterprise, developer, or security-ops clutter.

---

## Key Features

- **100% Non-Custodial:** Only watch-only Stellar public keys (`G...`) are accepted, verified locally with Base32 + CRC16-XMODEM StrKey checksums. Secret seeds (`S...`) are strictly rejected.
- **Passwordless Sign-In & Onboarding:** Magic Link authentication (`stellaralerts://verify?token=...`), 30-second resend cooldown, cross-device manual token fallback, `expo-secure-store` persistence, and guided 2-step Freelancer onboarding.
- **Searchable Payments & Receipts:** Case-insensitive search across memos/senders/hashes, quick asset filter chips (`ALL`, `XLM`, `USDC`, `OTHER`), Payment Detail screen with Stellar Expert deep link, native Share Receipt, and RFC 4180 CSV export with formula-injection protection.
- **Live Wallet Management:** Add, inline rename, share public key, pull-to-refresh with skeleton loaders, and per-wallet `Synced` / `Syncing` Horizon ingestion status pills.
- **1-Click Telegram Alerts & Currency Preference:** Instant Telegram bot linking via `TelegramSyncCode` plus persisted Display Currency selection (`XLM`, `USD`, `EUR`, `GBP`, `NGN`).
- **Zero-Backend Demo Mode:** Ships with an in-memory `MockStellarAlertsApiClient` (`EXPO_PUBLIC_DEMO_MODE=true` by default) so contributors can preview the full mobile app immediately on Expo Go.

---

## Quick Start

```bash
git clone https://github.com/stellar-alerts-labs/stellar-alerts-mobile.git
cd stellar-alerts-mobile
npm install
cp .env.example .env
```

Run immediately in **Demo Mode** (no backend needed):

```bash
npm start           # Launch Expo dev server (scan QR in Expo Go SDK 58)
npm run typecheck   # Run TypeScript 6 strict check
npm test            # Run 37 offline Vitest unit tests
```

To connect to your live Stellar Alerts Fastify API, set `EXPO_PUBLIC_DEMO_MODE=false` and `EXPO_PUBLIC_API_BASE_URL` in `.env`.

---

## Drips Wave Contributors

This repository is built for the **Stellar Drips Wave** program:
- Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, conventions, PR evidence checklist, and Wave complexity tiers (**Trivial 100 pts**, **Medium 150 pts**, **High 200 pts**).
- Check [ROADMAP.md](ROADMAP.md) and [docs/drips-wave-issues.json](docs/drips-wave-issues.json) for the scoped contributor backlog.
- See [ARCHITECTURE.md](ARCHITECTURE.md) for the app's technical architecture and API contract.
