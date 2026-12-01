# Technical Architecture

## Current stack

- React 19 and Vite
- React Router
- TanStack Query for server state
- Axios for HTTP requests
- Tailwind CSS and Framer Motion
- Recharts for charts
- dnd-kit for Kanban interactions
- ERPNext REST resources as the backend

## Current application flow

```text
React page
  -> feature hook
    -> TanStack Query cache
      -> API endpoint function
        -> Axios client
          -> ERPNext REST API
```

ERPNext is the authoritative data store. UI changes should update ERPNext first or use a reversible optimistic update, then reconcile the query cache with the server response.

## Target frontend organization

```text
src/
  api/             HTTP client, resource endpoints, response adapters
  components/      shared UI and layout components
  features/        business modules grouped by feature
  hooks/           reusable server-state hooks
  lib/             query client, formatting, validation, utilities
  router/          routes and route-level lazy loading
  types/           shared data contracts or JSDoc typedefs
```

Feature-specific components should remain inside their feature. Only genuinely reusable components should move into `src/components`.

## ERPNext integration strategy

### Development

- Use Vite’s `/api` proxy to ERPNext.
- Keep the browser API base URL relative where possible.
- Use an ERPNext login session or development-only credentials.

### Production

- Do not expose API keys through `VITE_*` variables.
- Use same-origin ERPNext session authentication when the dashboard is hosted with ERPNext.
- If same-origin hosting is not available, use a small server-side gateway that stores credentials securely and forwards authorized requests.
- Enforce ERPNext permissions; the UI must not be treated as an authorization boundary.

### API adapters

- Keep raw ERPNext field names in the API layer.
- Centralize parsing of `_assign`, dates, error messages, and pagination metadata.
- Request only fields used by each screen.
- Discover Task status and priority select options from ERPNext metadata, with safe defaults when metadata access is unavailable.
- Use dedicated server methods when a workflow cannot be represented safely by generic resource CRUD.

## Query and mutation rules

- Query keys must be centralized by resource.
- Filters used by the request must appear in the query key.
- Mutations must invalidate or update all affected list and detail queries.
- Optimistic updates must preserve a snapshot and roll back on failure.
- Background polling should be limited to pages that need it; prefer event-driven refresh later.
- Read queries retry only transient failures; mutations never retry automatically to avoid duplicate ERPNext writes.
- Browser diagnostics retain request metadata only, never payloads, cookies, or authorization headers.

## Routing plan

```text
/                       Portfolio dashboard
/projects               Project list
/projects/:projectId    Project workspace
/my-tasks               Current user’s tasks
/calendar               Task and milestone calendar
/analytics              Portfolio analytics
/settings               User and connection settings
```

The project workspace can use nested tabs such as overview, board, tasks, timeline, team, files, and activity.

## Quality standards

- ESLint must pass without errors.
- Production build must succeed.
- Critical data transformations and API adapters should have unit tests.
- Core user journeys should have integration/end-to-end coverage.
- Components must support keyboard navigation and visible focus.
- Pages must include loading, empty, error, and success feedback.
- Routes should be lazy-loaded to control bundle size.
- `npm run verify` enforces lint, tests, production build, and bundle-size budgets in CI.

## Immediate technical debt

1. Add richer current-user/session handling and an expired-session recovery path.
2. Add assignment update support through ERPNext assignment methods.
3. Add code formatting and integration/end-to-end testing.
4. Implement reliable server-side pagination totals.

## Decisions still required

- Where the production frontend will be hosted.
- Which ERPNext version and custom fields must be supported.
- Whether Kanban ordering needs to persist in an ERPNext custom field.
- Which roles may create, delete, assign, and report on work.
