import { useMemo } from "react";
import { Link } from "react-router-dom";
import { format, isAfter, parseISO, startOfDay } from "date-fns";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FolderKanban,
  ListChecks,
  Plus,
  Sparkles,
} from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useTasks } from "@/hooks/useTasks";
import StatCard from "./components/StatCard";
import TasksByStatusChart from "./components/TasksByStatusChart";
import ProjectProgressChart from "./components/ProjectProgressChart";
import ErrorState from "@/components/feedback/ErrorState";

const today = startOfDay(new Date());

function isOverdue(task) {
  if (!task.exp_end_date || ["Completed", "Cancelled"].includes(task.status)) return false;
  try { return isAfter(today, parseISO(task.exp_end_date)); }
  catch { return false; }
}

function SectionHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-900">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const projectsQuery = useProjects({ limit: 100 });
  const tasksQuery = useTasks({ limit: 500 });
  const projects = useMemo(() => projectsQuery.data?.data ?? [], [projectsQuery.data]);
  const tasks = useMemo(() => tasksQuery.data?.data ?? [], [tasksQuery.data]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.status === "Completed").length;
    const overdue = tasks.filter(isOverdue).length;
    const active = projects.filter((project) => project.status === "Open").length;
    return {
      active,
      totalTasks: tasks.length,
      completed,
      overdue,
      completion: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    };
  }, [projects, tasks]);

  return (
    <div className="flex flex-col gap-8 pb-8">
      <section className="relative overflow-hidden rounded-3xl bg-[#111827] px-6 py-7 text-white shadow-[0_24px_60px_rgba(15,23,42,0.16)] sm:px-8 sm:py-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(99,102,241,0.45),transparent_24rem)]" />
        <div className="absolute -bottom-24 right-12 h-56 w-56 rounded-full border border-white/10" />
        <div className="absolute -bottom-16 right-20 h-40 w-40 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-indigo-200">
              <Sparkles size={14} />
              Project command center
            </div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.04em] sm:text-3xl">Good to see you. Here’s the pulse.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              {format(new Date(), "EEEE, MMMM d")} · Monitor delivery, resolve risks, and keep every ERPNext project moving.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/projects" className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-white/15">
              View projects <ArrowUpRight size={14} />
            </Link>
            <Link to="/projects" className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-slate-900 shadow-lg">
              <Plus size={14} /> New project
            </Link>
          </div>
        </div>
      </section>

      {(projectsQuery.isError || tasksQuery.isError) && (
        <ErrorState error={projectsQuery.error || tasksQuery.error} title="Dashboard data could not be loaded" onRetry={() => { projectsQuery.refetch(); tasksQuery.refetch(); }} retrying={projectsQuery.isFetching || tasksQuery.isFetching} />
      )}

      <section>
        <SectionHeader eyebrow="Portfolio pulse" title="Today at a glance" subtitle="Live totals synchronized from ERPNext" />
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard index={0} loading={projectsQuery.isPending} title="Active projects" value={stats.active} subtitle={`${projects.length} projects in portfolio`} icon={FolderKanban} iconColor="text-indigo-600" iconBg="bg-indigo-50" trend="Live portfolio" />
          <StatCard index={1} loading={tasksQuery.isPending} title="Total workload" value={stats.totalTasks} subtitle="Tasks across every project" icon={ListChecks} iconColor="text-violet-600" iconBg="bg-violet-50" trend="All work items" />
          <StatCard index={2} loading={tasksQuery.isPending} title="Completion rate" value={`${stats.completion}%`} subtitle={`${stats.completed} tasks completed`} icon={CheckCircle2} iconColor="text-emerald-600" iconBg="bg-emerald-50" trend="Delivery progress" trendDir="up" />
          <StatCard index={3} loading={tasksQuery.isPending} title="Needs attention" value={stats.overdue} subtitle="Tasks beyond due date" icon={AlertTriangle} iconColor={stats.overdue ? "text-rose-600" : "text-slate-500"} iconBg={stats.overdue ? "bg-rose-50" : "bg-slate-100"} trend={stats.overdue ? "Review overdue work" : "Everything on track"} trendDir={stats.overdue ? "down" : "up"} />
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Performance" title="Delivery analytics" subtitle="Status distribution and project completion health" action={<Link to="/analytics" className="hidden items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 sm:flex">Explore analytics <ArrowUpRight size={13} /></Link>} />
        <div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <TasksByStatusChart tasks={tasks} loading={tasksQuery.isPending} isError={tasksQuery.isError} />
          <ProjectProgressChart projects={projects} loading={projectsQuery.isPending} isError={projectsQuery.isError} />
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="Recently updated" title="Project portfolio" subtitle="Your most recently modified ERPNext projects" action={<Link to="/projects" className="flex items-center gap-1 text-xs font-bold text-indigo-600">View all <ArrowUpRight size={13} /></Link>} />
        <div className="surface-card mt-4 overflow-hidden">
          {projectsQuery.isPending ? (
            <div className="space-y-3 p-5">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : projects.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-400">No projects found in ERPNext.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {projects.slice(0, 6).map((project, index) => {
                const progress = Math.round(project.percent_complete ?? 0);
                return (
                  <Link key={project.name} to={`/projects/${encodeURIComponent(project.name)}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 transition hover:bg-slate-50/80 sm:grid-cols-[auto_1fr_140px_110px_auto]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-xs font-bold text-indigo-600 ring-1 ring-indigo-100">{String(index + 1).padStart(2, "0")}</span>
                    <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800 group-hover:text-indigo-700">{project.project_name || project.name}</p><p className="mt-0.5 truncate text-xs text-slate-400">{project.customer || project.company || "Internal project"}</p></div>
                    <div className="hidden sm:block"><div className="mb-1.5 flex justify-between text-[10px] font-semibold text-slate-400"><span>Progress</span><span>{progress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${progress}%` }} /></div></div>
                    <span className="hidden justify-self-start rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500 sm:inline-flex">{project.status || "Unknown"}</span>
                    <ArrowUpRight size={15} className="text-slate-300 transition group-hover:text-indigo-500" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
