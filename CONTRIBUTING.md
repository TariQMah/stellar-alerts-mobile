# Contributing to Stellar Alerts Mobile

Welcome! We love contributions from the Stellar and **Drips Wave** community.

## Drips Wave Issue Complexity Tiers

Issues included in a Stellar Drips Wave cycle are scored by complexity:
- **Trivial (`100 pts`):** Small UI refinements, copy/accessibility fixes, minor helpers, or targeted bug fixes.
- **Medium (`150 pts`):** Standard feature screens, modals, hooks, or integration work with unit tests.
- **High (`200 pts`):** Complex native integrations (Expo Push Notifications, Biometric Lock, QR Scanner, WebSocket realtime sync, Offline Cache).

## Workflow

1. Pick an open issue (or claim one through the Drips Wave dashboard).
2. Fork the repo and create a feature branch: `git checkout -b feat/short-description`.
3. Keep PRs atomic — **one issue per PR** with `Closes #<issue-number>` in the PR description.
4. Ensure all checks pass before opening your PR:
   ```bash
   npm run typecheck
   npm test
   ```
5. Never accept or store Stellar secret keys (`S...`). All wallet features must remain 100% watch-only.
