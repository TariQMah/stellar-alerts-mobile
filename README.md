# Stellar Alerts Mobile ⚡📱

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Expo](https://img.shields.io/badge/Expo-53-black.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.79-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)

**Non-Custodial Mobile Payment Tracker & Instant Alert App for Stellar Personal & Freelancer Accounts**

`stellar-alerts-mobile` is the official React Native + Expo companion app for [Stellar Alerts](https://github.com/stellar-alerts-labs/stellar-alerts), purpose-built for **Personal & Freelancer** users who want instant incoming payment notifications, clean payment history, and effortless receipts on iOS and Android — without any enterprise, developer, or security-ops clutter.

---

## Key Features

- **100% Non-Custodial:** Only watch-only Stellar public keys (`G...`) are accepted, verified locally with Base32 + CRC16-XMODEM StrKey checksums. Secret seeds (`S...`) are strictly rejected.
- **Passwordless Sign-In:** Magic Link authentication with deep-link support (`stellaralerts://verify?token=...`) and `expo-secure-store` token persistence.
- **Clean Personal Workspace:** Focused 3-tab mobile UX (`Payments`, `Wallets`, `Settings`) automatically scoped to the user's Personal workspace via `X-Workspace-Id`.
- **1-Click Telegram Alerts:** Uses the backend `TelegramSyncCode` flow to open Telegram directly — no raw numeric Chat ID hunting.
- **Typed API Client & Tests:** Strict TypeScript + Vitest unit tests + GitHub Actions CI.

---

## Quick Start

```bash
git clone https://github.com/stellar-alerts-labs/stellar-alerts-mobile.git
cd stellar-alerts-mobile
npm install
cp .env.example .env
```

Start the local Stellar Alerts API (`stellar-alerts` repo on `http://localhost:3001`), then run:

```bash
npm run start       # Launch Expo dev server
npm run typecheck   # Run TypeScript strict check
npm test            # Run Vitest unit tests
```

---

## Drips Wave Contributors

This repository participates in the **Stellar Drips Wave** program.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, PR guidelines, and Wave complexity tiers (**Trivial 100 pts**, **Medium 150 pts**, **High 200 pts**).
- See [ROADMAP.md](ROADMAP.md) and [docs/drips-wave-issues.json](docs/drips-wave-issues.json) for the scoped feature backlog.
- See [ARCHITECTURE.md](ARCHITECTURE.md) for the app's technical architecture and API contract.
