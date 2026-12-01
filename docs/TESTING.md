# Testing guide

The project uses Vitest for logic tests and Playwright for browser-level workflow tests. Browser tests mock ERPNext at the HTTP boundary, keeping local and CI runs deterministic while still exercising the real React query, routing, preference, and error-handling code.

## Commands

```bash
npm test               # unit tests
npm run test:e2e       # headless Chromium journeys
npm run test:e2e:ui    # interactive Playwright runner
npm run verify         # lint, unit tests, production build, bundle budget
npm run verify:full    # all checks including browser tests
npm run verify:staging # read-only checks against a real ERPNext staging site
```

Install the browser once after installing packages:

```bash
npx playwright install chromium
```

## Covered journeys

- Dashboard rendering and primary route navigation
- Mobile drawer navigation
- Project search and table-view URL persistence
- Accessibility preference persistence
- Expired ERPNext session recovery

The fixtures in `e2e/fixtures/erpnext.js` represent ERPNext responses and should be extended when a new critical workflow needs additional server data. Keep live-site integration checks separate because permissions and site configuration vary by environment.

## ERPNext staging check

Provide `ERPNEXT_STAGING_URL` plus either an authenticated `ERPNEXT_STAGING_COOKIE` or an `ERPNEXT_STAGING_TOKEN` through your shell or CI secret store. The verifier checks the current user, Project read access, Task read access, and Task metadata. It performs GET requests only and never prints credentials or business records.

After the automated check passes, manually verify create/edit/delete, assignment, comments, private attachments, and timesheets using a dedicated staging project because those workflows intentionally mutate ERPNext data.
