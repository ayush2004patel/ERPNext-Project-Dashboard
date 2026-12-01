import { useState } from "react";
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

const BAR_STYLES = {
  Open: "from-indigo-500 to-indigo-400",
  Working: "from-amber-500 to-amber-400",
  "Pending Review": "from-violet-500 to-violet-400",
  Completed: "from-emerald-500 to-emerald-400",
  Cancelled: "from-slate-400 to-slate-300",
};

export default function TaskTimeline({ tasks, onEditTask }) {
  const firstDate = tasks.find((task) => task.exp_start_date || task.exp_end_date);
  const [month, setMonth] = useState(() => parseISO(firstDate?.exp_start_date || firstDate?.exp_end_date || format(new Date(), "yyyy-MM-dd")));
  const rangeStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const rangeEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const dayCount = differenceInCalendarDays(rangeEnd, rangeStart) + 1;
  const days = Array.from({ length: dayCount }, (_, index) => addDays(rangeStart, index));
  const scheduled = tasks.filter((task) => task.exp_start_date || task.exp_end_date);
  const unscheduled = tasks.length - scheduled.length;

  return (
    <section className="surface-card overflow-hidden">
      <header className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-display text-base font-bold text-slate-800">Project timeline</p><p className="mt-0.5 text-xs text-slate-400">{format(rangeStart, "MMM d")} — {format(rangeEnd, "MMM d, yyyy")} · {scheduled.length} scheduled{unscheduled ? ` · ${unscheduled} unscheduled` : ""}</p></div>
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          <button type="button" onClick={() => setMonth((value) => subMonths(value, 1))} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600" aria-label="Previous month"><ChevronLeft size={15} /></button>
          <button type="button" onClick={() => setMonth(new Date())} className="h-8 rounded-lg px-3 text-xs font-bold text-slate-600 hover:bg-white hover:text-indigo-600">Today</button>
          <button type="button" onClick={() => setMonth((value) => addMonths(value, 1))} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600" aria-label="Next month"><ChevronRight size={15} /></button>
        </div>
      </header>

      {scheduled.length ? (
        <div className="overflow-x-auto">
          <div className="min-w-[1000px]">
            <div className="grid border-b border-slate-100 bg-slate-50/70" style={{ gridTemplateColumns: "260px 1fr" }}>
              <div className="border-r border-slate-200 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Task</div>
              <div className="grid" style={{ gridTemplateColumns: `repeat(${dayCount}, minmax(0, 1fr))` }}>{days.map((day, index) => <div key={day.toISOString()} className={cn("border-r border-slate-100 py-2 text-center", index % 7 === 0 && "border-l border-l-slate-200", isToday(day) && "bg-indigo-50")}><span className={cn("text-[9px] font-bold", isToday(day) ? "text-indigo-600" : "text-slate-400")}>{format(day, index % 7 === 0 ? "MMM d" : "d")}</span></div>)}</div>
            </div>

            {scheduled.map((task) => {
              const taskStart = parseISO(task.exp_start_date || task.exp_end_date);
              const taskEnd = parseISO(task.exp_end_date || task.exp_start_date);
              const rawStart = differenceInCalendarDays(taskStart, rangeStart);
              const rawEnd = differenceInCalendarDays(taskEnd, rangeStart);
              const visibleStart = Math.max(0, rawStart);
              const visibleEnd = Math.min(dayCount - 1, rawEnd);
              const visible = visibleStart <= visibleEnd;
              const progress = Math.min(100, Math.max(0, Number(task.progress) || 0));
              return (
                <div key={task.name} className="grid min-h-16 border-b border-slate-100 last:border-0 hover:bg-slate-50/50" style={{ gridTemplateColumns: "260px 1fr" }}>
                  <button type="button" onClick={() => onEditTask(task)} className="min-w-0 border-r border-slate-200 px-5 py-3 text-left"><span className="block truncate text-xs font-bold text-slate-700 hover:text-indigo-700">{task.subject}</span><span className="mt-1 block text-[10px] text-slate-400">{task.status} · {progress}%</span></button>
                  <div className="relative grid" style={{ gridTemplateColumns: `repeat(${dayCount}, minmax(0, 1fr))` }}>
                    {days.map((day, index) => <span key={day.toISOString()} className={cn("border-r border-slate-100", index % 7 === 0 && "border-l border-l-slate-200", isToday(day) && "bg-indigo-50/60")} />)}
                    {visible && <button type="button" onClick={() => onEditTask(task)} title={`${task.subject}: ${format(taskStart, "MMM d")} – ${format(taskEnd, "MMM d")}`} className={cn("absolute top-1/2 h-7 -translate-y-1/2 overflow-hidden rounded-lg bg-gradient-to-r text-left shadow-sm ring-1 ring-black/5", Number(task.is_milestone) ? "from-violet-600 to-fuchsia-500" : BAR_STYLES[task.status] ?? BAR_STYLES.Open)} style={{ left: `${(visibleStart / dayCount) * 100}%`, width: `${Math.max(1, visibleEnd - visibleStart + 1) / dayCount * 100}%` }}><span className="relative z-10 block truncate px-2 text-[10px] font-bold leading-7 text-white">{Number(task.is_milestone) ? "◆ " : ""}{task.subject}</span><span className="absolute inset-y-0 left-0 bg-white/20" style={{ width: `${progress}%` }} /></button>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Clock3 size={20} /></span><p className="mt-3 text-sm font-bold text-slate-700">No scheduled tasks</p><p className="mt-1 text-xs text-slate-400">Add start or end dates to tasks to build the project timeline.</p></div>
      )}
    </section>
  );
}
