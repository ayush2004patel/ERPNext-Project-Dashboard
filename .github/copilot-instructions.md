# Repository guidance

## Source of truth

- The product and delivery workflow are documented in `docs/`:
  - `docs/TECHNICAL_ARCHITECTURE.md` for stack, integration, and engineering decisions
  - `docs/ROADMAP.md` for implementation phases and completion status
  - `docs/FEATURE_BACKLOG.md` for feature scope and acceptance criteria
  - `docs/PRODUCT_VISION.md` for users and product boundaries
- Before expanding or changing a feature, check the backlog and roadmap. The working agreement is to refine acceptance criteria, implement in the planned phase, update docs for architecture or scope changes, and verify lint/build/tests.

## Commands

Use npm from the repository root.

```bash
npm install
cp .env.example .env
npm run dev
npm run lint
npm test
npm run test:watch
npm run build
npm run preview
```

- Development server: port `3000` and proxies `/api`, `/files`, and `/private/files` to `ERPNext_PROXY_TARGET` (default `http://localhost:8000`).
- Run one Vitest file:
  ```bash
  npm test -- src/lib/assignments.test.js
  ```
- For UI work against ERPNext, copy `.env.example` and set `ERPNext_PROXY_TARGET`; open `/settings` to verify connection and the logged-in ERPNext user.

## Architecture

This is a React 19 single-page application built with Vite. ERPNext REST resources are the authoritative backend.

```text
page or feature component
  -> feature hook
    -> TanStack Query cache
      -> function in src/api/endpoints/
        -> shared Axios client
          -> ERPNext REST API
```

- `src/router/index.jsx` owns the route table and lazy-loads feature pages.
- `src/features/` contains feature-specific pages and components. Keep feature logic in its feature directory; put only genuinely shared layout or UI in `src/components/`.
- `src/hooks/` contains TanStack Query hooks. Resource keys and cache invalidation logic live here.
- `src/api/` contains the Axios client and ERPNext endpoint adapters. `src/api/index.js` and `src/hooks/index.js` are central export modules.
- `src/lib/` contains shared utilities, the TanStack Query client, toast context, and data transformations.
- The application shell is `src/components/layout/AppShell.jsx`; routed pages render through its `<Outlet />`.

## ERPNext and API conventions

- Keep raw ERPNext field names in the API layer and transform ERPNext-specific values in a shared adapter where practical.
- `src/api/client.js` owns Axios configuration and normalizes ERPNext/network errors. Let endpoint functions return UI-friendly data but preserve raw ERPNext names in API payloads.
- Development browser requests should remain same-origin (`VITE_API_BASE_URL` empty) so Vite can proxy them. `ERPNext_PROXY_TARGET` is server-side Vite configuration and must not be exposed as `VITE_*`.
- Permanent API credentials do not belong in frontend environment variables. `VITE_API_KEY` and `VITE_API_SECRET` are development-only and are injected only in development builds.
- Production authentication should use an ERPNext same-origin session or a trusted server-side gateway.
- Encode ERPNext document IDs with `encodeURIComponent` in resource URLs.
- ERPNext `_assign` values may be JSON arrays or plain identifiers. Use `src/lib/assignments.js` helpers instead of parsing assignments in components.
- Generic resource CRUD belongs in `src/api/endpoints/`; use ERPNext `/api/method/...` endpoints for workflows that require dedicated server methods, such as assignment changes, comments, uploads, and activity.
- Request only fields used by the screen and keep filter construction, pagination parameters, and field lists explicit in endpoint functions.
- Preserve ERPNext permissions: client behavior must not be treated as an authorization boundary.

## React Query conventions

- Centralize resource query keys in the feature hooks. Filters that affect a request must be represented in the query key.
- Invalidate all affected list queries after project/task mutations. Remove deleted detail entries and update or seed detail cache entries when appropriate.
- Task status changes use an optimistic list/detail cache update with rollback on error.
- Use mutation success/error notifications through `useToast()` rather than adding a separate notification mechanism.
- `src/lib/queryClient.js` defines global retry, stale, and garbage collection defaults. Override query options only when a screen requires different behavior, such as polling or a task detail.
- Keep loading, empty, error, and success states in pages that consume server data.

## Routing and UI conventions

- The `@` alias resolves to `src/` (`@/features/...`, `@/api`, and similar imports).
- Feature routes are lazy-loaded in `src/router/index.jsx`; the route table uses `createBrowserRouter`.
- Project routes use ERPNext project `name` values as IDs, including `/projects/:id`.
- The project workspace has Overview, Board, Tasks, Calendar, Timeline, and Team views.
- Kanban status IDs are fixed in `src/features/tasks/taskColumns.js`: `Open`, `Working`, `Pending Review`, `Completed`, and `Cancelled`.
- Use `src/lib/utils.js` `cn()` to combine and merge Tailwind classes.
- Shared visual primitives live in `src/index.css` (`surface-card`, `surface-card-hover`, `eyebrow`, `page-title`, and `focus-ring`) and Tailwind’s configured Manrope/Plus Jakarta Sans/JetBrains Mono font families.
- Use Radix UI primitives, Framer Motion, Recharts, dnd-kit, and Lucide where the existing feature patterns already use them.

## Testing and validation

- Vitest is configured through Vite and tests use the `*.test.js` naming convention.
- Critical data transformations and API adapters are the primary unit-test targets.
- Run the smallest relevant test first, then:
  ```bash
  npm run lint
  npm run build
  npm test
  ```
- The repository's roadmap requires lint, build, and relevant tests before work is marked complete.
