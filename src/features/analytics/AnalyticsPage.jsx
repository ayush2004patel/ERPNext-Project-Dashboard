import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bookmark,
  CalendarRange,
  ChartSpline,
  CheckCircle2,
  ChevronDown,
  Download,
  FolderKanban,
  Gauge,
  RotateCcw,
  Save,
  Sparkles,
  TrendingUp,
  Trash2,
  WalletCards,
} from "lucide-react";
import { format, isAfter, isPast, isSameMonth, isValid, parseISO, startOfDay, startOfMonth, subDays, subMonths } from "date-fns";
import { useProjects } from "@/hooks/useProjects";
import { useTasks } from "@/hooks/useTasks";
import TasksByStatusChart from "@/features/dashboard/components/TasksByStatusChart";
import ProjectProgressChart from "@/features/dashboard/components/ProjectProgressChart";
import TasksPerUserChart from "./components/TasksPerUserChart";
import OverdueTasksList from "./components/OverdueTasksList";
import ErrorState from "@/components/feedback/ErrorState";

const STATUS_OPTIONS = ["Open", "Working", "Pending Review", "Completed", "Cancelled"];
const PRIORITY_OPTIONS = ["Urgent", "High", "Medium", "Low"];
const RANGE_OPTIONS = [
  { value: "all", label: "All time" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];
const SAVED_VIEWS_KEY = "erp-smart-pm.analytics-views";

function loadSavedViews() {
  try { return JSON.parse(localStorage.getItem(SAVED_VIEWS_KEY) || "[]"); }
  catch { return []; }
}

function isOverdue(task) {
  if (!task.exp_end_date || ["Completed", "Cancelled"].includes(task.status)) return false;
  try { return isPast(startOfDay(parseISO(task.exp_end_date))); }
  catch { return false; }
}

function SummaryCard({ icon: SummaryIcon, label, value, helper, tone, index }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="surface-card-hover flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}><SummaryIcon size={18} /></div>
      <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p><p className="mt-1 font-display text-2xl font-bold tracking-[-0.04em] text-slate-950">{value}</p><p className="mt-0.5 truncate text-[10px] text-slate-400">{helper}</p></div>
    </motion.div>
  );
}

function FilterSelect({ icon: FilterIcon, value, onChange, children, label }) {
  return (
    <label className="relative min-w-44 flex-1 lg:max-w-60">
      <span className="sr-only">{label}</span>
      <FilterIcon size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <select value={value} onChange={onChange} className="h-10 w-full appearance-none rounded-xl border-0 bg-slate-50 pl-9 pr-8 text-sm font-medium text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500/20">{children}</select>
      <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
    </label>
  );
}

function SectionHeader({ eyebrow, title, subtitle }) {
  return <div><p className="eyebrow">{eyebrow}</p><h2 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-900">{title}</h2><p className="mt-1 text-xs text-slate-400">{subtitle}</p></div>;
}

const formatAmount = (value) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(Number(value || 0));

