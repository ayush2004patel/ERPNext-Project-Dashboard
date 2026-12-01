import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Bookmark, CalendarClock, CheckCircle2, ChevronDown, CircleDot, ListChecks, Save, Search, Trash2, UserRound, X } from "lucide-react";
import { isPast, isToday, isValid, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { useConnectionStatus } from "@/hooks/useSystem";
import { useTaskMetadata, useTasks } from "@/hooks/useTasks";
import TaskTable from "./components/TaskTable";
import TaskFormModal from "./components/TaskFormModal";
import { deleteFilterView, loadSavedFilters, saveFilterView } from "@/lib/savedFilters";

function Stat({ icon: Icon, label, value, tone }) {
  return <div className="surface-card flex items-center gap-4 p-4"><span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tone)}><Icon size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{value}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p></div></div>;
}

function dueState(task) {
  if (!task.exp_end_date) return "unscheduled";
  const date = parseISO(task.exp_end_date);
  if (!isValid(date)) return "unscheduled";
  if (isToday(date)) return "today";
  if (isPast(date) && !["Completed", "Cancelled"].includes(task.status)) return "overdue";
  return "upcoming";
}

export default function MyTasksPage() {
  const connection = useConnectionStatus();
  const user = connection.data?.user;
  const authenticated = connection.data?.authenticated;
  const tasksQuery = useTasks({ assignedTo: user, limit: 500 }, { enabled: Boolean(authenticated && user) });
  const metadataQuery = useTaskMetadata();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [due, setDue] = useState("");
  const [editTask, setEditTask] = useState(null);
  const [viewName, setViewName] = useState("");
  const [savedViews, setSavedViews] = useState(() => loadSavedFilters("my-tasks"));
  const tasks = useMemo(() => tasksQuery.data?.data ?? [], [tasksQuery.data]);
  const filtered = useMemo(() => tasks.filter((task) => {
    const query = search.trim().toLowerCase();
    return (!query || task.subject?.toLowerCase().includes(query) || task.project?.toLowerCase().includes(query)) &&
      (!status || task.status === status) && (!due || dueState(task) === due);
  }), [due, search, status, tasks]);
  const metrics = useMemo(() => ({
    active: tasks.filter((task) => !["Completed", "Cancelled"].includes(task.status)).length,
    dueToday: tasks.filter((task) => dueState(task) === "today").length,
    overdue: tasks.filter((task) => dueState(task) === "overdue").length,
    completed: tasks.filter((task) => task.status === "Completed").length,
  }), [tasks]);
  const hasFilters = Boolean(search || status || due);

  function saveCurrentView() {
    if (!viewName.trim()) return;
    setSavedViews(saveFilterView("my-tasks", viewName, { search, status, due }));
    setViewName("");
  }

  function applyView(view) {
    setSearch(view.filters.search || "");
    setStatus(view.filters.status || "");
    setDue(view.filters.due || "");
  }

  if (!connection.isPending && !authenticated) {
    return <div className="mx-auto flex max-w-xl flex-col items-center py-20 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><UserRound size={23} /></span><h1 className="mt-5 font-display text-xl font-bold text-slate-900">ERPNext sign-in required</h1><p className="mt-2 text-sm leading-6 text-slate-500">My Tasks uses your authenticated ERPNext identity to find assignments. This session is currently connected as Guest.</p><Link to="/settings" className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white">Check connection</Link></div>;
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div><p className="eyebrow">Personal workspace</p><h1 className="page-title mt-1">My Tasks</h1><p className="mt-1 text-sm text-slate-500">Work assigned to <span className="font-semibold text-slate-700">{user || "your ERPNext account"}</span>.</p></div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat icon={ListChecks} label="Active" value={metrics.active} tone="bg-indigo-50 text-indigo-600" />
        <Stat icon={CalendarClock} label="Due today" value={metrics.dueToday} tone="bg-amber-50 text-amber-600" />
        <Stat icon={AlertTriangle} label="Overdue" value={metrics.overdue} tone="bg-rose-50 text-rose-600" />
        <Stat icon={CheckCircle2} label="Completed" value={metrics.completed} tone="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="surface-card flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1"><Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input aria-label="Search my tasks" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by task or project…" className="h-10 w-full rounded-xl border-0 bg-slate-50 pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20" />{search && <button type="button" aria-label="Clear task search" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={14} /></button>}</div>
        {[{ value: status, set: setStatus, label: "All statuses", ariaLabel: "Filter my tasks by status", options: metadataQuery.data?.statuses ?? ["Open", "Working", "Pending Review", "Completed", "Cancelled"] }, { value: due, set: setDue, label: "Any due date", ariaLabel: "Filter my tasks by due date", options: ["overdue", "today", "upcoming", "unscheduled"] }].map((filter) => <div key={filter.label} className="relative min-w-44"><select aria-label={filter.ariaLabel} value={filter.value} onChange={(event) => filter.set(event.target.value)} className="h-10 w-full appearance-none rounded-xl border-0 bg-slate-50 px-3 pr-8 text-sm capitalize text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500/20"><option value="">{filter.label}</option>{filter.options.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /></div>)}
        {hasFilters && <button type="button" onClick={() => { setSearch(""); setStatus(""); setDue(""); }} className="h-10 rounded-xl px-3 text-xs font-bold text-slate-500 hover:bg-slate-50"><X size={13} className="mr-1 inline" />Clear</button>}
        <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">{filtered.length} tasks</span>
      </div>

      <div className="surface-card flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2 px-2 text-xs font-bold text-slate-600"><Bookmark size={14} className="text-indigo-500" /> Saved task views</div>
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">{savedViews.map((view) => <div key={view.id} className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50"><button type="button" onClick={() => applyView(view)} className="max-w-44 truncate px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600">{view.name}</button><button type="button" aria-label={`Delete ${view.name}`} onClick={() => setSavedViews(deleteFilterView("my-tasks", view.id))} className="border-l border-slate-200 p-2 text-slate-400 hover:text-rose-500"><Trash2 size={12} /></button></div>)}{!savedViews.length && <span className="px-2 py-2 text-xs text-slate-400">No saved views</span>}</div>
        <form onSubmit={(event) => { event.preventDefault(); saveCurrentView(); }} className="flex gap-2"><input value={viewName} onChange={(event) => setViewName(event.target.value)} maxLength={40} placeholder="Name current filters" aria-label="Task view name" className="h-10 min-w-0 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:ring-2 focus:ring-indigo-500/20" /><button type="submit" disabled={!viewName.trim()} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-40"><Save size={13} /> Save</button></form>
      </div>

      {tasksQuery.isError ? <div role="alert" className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700"><AlertTriangle size={16} className="shrink-0" /><span>{tasksQuery.error?.message || "Assigned tasks could not be loaded."}</span><button type="button" onClick={() => tasksQuery.refetch()} className="ml-auto rounded-lg bg-white px-3 py-2 text-xs font-bold text-rose-700 shadow-sm">Retry</button></div> : tasksQuery.isPending || connection.isPending ? <div className="surface-card h-64 animate-pulse bg-slate-100" /> : filtered.length ? <TaskTable tasks={filtered} onEdit={setEditTask} /> : <div className="surface-card flex min-h-64 flex-col items-center justify-center p-8 text-center"><CircleDot size={22} className="text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-700">{hasFilters ? "No matching tasks" : "Your task list is clear"}</p><p className="mt-1 text-xs text-slate-400">{hasFilters ? "Try adjusting the filters above." : "Assigned ERPNext tasks will appear here."}</p>{hasFilters && <button type="button" onClick={() => { setSearch(""); setStatus(""); setDue(""); }} className="mt-4 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-bold text-white">Clear filters</button>}</div>}

      {editTask && <TaskFormModal projectId={editTask.project} task={editTask} onClose={() => setEditTask(null)} />}
    </div>
  );
}
