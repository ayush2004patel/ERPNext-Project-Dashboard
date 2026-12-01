import { useMemo, useState } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  FolderKanban,
  AlertTriangle,
  RefreshCw,
  Plus,
  Loader2,
  Trash2,
  KanbanSquare,
  LayoutDashboard,
  ListTodo,
  CalendarRange,
  ChartNoAxesGantt,
  Users,
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  MessagesSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProject }  from "@/hooks/useProjects";
import { useDeleteTask, useTaskMetadata, useTasks } from "@/hooks/useTasks";
import { useToast } from "@/hooks/useToast";
import KanbanBoard from "./KanbanBoard";
import { TASK_COLUMNS, buildTaskColumns } from "./taskColumns";
import TaskFormModal from "./components/TaskFormModal";
import TaskTable from "./components/TaskTable";
import ProjectOverview from "./components/ProjectOverview";
import TaskCalendar from "./components/TaskCalendar";
import TaskTimeline from "./components/TaskTimeline";
import ProjectTeam from "./components/ProjectTeam";
import ProjectActivity from "./components/ProjectActivity";
import { useDialogFocus } from "@/hooks/useDialogFocus";

function DeleteTaskModal({ task, isPending, error, onCancel, onConfirm }) {
  const dialogRef = useDialogFocus(Boolean(task), onCancel);
  if (!task) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Close delete confirmation"
        onClick={onCancel}
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <section ref={dialogRef} tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="delete-task-title" className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50">
            <Trash2 size={19} className="text-rose-500" />
          </div>
          <h2 id="delete-task-title" className="mt-4 font-display text-lg font-semibold text-slate-800">Delete task?</h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-500">
            <strong className="text-slate-700">{task.subject}</strong> will be permanently deleted from ERPNext.
          </p>
          {error && (
            <p className="mt-3 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-xs text-rose-600">
              {error.message ?? "Task could not be deleted."}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onCancel} disabled={isPending} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
            <button type="button" onClick={onConfirm} disabled={isPending} className="inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600 disabled:opacity-60">
              {isPending && <Loader2 size={13} className="animate-spin" />}
              {isPending ? "Deleting…" : "Delete task"}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

// ─── Stat pill ────────────────────────────────────────────────────────────────
function StatPill({ label, value, color }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200/80">
      <span className={cn("h-1.5 w-1.5 rounded-full", color)} />
      <span className="text-xs text-slate-400">{label}</span>
      <span className="text-xs font-semibold text-slate-700">{value}</span>
    </div>
  );
}

const WORKSPACE_TABS = [
  { label: "Overview", icon: LayoutDashboard, view: "overview" },
  { label: "Board", icon: KanbanSquare, view: "board" },
  { label: "Tasks", icon: ListTodo, view: "table" },
  { label: "Calendar", icon: CalendarRange, view: "calendar" },
  { label: "Timeline", icon: ChartNoAxesGantt, view: "timeline" },
  { label: "Team", icon: Users, view: "team" },
  { label: "Activity", icon: MessagesSquare, view: "activity" },
];

// ─── Board skeleton ───────────────────────────────────────────────────────────
function BoardSkeleton({ columns = TASK_COLUMNS }) {
  return (
    <div className="flex gap-4 overflow-x-hidden pb-4 pt-1">
      {columns.map((col) => (
        <div
          key={col.id}
          className="flex w-72 shrink-0 flex-col gap-2.5 rounded-xl bg-slate-50 p-2.5 ring-1 ring-slate-200/60 xl:w-80"
        >
          <div className="mb-1 flex items-center justify-between px-1">
            <div className="h-4 w-24 animate-pulse rounded-full bg-slate-200" />
            <div className="h-4 w-6 animate-pulse rounded-full bg-slate-100" />
          </div>
          {Array.from({ length: col.id === "Open" ? 3 : col.id === "Working" ? 2 : 1 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-full animate-pulse rounded-full bg-slate-100" />
                  <div className="h-3 w-3/4 animate-pulse rounded-full bg-slate-100" />
                </div>
                <div className="h-5 w-14 shrink-0 animate-pulse rounded-full bg-slate-100" />
              </div>
              <div className="flex items-center justify-between">
                <div className="h-3 w-16 animate-pulse rounded-full bg-slate-100" />
                <div className="h-5 w-5 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── ProjectBoardPage ─────────────────────────────────────────────────────────
export default function ProjectBoardPage() {
  const { id: projectId } = useParams();
  const [workspaceParams, setWorkspaceParams] = useSearchParams();
  const [formTask, setFormTask] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const requestedView = workspaceParams.get("view");
  const viewMode = WORKSPACE_TABS.some((tab) => tab.view === requestedView) ? requestedView : "board";
  const search = workspaceParams.get("search") || "";
  const priority = workspaceParams.get("priority") || "";

  function setWorkspaceValue(key, value) {
    setWorkspaceParams((current) => {
      const next = new URLSearchParams(current);
      if (value && !(key === "view" && value === "board")) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  }
  const setSearch = (value) => setWorkspaceValue("search", value);
  const setPriority = (value) => setWorkspaceValue("priority", value);
  const setViewMode = (value) => setWorkspaceValue("view", value);
  const clearWorkspaceFilters = () => setWorkspaceParams((current) => {
    const next = new URLSearchParams(current);
    next.delete("search"); next.delete("priority");
    return next;
  }, { replace: true });

  const {
    data:      project,
    isPending: projectLoading,
  } = useProject(projectId);

  const {
    data:      tasksData,
    isPending: tasksLoading,
    isError:   tasksError,
    error:     tasksErrorObj,
    refetch,
  } = useTasks(
    { projectId, limit: 500 },
    { enabled: Boolean(projectId) }
  );

  const tasks = useMemo(() => tasksData?.data ?? [], [tasksData]);
  const metadataQuery = useTaskMetadata();
  const taskColumns = useMemo(() => buildTaskColumns(metadataQuery.data?.statuses, tasks), [metadataQuery.data?.statuses, tasks]);
  const priorities = metadataQuery.data?.priorities ?? ["Low", "Medium", "High", "Urgent"];
  const deleteTask = useDeleteTask();
  const toast = useToast();
  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !normalizedSearch ||
        task.subject?.toLowerCase().includes(normalizedSearch) ||
        task.name?.toLowerCase().includes(normalizedSearch);
      const matchesPriority = !priority || task.priority === priority;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priority]);
  const hasFilters = Boolean(search || priority);

  function openCreateTask() {
    setFormTask(null);
    setFormOpen(true);
  }

  function openEditTask(task) {
    setFormTask(task);
    setFormOpen(true);
  }

  function closeTaskForm() {
    setFormOpen(false);
    setFormTask(null);
  }

  function openDeleteTask(task) {
    deleteTask.reset();
    setDeleteTaskTarget(task);
  }

  function confirmDeleteTask() {
    if (!deleteTaskTarget) return;
    const label = deleteTaskTarget.subject;
    deleteTask.mutate(deleteTaskTarget.name, {
      onSuccess: () => {
        toast.success("Task deleted", `${label} was removed from ERPNext.`);
        setDeleteTaskTarget(null);
      },
      onError: (error) => toast.error("Task could not be deleted", error?.message ?? "Please try again."),
    });
  }

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = taskColumns.map((col) => ({
    ...col,
    count: tasks.filter((t) => t.status === col.id).length,
  }));

  const dotColors = {
    "Open":           "bg-indigo-500",
    "Working":        "bg-amber-400",
    "Pending Review": "bg-violet-500",
    "Completed":      "bg-emerald-500",
    "Cancelled":      "bg-slate-400",
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 pb-6">

      {/* ── Breadcrumb back ── */}
      <div className="flex items-center gap-2">
        <Link
          to="/projects"
          className={cn(
            "flex items-center gap-1.5 text-sm font-medium text-slate-400",
            "transition-colors hover:text-indigo-600"
          )}
        >
          <ArrowLeft size={15} />
          Projects
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-sm font-medium text-slate-600">
          {projectLoading ? (
            <span className="inline-block h-4 w-32 animate-pulse rounded-full bg-slate-200" />
          ) : (
            project?.project_name ?? projectId
          )}
        </span>
      </div>

      {/* ── Page header ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative overflow-hidden rounded-3xl bg-[#111827] p-6 text-white shadow-[0_20px_50px_rgba(15,23,42,0.13)] sm:p-7"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(99,102,241,0.42),transparent_24rem)]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
              <FolderKanban size={20} className="text-indigo-200" />
            </div>
            <div>
            <div className="mb-2 flex flex-wrap gap-2"><span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-300/20">{project?.status || "Project"}</span>{project?.company && <span className="rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] font-semibold text-slate-300 ring-1 ring-white/10">{project.company}</span>}</div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.04em] text-white">
              {projectLoading
                ? <span className="inline-block h-7 w-48 animate-pulse rounded-full bg-white/10" />
                : project?.project_name ?? projectId
              }
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {tasksLoading
                ? "Loading tasks…"
                : `${tasks.length} task${tasks.length !== 1 ? "s" : ""} · ${{ board: "Kanban board", table: "Table view", overview: "Project overview", calendar: "Calendar view", timeline: "Timeline view", team: "Team workload", activity: "Project activity" }[viewMode]}`
              }
            </p>
            </div>
          </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={tasksLoading}
            className={cn(
              "flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/10 px-3 py-2.5",
              "text-xs font-semibold text-slate-200 backdrop-blur",
              "transition-colors hover:bg-white/15 hover:text-white",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            <RefreshCw size={13} className={tasksLoading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreateTask}
            className="flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 shadow-lg hover:bg-indigo-50"
          >
            <Plus size={13} />
            New task
          </button>
        </div>
        </div>
      </motion.div>

      <nav aria-label="Project workspace views" className="surface-card flex items-center gap-1 overflow-x-auto p-1.5">
        {WORKSPACE_TABS.map((tab) => {
          const TabIcon = tab.icon;
          const active = tab.view === viewMode;
          return <button key={tab.label} type="button" aria-current={active ? "page" : undefined} disabled={tab.disabled} onClick={() => tab.view && setViewMode(tab.view)} title={tab.disabled ? `${tab.label} is planned` : tab.label} className={cn("flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition", active ? "bg-slate-950 text-white shadow-md" : "text-slate-400 hover:bg-slate-50 hover:text-slate-600", tab.disabled && "cursor-not-allowed opacity-60")}><TabIcon size={14} />{tab.label}</button>;
        })}
        <span className="ml-auto hidden pr-3 text-[10px] font-medium text-slate-400 sm:block">Project workspace</span>
      </nav>

      {/* ── Column stats pills ── */}
      {["board", "table"].includes(viewMode) && !tasksLoading && tasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-2"
        >
          {stats.map((s) => (
            <StatPill
              key={s.id}
              label={s.title}
              value={s.count}
              color={dotColors[s.id]}
            />
          ))}
        </motion.div>
      )}

      {["board", "table"].includes(viewMode) && <div className="surface-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            aria-label="Search project tasks"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks by subject or ID…"
            className="h-10 w-full rounded-xl border-0 bg-slate-50 pl-9 pr-9 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20"
          />
          {search && <button type="button" aria-label="Clear task search" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"><X size={14} /></button>}
        </div>
        <div className="relative min-w-44">
          <SlidersHorizontal size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <select aria-label="Filter tasks by priority" value={priority} onChange={(event) => setPriority(event.target.value)} className="h-10 w-full appearance-none rounded-xl border-0 bg-slate-50 pl-9 pr-8 text-sm text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500/20">
            <option value="">All priorities</option>
            {priorities.map((value) => <option key={value}>{value}</option>)}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        {hasFilters && (
          <button type="button" onClick={clearWorkspaceFilters} className="flex h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700">
            <X size={13} /> Clear
          </button>
        )}
        {!tasksLoading && <span className="whitespace-nowrap px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">{filteredTasks.length} of {tasks.length} tasks</span>}
      </div>}

      {/* ── Error state ── */}
      {tasksError && (
        <div className={cn(
          "flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50",
          "px-4 py-3 text-sm text-rose-700"
        )}>
          <AlertTriangle size={15} className="shrink-0 text-rose-400" />
          <span>
            {tasksErrorObj?.message ?? "Failed to load tasks."}
          </span>
          <button
            onClick={() => refetch()}
            className="ml-auto text-xs font-semibold text-rose-600 hover:text-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Board / table ── */}
      <div className="min-h-0 flex-1">
        {tasksLoading ? (
          <BoardSkeleton columns={taskColumns} />
        ) : viewMode === "overview" ? (
          <ProjectOverview
            project={project}
            tasks={tasks}
            onCreateTask={openCreateTask}
            onEditTask={openEditTask}
            onOpenTasks={() => setViewMode("table")}
          />
        ) : viewMode === "calendar" ? (
          <TaskCalendar tasks={tasks} onEditTask={openEditTask} />
        ) : viewMode === "timeline" ? (
          <TaskTimeline tasks={tasks} onEditTask={openEditTask} />
        ) : viewMode === "team" ? (
          <ProjectTeam project={project} tasks={tasks} onEditTask={openEditTask} />
        ) : viewMode === "activity" ? (
          <ProjectActivity projectId={projectId} />
        ) : (
          filteredTasks.length === 0 && hasFilters ? (
            <div className="surface-card flex min-h-64 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Search size={20} /></div>
              <p className="mt-3 text-sm font-bold text-slate-700">No matching tasks</p>
              <p className="mt-1 text-xs text-slate-400">Try a different search or priority filter.</p>
              <button type="button" onClick={clearWorkspaceFilters} className="mt-4 text-xs font-bold text-indigo-600">Clear filters</button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="surface-card flex min-h-72 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><ListTodo size={22} /></div>
              <p className="mt-4 font-display text-base font-bold text-slate-800">Start this project’s task plan</p>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-400">Create the first ERPNext task, then organize it across board, table, calendar, and timeline views.</p>
              <button type="button" onClick={openCreateTask} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-600"><Plus size={14} /> Create first task</button>
            </div>
          ) : (
          viewMode === "board" ? (
            <KanbanBoard
              tasks={filteredTasks}
              columns={taskColumns}
              onEditTask={openEditTask}
              onDeleteTask={openDeleteTask}
            />
          ) : (
            <TaskTable tasks={filteredTasks} onEdit={openEditTask} onDelete={openDeleteTask} />
          )
          )
        )}
      </div>

      {formOpen && (
        <TaskFormModal
          projectId={projectId}
          task={formTask}
          onClose={closeTaskForm}
        />
      )}

      <DeleteTaskModal
        task={deleteTaskTarget}
        isPending={deleteTask.isPending}
        error={deleteTask.error}
        onCancel={() => setDeleteTaskTarget(null)}
        onConfirm={confirmDeleteTask}
      />
    </div>
  );
}