export default function AnalyticsPage() {
  const [projectFilter, setProjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [rangeFilter, setRangeFilter] = useState("all");
  const [viewName, setViewName] = useState("");
  const [savedViews, setSavedViews] = useState(loadSavedViews);
  const projectsQuery = useProjects({ limit: 200 });
  const tasksQuery = useTasks({ limit: 500 });
  const projects = useMemo(() => projectsQuery.data?.data ?? [], [projectsQuery.data]);
  const tasks = useMemo(() => tasksQuery.data?.data ?? [], [tasksQuery.data]);

  const filteredTasks = useMemo(() => {
    const cutoff = rangeFilter === "all" ? null : subDays(new Date(), Number(rangeFilter));
    return tasks.filter((task) => {
      if (projectFilter && task.project !== projectFilter) return false;
      if (statusFilter && task.status !== statusFilter) return false;
      if (priorityFilter && task.priority !== priorityFilter) return false;
      if (cutoff) {
        const dateValue = task.modified || task.creation;
        if (!dateValue) return false;
        try { if (!isAfter(parseISO(dateValue), cutoff)) return false; }
        catch { return false; }
      }
      return true;
    });
  }, [tasks, projectFilter, statusFilter, priorityFilter, rangeFilter]);

  const filteredProjects = useMemo(
    () => projectFilter ? projects.filter((project) => project.name === projectFilter) : projects,
    [projects, projectFilter]
  );

  const metrics = useMemo(() => {
    const completed = filteredTasks.filter((task) => task.status === "Completed").length;
    const overdue = filteredTasks.filter(isOverdue).length;
    const working = filteredTasks.filter((task) => task.status === "Working").length;
    const rate = filteredTasks.length ? Math.round((completed / filteredTasks.length) * 100) : 0;
    const avgProgress = filteredProjects.length
      ? Math.round(filteredProjects.reduce((sum, project) => sum + (project.percent_complete ?? 0), 0) / filteredProjects.length)
      : 0;
    return { completed, overdue, working, rate, avgProgress };
  }, [filteredTasks, filteredProjects]);

  const projectHealth = useMemo(() => filteredProjects.map((project) => {
    const projectTasks = filteredTasks.filter((task) => task.project === project.name);
    const overdue = projectTasks.filter(isOverdue).length;
    const urgent = projectTasks.filter((task) => task.priority === "Urgent" && !["Completed", "Cancelled"].includes(task.status)).length;
    const unstarted = projectTasks.filter((task) => task.status === "Open" && Number(task.progress || 0) === 0).length;
    const score = Math.max(0, 100 - Math.min(45, overdue * 15) - Math.min(25, urgent * 10) - Math.min(20, unstarted * 3));
    const label = score >= 80 ? "Healthy" : score >= 60 ? "Watch" : "At risk";
    return { ...project, score, label, overdue, urgent, taskCount: projectTasks.length };
  }).sort((a, b) => a.score - b.score), [filteredProjects, filteredTasks]);

  const effortReport = useMemo(() => filteredProjects.map((project) => {
    const projectTasks = filteredTasks.filter((task) => task.project === project.name);
    const planned = projectTasks.reduce((sum, task) => sum + Number(task.expected_time || 0), 0);
    const actual = projectTasks.reduce((sum, task) => sum + Number(task.actual_time || 0), 0);
    const variance = actual - planned;
    return { ...project, planned, actual, variance };
  }).filter((project) => project.planned || project.actual).sort((a, b) => Math.abs(b.variance) - Math.abs(a.variance)), [filteredProjects, filteredTasks]);

  const effortTotals = useMemo(() => effortReport.reduce((totals, project) => ({ planned: totals.planned + project.planned, actual: totals.actual + project.actual }), { planned: 0, actual: 0 }), [effortReport]);

  const costReport = useMemo(() => filteredProjects.map((project) => {
    const budget = Number(project.estimated_costing || 0);
    const actual = Number(project.total_costing_amount || 0);
    const remaining = budget - actual;
    const utilization = budget ? Math.round((actual / budget) * 100) : 0;
    return { ...project, budget, actual, remaining, utilization };
  }).filter((project) => project.budget || project.actual).sort((a, b) => b.utilization - a.utilization), [filteredProjects]);

  const costTotals = useMemo(() => costReport.reduce((totals, project) => ({ budget: totals.budget + project.budget, actual: totals.actual + project.actual }), { budget: 0, actual: 0 }), [costReport]);

  const deadlineTrend = useMemo(() => Array.from({ length: 6 }, (_, index) => startOfMonth(subMonths(new Date(), 5 - index))).map((month) => {
    const dueTasks = filteredTasks.filter((task) => {
      if (!task.exp_end_date) return false;
      const dueDate = parseISO(task.exp_end_date);
      return isValid(dueDate) && isSameMonth(dueDate, month);
    });
    return {
      key: format(month, "yyyy-MM"),
      label: format(month, "MMM"),
      total: dueTasks.length,
      completed: dueTasks.filter((task) => task.status === "Completed").length,
      overdue: dueTasks.filter(isOverdue).length,
    };
  }), [filteredTasks]);
  const maxDeadlineCount = Math.max(1, ...deadlineTrend.map((month) => Math.max(month.completed, month.overdue)));

  const hasFilters = Boolean(projectFilter || statusFilter || priorityFilter || rangeFilter !== "all");
  const anyLoading = projectsQuery.isPending || tasksQuery.isPending;
  const resetFilters = () => { setProjectFilter(""); setStatusFilter(""); setPriorityFilter(""); setRangeFilter("all"); };

  function saveView() {
    const name = viewName.trim();
    if (!name) return;
    const view = { id: crypto.randomUUID(), name, projectFilter, statusFilter, priorityFilter, rangeFilter };
    const next = [...savedViews.filter((item) => item.name.toLowerCase() !== name.toLowerCase()), view];
    setSavedViews(next);
    localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
    setViewName("");
  }

  function applyView(view) {
    setProjectFilter(view.projectFilter || "");
    setStatusFilter(view.statusFilter || "");
    setPriorityFilter(view.priorityFilter || "");
    setRangeFilter(view.rangeFilter || "all");
  }

  function deleteView(id) {
    const next = savedViews.filter((view) => view.id !== id);
    setSavedViews(next);
    localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
  }

  function exportCsv() {
    const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const projectNames = new Map(projects.map((project) => [project.name, project.project_name || project.name]));
    const rows = filteredTasks.map((task) => [task.name, task.subject, projectNames.get(task.project) || task.project, task.status, task.priority, task.progress ?? 0, task.exp_start_date, task.exp_end_date, isOverdue(task) ? "Yes" : "No"]);
    const csv = [["Task ID", "Subject", "Project", "Status", "Priority", "Progress", "Start date", "Due date", "Overdue"], ...rows].map((row) => row.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `erpnext-task-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-8 pb-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="eyebrow">Intelligence</p><h1 className="page-title mt-1">Analytics</h1><p className="mt-1 text-sm text-slate-500">Turn live ERPNext delivery data into clear portfolio decisions.</p></div>
        <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={exportCsv} disabled={anyLoading || !filteredTasks.length} className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 shadow-sm hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-40"><Download size={14} /> Export CSV</button><div className="flex items-center gap-3 rounded-2xl bg-indigo-50 px-4 py-3 text-indigo-700 ring-1 ring-indigo-100"><BarChart3 size={18} /><div><p className="text-xs font-bold">Live portfolio view</p><p className="text-[10px] text-indigo-500">{filteredTasks.length} tasks in current analysis</p></div></div></div>
      </header>

      {(projectsQuery.isError || tasksQuery.isError) && <ErrorState error={projectsQuery.error || tasksQuery.error} title="Analytics data could not be loaded" onRetry={() => { projectsQuery.refetch(); tasksQuery.refetch(); }} retrying={projectsQuery.isFetching || tasksQuery.isFetching} />}

      <section className="surface-card flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2 px-2 text-xs font-bold text-slate-500"><Sparkles size={14} className="text-indigo-500" />Filter insights</div>
        <FilterSelect icon={FolderKanban} label="Project" value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option value="">All projects</option>{projects.map((project) => <option key={project.name} value={project.name}>{project.project_name || project.name}</option>)}</FilterSelect>
        <FilterSelect icon={Activity} label="Status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option>{STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}</FilterSelect>
        <FilterSelect icon={AlertTriangle} label="Priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option value="">All priorities</option>{PRIORITY_OPTIONS.map((priority) => <option key={priority}>{priority}</option>)}</FilterSelect>
        <FilterSelect icon={CalendarRange} label="Time range" value={rangeFilter} onChange={(event) => setRangeFilter(event.target.value)}>{RANGE_OPTIONS.map((range) => <option key={range.value} value={range.value}>{range.label}</option>)}</FilterSelect>
        {hasFilters && <button type="button" onClick={resetFilters} className="flex h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-slate-500 hover:bg-slate-50"><RotateCcw size={13} />Reset</button>}
      </section>

      <section className="surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="flex min-w-44 items-center gap-2 text-xs font-bold text-slate-600"><Bookmark size={14} className="text-indigo-500" /> Saved report views</div>
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          {savedViews.map((view) => <div key={view.id} className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
            <button type="button" onClick={() => applyView(view)} className="max-w-48 truncate px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600">{view.name}</button>
            <button type="button" onClick={() => deleteView(view.id)} aria-label={`Delete ${view.name} view`} className="border-l border-slate-200 p-2 text-slate-400 hover:text-rose-500"><Trash2 size={12} /></button>
          </div>)}
          {!savedViews.length && <span className="py-2 text-xs text-slate-400">No saved views yet</span>}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); saveView(); }} className="flex gap-2">
          <input value={viewName} onChange={(event) => setViewName(event.target.value)} maxLength={40} placeholder="Name current view" aria-label="Saved view name" className="h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20" />
          <button type="submit" disabled={!viewName.trim()} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-40"><Save size={13} /> Save</button>
        </form>
      </section>

      <section>
        <SectionHeader eyebrow="Portfolio pulse" title="Delivery snapshot" subtitle={hasFilters ? "Metrics reflect your active filters" : "High-level health across the complete portfolio"} />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {anyLoading ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="surface-card h-24 animate-pulse bg-slate-100" />) : <>
            <SummaryCard index={0} icon={FolderKanban} label="Projects in view" value={filteredProjects.length} helper={`${metrics.avgProgress}% average completion`} tone="bg-indigo-50 text-indigo-600" />
            <SummaryCard index={1} icon={TrendingUp} label="In progress" value={metrics.working} helper="Tasks actively being worked" tone="bg-amber-50 text-amber-600" />
            <SummaryCard index={2} icon={CheckCircle2} label="Completion rate" value={`${metrics.rate}%`} helper={`${metrics.completed} tasks completed`} tone="bg-emerald-50 text-emerald-600" />
            <SummaryCard index={3} icon={AlertTriangle} label="At risk" value={metrics.overdue} helper={metrics.overdue ? "Overdue tasks need attention" : "No overdue work in view"} tone={metrics.overdue ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500"} />
          </>}
        </div>
      </section>

      {!anyLoading && (
        <section className={`flex items-start gap-3 rounded-2xl border p-4 ${metrics.overdue ? "border-amber-100 bg-amber-50/70" : "border-emerald-100 bg-emerald-50/70"}`}>
          <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${metrics.overdue ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"}`}>{metrics.overdue ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}</div>
          <div><p className="text-sm font-bold text-slate-800">{metrics.overdue ? `${metrics.overdue} overdue task${metrics.overdue === 1 ? "" : "s"} in this view` : "This portfolio view is on track"}</p><p className="mt-0.5 text-xs leading-5 text-slate-500">{metrics.overdue ? "Review the health panel below and prioritize the oldest deadlines first." : `Completion is ${metrics.rate}% with no overdue tasks under the current filters.`}</p></div>
        </section>
      )}

      <section><SectionHeader eyebrow="Distribution" title="Work and progress" subtitle="Task status composition and completion by project" /><div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-[0.85fr_1.15fr]"><TasksByStatusChart tasks={filteredTasks} loading={tasksQuery.isPending} isError={tasksQuery.isError} /><ProjectProgressChart projects={filteredProjects} loading={projectsQuery.isPending} isError={projectsQuery.isError} /></div></section>

      <section><SectionHeader eyebrow="Team health" title="Ownership and delivery risk" subtitle="Assignment distribution and deadlines requiring attention" /><div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-2"><TasksPerUserChart tasks={filteredTasks} loading={tasksQuery.isPending} isError={tasksQuery.isError} /><OverdueTasksList tasks={filteredTasks} loading={tasksQuery.isPending} isError={tasksQuery.isError} /></div></section>

      <section>
        <SectionHeader eyebrow="Deadline trend" title="Completion and overdue cohorts" subtitle="Tasks grouped by ERPNext expected end month; this is a current delivery snapshot, not reconstructed status history" />
        <div className="mt-4 surface-card p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs font-bold text-slate-600"><ChartSpline size={15} className="text-indigo-500" /> Last six due-date months</div><div className="flex gap-4 text-[10px] font-semibold text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-500" /> Completed</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-rose-500" /> Overdue now</span></div></div>
          <div className="grid min-h-56 grid-cols-6 gap-2 sm:gap-4">
            {deadlineTrend.map((month) => <div key={month.key} className="flex min-w-0 flex-col items-center justify-end gap-2">
              <div className="flex h-40 w-full items-end justify-center gap-1 sm:gap-2">
                <div title={`${month.completed} completed`} className="w-3 rounded-t-md bg-emerald-500/90 sm:w-5" style={{ height: `${Math.max(month.completed ? 8 : 0, (month.completed / maxDeadlineCount) * 100)}%` }} />
                <div title={`${month.overdue} overdue`} className="w-3 rounded-t-md bg-rose-500/90 sm:w-5" style={{ height: `${Math.max(month.overdue ? 8 : 0, (month.overdue / maxDeadlineCount) * 100)}%` }} />
              </div>
              <div className="text-center"><p className="text-[10px] font-bold uppercase text-slate-600">{month.label}</p><p className="mt-0.5 text-[9px] text-slate-400">{month.total} due</p></div>
            </div>)}
          </div>
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Effort control" title="Planned versus actual time" subtitle="Uses ERPNext Task expected time and actual time values under the active filters" />
        <div className="mt-4 surface-card overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/60 sm:grid-cols-3">
            <div className="p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Planned</p><p className="mt-1 text-xl font-bold text-slate-900">{effortTotals.planned.toFixed(1)}h</p></div>
            <div className="border-l border-slate-100 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actual</p><p className="mt-1 text-xl font-bold text-slate-900">{effortTotals.actual.toFixed(1)}h</p></div>
            <div className="col-span-2 border-t border-slate-100 p-4 sm:col-span-1 sm:border-l sm:border-t-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Variance</p><p className={`mt-1 text-xl font-bold ${effortTotals.actual > effortTotals.planned ? "text-rose-600" : "text-emerald-600"}`}>{effortTotals.actual - effortTotals.planned > 0 ? "+" : ""}{(effortTotals.actual - effortTotals.planned).toFixed(1)}h</p></div>
          </div>
          {effortReport.length ? <div className="divide-y divide-slate-100">{effortReport.slice(0, 12).map((project) => {
            const max = Math.max(project.planned, project.actual, 1);
            return <div key={project.name} className="grid gap-3 px-5 py-4 lg:grid-cols-[minmax(12rem,1fr)_2fr_auto] lg:items-center"><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-700">{project.project_name || project.name}</p><p className={`mt-0.5 text-[10px] font-semibold ${project.variance > 0 ? "text-rose-500" : "text-emerald-600"}`}>{project.variance > 0 ? `${project.variance.toFixed(1)}h over plan` : `${Math.abs(project.variance).toFixed(1)}h under plan`}</p></div><div className="space-y-2"><div className="flex items-center gap-2"><span className="w-12 text-[9px] font-bold uppercase text-slate-400">Plan</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-400" style={{ width: `${(project.planned / max) * 100}%` }} /></div></div><div className="flex items-center gap-2"><span className="w-12 text-[9px] font-bold uppercase text-slate-400">Actual</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${project.actual > project.planned ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${(project.actual / max) * 100}%` }} /></div></div></div><span className="whitespace-nowrap text-xs font-bold text-slate-600">{project.planned.toFixed(1)}h / {project.actual.toFixed(1)}h</span></div>;
          })}</div> : <p className="px-5 py-10 text-center text-xs text-slate-400">No expected or actual task time is recorded for this view yet.</p>}
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Transparent scoring" title="Project health" subtitle="Score starts at 100, then subtracts up to 45 for overdue work, 25 for urgent open work, and 20 for unstarted work" />
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projectHealth.slice(0, 9).map((project) => <article key={project.name} className="surface-card p-5">
            <div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{project.project_name || project.name}</p><p className="mt-1 text-[10px] text-slate-400">{project.taskCount} tasks · {project.overdue} overdue · {project.urgent} urgent</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${project.score >= 80 ? "bg-emerald-50 text-emerald-700" : project.score >= 60 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>{project.label}</span></div>
            <div className="mt-5 flex items-end gap-3"><Gauge size={18} className="mb-1 text-indigo-500" /><span className="font-display text-3xl font-bold tracking-tight text-slate-950">{project.score}</span><span className="mb-1 text-xs text-slate-400">/ 100</span></div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${project.score >= 80 ? "bg-emerald-500" : project.score >= 60 ? "bg-amber-400" : "bg-rose-500"}`} style={{ width: `${project.score}%` }} /></div>
          </article>)}
          {!projectHealth.length && !anyLoading && <div className="surface-card col-span-full p-8 text-center text-xs text-slate-400">No projects match the active filters.</div>}
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Financial control" title="Budget and project cost" subtitle="Uses ERPNext Project estimated costing and total costing amount; values follow the currency configured in ERPNext" />
        <div className="mt-4 surface-card overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/60 sm:grid-cols-3">
            <div className="p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Estimated budget</p><p className="mt-1 text-xl font-bold text-slate-900">{formatAmount(costTotals.budget)}</p></div>
            <div className="border-l border-slate-100 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actual cost</p><p className="mt-1 text-xl font-bold text-slate-900">{formatAmount(costTotals.actual)}</p></div>
            <div className="col-span-2 border-t border-slate-100 p-4 sm:col-span-1 sm:border-l sm:border-t-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Remaining</p><p className={`mt-1 text-xl font-bold ${costTotals.actual > costTotals.budget ? "text-rose-600" : "text-emerald-600"}`}>{formatAmount(costTotals.budget - costTotals.actual)}</p></div>
          </div>
          {costReport.length ? <div className="divide-y divide-slate-100">{costReport.slice(0, 12).map((project) => <div key={project.name} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(12rem,1fr)_2fr_auto] sm:items-center">
            <div className="min-w-0"><p className="truncate text-xs font-bold text-slate-700">{project.project_name || project.name}</p><p className={`mt-0.5 text-[10px] font-semibold ${project.remaining < 0 ? "text-rose-500" : "text-emerald-600"}`}>{project.remaining < 0 ? `${formatAmount(Math.abs(project.remaining))} over budget` : `${formatAmount(project.remaining)} remaining`}</p></div>
            <div><div className="mb-1.5 flex justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400"><span>Budget used</span><span>{project.utilization}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${project.utilization > 100 ? "bg-rose-500" : project.utilization >= 80 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, project.utilization)}%` }} /></div></div>
            <div className="flex items-center gap-2 whitespace-nowrap text-xs font-bold text-slate-600"><WalletCards size={13} className="text-indigo-500" />{formatAmount(project.actual)} / {formatAmount(project.budget)}</div>
          </div>)}</div> : <p className="px-5 py-10 text-center text-xs text-slate-400">No estimated or actual project costing is available for this view.</p>}
        </div>
      </section>
    </div>
  );
}
