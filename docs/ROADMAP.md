# Delivery Roadmap

This roadmap favors a stable ERPNext integration before expanding the interface. Phase completion means its acceptance criteria pass, not merely that screens exist.

## Phase 0 — Stabilize the foundation ✅

**Goal:** make the existing application reliable enough to extend.

- [x] Fix page-breaking Analytics errors.
- [x] Resolve ESLint errors and warnings.
- [x] Standardize API base URL and local proxy behavior.
- [x] Choose and document the authentication approach.
- [x] Add missing task assignment fields and basic parsing.
- [x] Add an application error boundary and connection diagnostics.
- [x] Remove unused Vite starter code, dead imports, and placeholder pages.
- [x] Add `.env.example` without secrets.
- [x] Add basic unit-test infrastructure.

**Exit criteria:** dashboard, projects, project board, and analytics render without runtime errors; lint and build pass.

## Phase 1 — Complete core project and task management

**Goal:** support the everyday project-management workflow.

### UI foundation completed

- [x] Establish a reusable visual system for typography, color, spacing, cards, and focus states.
- [x] Redesign the application shell, responsive navigation, and top bar.
- [x] Redesign the dashboard as a project command center.
- [x] Apply shared surface styling to projects, Kanban, analytics, and settings.
- [x] Redesign the Projects portfolio with metrics, filtering, and grid/table views.
- [x] Establish the project workspace header and tab navigation framework.
- [x] Redesign Analytics with shared project, status, and time-range filters.
- [x] Complete page-specific polish for core workflows, responsive data views, empty/error states, and filter controls.

- [x] Add project detail/overview workspace.
- [x] Add task create and edit drawer/modal.
- [x] Add task delete with confirmation.
- [x] Add assignee, priority, progress, dates, description, and parent task fields.
- [x] Add project-board URL-synced search and priority filters plus saved My Tasks views.
- [x] Add “My Tasks” page.
- [x] Add table/list view alongside Kanban.
- [x] Handle Cancelled and discover custom Task statuses and priorities from ERPNext metadata.
- [x] Add mutation success/error notifications.
- [x] Respect permissions in available actions.

**Exit criteria:** a team can create a project, create and assign tasks, update them from multiple views, and see all changes in ERPNext.

## Phase 2 — Planning and collaboration

**Goal:** add context needed to plan and coordinate delivery.

- [x] Project members, attachment access, and metadata-driven custom roles when the ERPNext Project User schema provides a role/designation field.
- [x] Milestones.
- [x] Calendar view.
- [x] Timeline/Gantt view.
- [x] Task dependencies and blocker indicators.
- [x] ERPNext comments and activity feed.
- [x] File attachment upload and download.
- [x] Time-entry/timesheet integration.
- [x] Notification center.

**Exit criteria:** users can plan dates and dependencies, collaborate on tasks, and record delivery activity without leaving the dashboard for normal workflows.

## Phase 3 — Analytics and management reporting

**Goal:** provide dependable portfolio and team insights.

- [x] Shared analytics filter bar.
- [x] Workload distribution reporting. Capacity planning remains dependent on ERPNext employee availability data.
- [x] Overdue and completion due-date cohort trends.
- [x] Planned versus actual task time.
- [x] Project health scoring with transparent rules.
- [x] Cost and budget reporting where permitted.
- [x] Saved report views.
- [x] CSV export; PDF export remains optional.

**Exit criteria:** managers can answer portfolio status, deadline risk, workload, and progress questions from verified ERPNext data.

## Phase 4 — Production hardening

**Goal:** deploy securely and operate confidently.

- [ ] Secure production authentication and deployment configuration. Session-expiry recovery and a hardened same-origin proxy example are complete; the target environment still needs configuration.
- [x] Route-level code splitting and automated performance budgets.
- [ ] Accessibility audit and fixes. Focus management, keyboard navigation, reduced motion, contrast preferences, and a production test checklist are complete; assistive-technology verification remains.
- [x] Responsive/mobile workflow audit for navigation and task list workflows.
- [x] End-to-end browser tests for routing, mobile navigation, URL-persisted project filters, accessibility preferences, and session recovery.
- [x] Client API diagnostics, structured errors, retry policy, and production monitoring guidance.
- [x] Backup/recovery and deployment documentation.
- [x] User guide and production deployment checklist.

**Exit criteria:** application is secure, observable, tested, documented, and ready for real users.
