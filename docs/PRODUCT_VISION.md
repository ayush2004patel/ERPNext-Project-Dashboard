# Product Vision

## Product statement

ERPNext Project Dashboard will be a modern project-workspace interface on top of ERPNext. It should help managers and team members plan projects, manage tasks, monitor deadlines, collaborate, and understand delivery health without replacing ERPNext as the system of record.

## Target users

### Project manager

- Creates and plans projects.
- Assigns work and monitors deadlines.
- Reviews workload, risks, costs, and progress.
- Produces status reports for stakeholders.

### Team member

- Sees assigned work and priorities.
- Updates task status and progress.
- Adds comments, files, and time entries.
- Identifies blockers and overdue work.

### Administrator

- Configures ERPNext connectivity and permissions.
- Controls users, roles, defaults, and dashboard settings.
- Reviews integration and synchronization problems.

## Product goals

1. Provide a fast overview of project health.
2. Make task planning and daily updates simpler than standard ERPNext forms.
3. Keep all persisted business data in ERPNext.
4. Respect ERPNext permissions and workflows.
5. Support desktop and mobile layouts.
6. Provide clear loading, empty, error, and offline states.

## Proposed modules

### 1. Dashboard

- Portfolio KPIs: active projects, completion, overdue tasks, milestones, and budget health.
- Recent activity and items needing attention.
- Personal work summary and upcoming deadlines.
- Filter by company, department, project manager, customer, and date.

### 2. Projects

- Searchable, filterable list and card views.
- Project create, view, edit, archive/cancel, and permission-aware delete.
- Project overview with dates, customer, department, budget, progress, and health.
- Members, milestones, files, activity, and related ERPNext records.

### 3. Task workspace

- Kanban, table, list, and calendar views.
- Task create, edit, delete, duplicate, assign, and bulk update.
- Drag-and-drop status and optional persisted ordering.
- Priority, dates, progress, dependencies, labels, subtasks, comments, and attachments.
- Saved filters and “My Tasks”.

### 4. Planning

- Milestones and project timeline/Gantt view.
- Task dependencies and blocked-state visibility.
- Workload and capacity by team member.
- Planned versus actual time.

### 5. Analytics and reporting

- Completion trends, overdue trends, cycle time, workload, and project health.
- Cost and billing summaries where ERPNext data is available.
- Date and dimension filters.
- CSV/PDF export in a later phase.

### 6. Collaboration

- ERPNext comments and activity timeline.
- File attachments.
- Mentions and assignment notifications.
- In-app notification center.

### 7. Administration

- User/session information.
- Connection status and diagnostics.
- Configurable statuses, defaults, and refresh behavior.
- Theme and personal preferences.

## Initial boundaries

- ERPNext remains the source of truth; the React application does not create a separate business database initially.
- The first release targets ERPNext `Project`, `Task`, `User`, `ToDo`, `Comment`, `File`, and `Timesheet` data as required.
- Advanced resource scheduling, chat, and custom workflow designers are later-phase features.
- API secrets must not be embedded in a production browser bundle.

## Success measures

- A user can find and update assigned work in fewer interactions than in standard ERPNext forms.
- Project and task changes reliably appear in ERPNext.
- Common pages load quickly and remain usable on mobile.
- Errors explain what failed and provide a recovery action.
- The production build has no lint errors or known page-breaking runtime errors.

