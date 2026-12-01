# ERPNext Project Dashboard — Planning Documents

This directory is the shared source of truth for planning and developing the ERPNext Project Dashboard.

## Documents

- [Product vision and scope](./PRODUCT_VISION.md) — users, goals, modules, and boundaries.
- [User guide](./USER_GUIDE.md) — navigation, workflows, analytics, and preferences.
- [Deployment checklist](./DEPLOYMENT.md) — secure production setup and verification.
- [Operations and diagnostics](./OPERATIONS.md) — request troubleshooting, retry rules, and monitoring guidance.
- [Backup and recovery](./BACKUP_RECOVERY.md) — ERPNext backup scope, restore order, and verification.
- [Accessibility audit](./ACCESSIBILITY.md) — implemented support and production verification checklist.
- [Testing guide](./TESTING.md) — unit and browser testing commands, fixtures, and covered journeys.
- [Technical architecture](./TECHNICAL_ARCHITECTURE.md) — frontend structure, ERPNext integration, security, and engineering standards.
- [Delivery roadmap](./ROADMAP.md) — phased implementation plan and priorities.
- [Feature backlog](./FEATURE_BACKLOG.md) — detailed features with acceptance criteria and status.

## Working agreement

1. Discuss a feature before implementation.
2. Add or refine its acceptance criteria in `FEATURE_BACKLOG.md`.
3. Implement it in the phase defined by `ROADMAP.md`.
4. Run lint, build, and relevant tests before marking it complete.
5. Update these documents whenever scope or architecture changes.

## Status labels

- `Planned` — agreed but not started.
- `In progress` — actively being implemented.
- `Blocked` — waiting on a decision or dependency.
- `Done` — implemented and verified.
