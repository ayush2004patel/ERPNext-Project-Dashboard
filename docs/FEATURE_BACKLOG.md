# Feature Backlog

This backlog is intentionally more detailed than the roadmap. Update status and acceptance criteria before implementing each feature.

## Foundation

| ID | Feature | Priority | Status |
| --- | --- | --- | --- |
| FND-01 | Reliable ERPNext connection configuration | Critical | In progress |
| FND-02 | Secure authentication model | Critical | In progress |
| FND-03 | Global error boundary and diagnostics | High | Done |
| FND-04 | Lint, build, and automated test baseline | High | Done |
| FND-05 | Toast/notification feedback system | High | Done |

### FND-01 — Reliable ERPNext connection configuration

Acceptance criteria:

- Development API requests use a documented local configuration.
- The UI distinguishes authentication, permission, validation, network, and server failures.
- A sample environment file contains no real credentials.
- Connection instructions work from a clean checkout.

### FND-02 — Secure authentication model

Acceptance criteria:

- Production credentials are never included in browser JavaScript.
- Current user and permitted actions come from ERPNext or the authorized gateway.
- Expired sessions produce a clear login/recovery path.

## Projects

| ID | Feature | Priority | Status |
| --- | --- | --- | --- |
| PRJ-01 | Project list filters and pagination | High | Partially complete |
| PRJ-02 | Project create/edit validation | High | Partially complete |
| PRJ-03 | Project overview workspace | High | Partially complete |
| PRJ-04 | Project members and milestones | Medium | Done |
| PRJ-05 | Project files and activity | Medium | Planned |

### PRJ-03 — Project overview workspace

Acceptance criteria:

- Shows identity, status, dates, progress, customer, department, company, and owner.
- Shows task summary, overdue items, members, and recent activity.
- Provides permission-aware edit actions.
- Refreshing or directly opening the URL works.

## Tasks

| ID | Feature | Priority | Status |
| --- | --- | --- | --- |
| TSK-01 | Kanban status updates | High | Partially complete |
| TSK-02 | Task create/edit/delete UI | Critical | In progress |
| TSK-03 | Assignment and “My Tasks” | Critical | Done |
| TSK-04 | Search, filters, and saved views | High | In progress |
| TSK-05 | Table/list view | High | Done |
| TSK-06 | Calendar and Gantt views | Medium | Done |
| TSK-07 | Dependencies and subtasks | Medium | Done |
| TSK-08 | Comments, attachments, and time entries | Medium | Done |

### TSK-02 — Task create/edit/delete UI

Acceptance criteria:

- User can create a task within the selected project.
- User can edit subject, description, status, priority, progress, dates, and assignees.
- Validation messages are shown next to invalid fields.
- Successful changes update all relevant views without a full reload.
- Delete requires confirmation and handles ERPNext dependency errors.

### TSK-03 — Assignment and “My Tasks”

Acceptance criteria:

- Assignees are read from the correct ERPNext assignment source.
- Users can assign/unassign people when permitted.
- “My Tasks” shows work assigned to the signed-in user.
- Assignment changes appear consistently on cards, forms, and analytics.

## Analytics

| ID | Feature | Priority | Status |
| --- | --- | --- | --- |
| ANL-01 | Repair current analytics page | Critical | Done |
| ANL-02 | Shared date/project/status/priority filters | High | Done |
| ANL-03 | Workload distribution and capacity | Medium | Partially complete |
| ANL-04 | Progress and overdue trends | Medium | Planned |
| ANL-05 | Cost, budget, and time reports | Medium | Partially complete |
| ANL-06 | Data export | Low | Done |
| ANL-07 | Saved report views | Medium | Done |

### ANL-01 — Repair current analytics page

Acceptance criteria:

- Page renders without undefined variables or runtime errors.
- Assignment chart uses fields actually returned by ERPNext.
- Empty and error states are accurate.
- Calculations are tested against representative task/project fixtures.

## User experience

| ID | Feature | Priority | Status |
| --- | --- | --- | --- |
| UX-01 | Functional global search | Medium | Done |
| UX-02 | Notification center | Medium | Done |
| UX-03 | User menu and preferences | Medium | Done |
| UX-04 | Mobile workflow improvements | High | Planned |
| UX-05 | Accessibility and keyboard support | High | In progress |
| UX-06 | Dark mode | Low | Planned |
| UX-07 | Product-wide design system and visual refresh | High | In progress |

## Recommended first development slice

1. Complete Phase 0 stabilization.
2. Implement task create/edit/delete.
3. Implement correct assignment support and “My Tasks”.
4. Add project overview.
5. Add task filters and table view.

This order produces a reliable, usable core before calendar, Gantt, collaboration, and advanced reporting increase complexity.
