import { format, isPast, isToday, isValid, parseISO } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  Flag,
  ListChecks,
  Plus,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDate(value) {
  if (!value) return "Not set";
  const date = parseISO(value);
  return isValid(date) ? format(date, "MMM d, yyyy") : "Not set";
}

function plainText(value) {
  return value?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function Metric({ icon: Icon, label, value, helper, tone }) {
  return (
    <div className="surface-card p-4">
      <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", tone)}><Icon size={16} /></div>
      <p className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-0.5 text-xs font-semibold text-slate-600">{label}</p>
      <p className="mt-1 text-[10px] text-slate-400">{helper}</p>
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 py-3.5 last:border-0">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400"><Icon size={14} /></span>
      <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-0.5 truncate text-sm font-semibold text-slate-700">{value || "Not set"}</p></div>
    </div>
  );
}

export default function ProjectOverview({ project, tasks, onCreateTask, onEditTask, onOpenTasks }) {
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const active = tasks.filter((task) => !["Completed", "Cancelled"].includes(task.status)).length;
  const overdue = tasks.filter((task) => {
    if (!task.exp_end_date || ["Completed", "Cancelled"].includes(task.status)) return false;
    const date = parseISO(task.exp_end_date);
    return isValid(date) && isPast(date) && !isToday(date);
  });
  const progress = Math.min(100, Math.max(0, Number(project?.percent_complete) || (tasks.length ? Math.round(tasks.reduce((sum, task) => sum + (Number(task.progress) || 0), 0) / tasks.length) : 0)));
  const recentTasks = [...tasks].sort((a, b) => String(b.modified || "").localeCompare(String(a.modified || ""))).slice(0, 5);
  const milestones = tasks.filter((task) => Boolean(Number(task.is_milestone)) || task.is_milestone === true);
  const notes = plainText(project?.notes);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric icon={ListChecks} label="Total tasks" value={tasks.length} helper={`${active} currently active`} tone="bg-indigo-50 text-indigo-600" />
        <Metric icon={CheckCircle2} label="Completed" value={completed} helper={tasks.length ? `${Math.round((completed / tasks.length) * 100)}% completion rate` : "No tasks yet"} tone="bg-emerald-50 text-emerald-600" />
        <Metric icon={AlertTriangle} label="Overdue" value={overdue.length} helper={overdue.length ? "Needs attention" : "Schedule is clear"} tone="bg-rose-50 text-rose-600" />
        <Metric icon={Flag} label="Project progress" value={`${progress}%`} helper={project?.percent_complete != null ? "From ERPNext" : "Average task progress"} tone="bg-violet-50 text-violet-600" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="surface-card overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div><p className="text-sm font-bold text-slate-800">Recent tasks</p><p className="mt-0.5 text-xs text-slate-400">Latest work in this project</p></div>
            <button type="button" onClick={onOpenTasks} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700">View all <ArrowRight size={13} /></button>
          </header>
          {recentTasks.length ? (
            <div className="divide-y divide-slate-100">
              {recentTasks.map((task) => (
                <button key={task.name} type="button" onClick={() => onEditTask(task)} className="group flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-slate-50/80">
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", task.status === "Completed" ? "bg-emerald-500" : task.priority === "Urgent" ? "bg-rose-500" : "bg-indigo-400")} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-700 group-hover:text-indigo-700">{task.subject}</span><span className="mt-0.5 block text-[10px] text-slate-400">{task.status || "Open"} · {task.priority || "No priority"}</span></span>
                  <span className="text-xs font-semibold text-slate-400">{Number(task.progress) || 0}%</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex min-h-52 flex-col items-center justify-center px-6 text-center"><CircleDot size={22} className="text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-700">No tasks yet</p><p className="mt-1 text-xs text-slate-400">Create the first task to start tracking delivery.</p><button type="button" onClick={onCreateTask} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-bold text-white"><Plus size={13} /> New task</button></div>
          )}
        </section>

        <section className="surface-card px-5 py-1">
          <Detail icon={CalendarDays} label="Schedule" value={`${formatDate(project?.expected_start_date)} — ${formatDate(project?.expected_end_date)}`} />
          <Detail icon={Building2} label="Company" value={project?.company} />
          <Detail icon={UserRound} label="Customer" value={project?.customer} />
          <Detail icon={Flag} label="Department" value={project?.department} />
          <Detail icon={Clock3} label="Owner" value={project?.owner} />
        </section>
      </div>

      {notes && <section className="surface-card p-5"><p className="text-sm font-bold text-slate-800">Project notes</p><p className="mt-2 line-clamp-4 text-sm leading-6 text-slate-500">{notes}</p></section>}

      {milestones.length > 0 && <section className="surface-card overflow-hidden"><header className="flex items-center gap-2 border-b border-slate-100 px-5 py-4"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600"><Flag size={14} /></span><div><p className="text-sm font-bold text-slate-800">Project milestones</p><p className="text-[10px] text-slate-400">Key ERPNext delivery checkpoints</p></div></header><div className="divide-y divide-slate-100">{milestones.map((task) => <button key={task.name} type="button" onClick={() => onEditTask(task)} className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-violet-50/40"><span className={`h-3 w-3 rotate-45 rounded-[3px] ${task.status === "Completed" ? "bg-emerald-500" : "bg-violet-500"}`} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-700">{task.subject}</span><span className="mt-0.5 block text-[10px] text-slate-400">{task.status || "Open"} · {task.exp_end_date ? formatDate(task.exp_end_date) : "No target date"}</span></span><span className="text-xs font-bold text-slate-400">{Number(task.progress) || 0}%</span></button>)}</div></section>}

      {overdue.length > 0 && (
        <section className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-700"><AlertTriangle size={16} /> Tasks needing attention</div>
          <div className="mt-3 flex flex-wrap gap-2">{overdue.slice(0, 4).map((task) => <button key={task.name} type="button" onClick={() => onEditTask(task)} className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-rose-100 hover:text-rose-700">{task.subject} · {formatDate(task.exp_end_date)}</button>)}</div>
        </section>
      )}
    </div>
  );
}
