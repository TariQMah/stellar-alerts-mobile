# Roadmap — Stellar Alerts Mobile (Personal & Freelancer)

## Milestone 1 — Foundation & Core Personal Flow (Completed)
- [x] Expo Router + TypeScript strict scaffold with CI (`typecheck` + `vitest`)
- [x] Passwordless Magic Link sign-in & deep-link verify (`stellaralerts://verify`)
- [x] `expo-secure-store` session persistence & Personal workspace hydration
- [x] Pure TypeScript StrKey CRC16-XMODEM `G...` public key validator
- [x] 3-tab Personal UX (`Payments`, `Wallets`, `Settings`) + 1-click Telegram connect

## Milestone 2 — Native Alerts & Real-Time Polish (Drips Wave)
- [ ] Expo Push Notifications registration & foreground/background notification handling
- [ ] Real-time WebSocket (`/ws`) live payment banner & haptic feedback
- [ ] QR code scanner for adding watch-only `G...` wallets
- [ ] Payment detail modal with Stellar Expert link, copy tx hash & memo details

## Milestone 3 — Freelancer Receipts, Exports & Security (Drips Wave)
- [ ] Shareable client payment receipt card (image / PDF share sheet)
- [ ] Fiat currency display selector (USD, EUR, GBP, NGN, XLM)
- [ ] CSV payment history export via native share sheet
- [ ] Biometric app lock (FaceID / TouchID via `expo-local-authentication`)
- [ ] Offline read cache for recent payments & wallets
