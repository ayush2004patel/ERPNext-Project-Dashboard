# ERPNext Project Dashboard

A React-based project management workspace backed by ERPNext projects and tasks.

## Current features

- Portfolio dashboard and charts
- Project creation, editing, filtering, and deletion
- Project task Kanban board with drag-and-drop status updates
- Task creation, editing, validation, and deletion
- Portfolio analytics and overdue-task reporting
- ERPNext connection diagnostics

See [the planning documents](./docs/README.md) for the roadmap and feature backlog.

## Requirements

- Node.js supported by Vite 8
- A running ERPNext site
- An ERPNext account with permission to read and update Project and Task records

## Development setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment example:

   ```bash
   cp .env.example .env
   ```

3. Set `ERPNext_PROXY_TARGET` in `.env` to your ERPNext origin. The default is `http://localhost:8000`.

4. Start the frontend:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The browser sends `/api` requests to Vite, which proxies them to ERPNext. Open `/settings` in the application to test connectivity and see the current ERPNext user.

## Authentication

Production uses a same-origin ERPNext login session or a trusted server-side gateway. Permanent API secrets must never be placed in frontend environment variables because `VITE_*` values are included in browser JavaScript.

For local development only, `VITE_API_KEY` and `VITE_API_SECRET` can be set in `.env`. The application intentionally ignores these variables in production builds.

## Validation

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

Run `npx playwright install chromium` once before the browser tests. Use `npm run verify:full` to run the complete local quality gate. See [the testing guide](./docs/TESTING.md) for details.
