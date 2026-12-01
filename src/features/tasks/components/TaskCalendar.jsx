import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isPast,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES = {
  Urgent: "border-rose-200 bg-rose-50 text-rose-700",
  High: "border-orange-200 bg-orange-50 text-orange-700",
  Medium: "border-amber-200 bg-amber-50 text-amber-700",
  Low: "border-slate-200 bg-slate-50 text-slate-600",
};

export default function TaskCalendar({ tasks, onEditTask }) {
  const firstScheduled = tasks.find((task) => task.exp_end_date)?.exp_end_date;
  const [month, setMonth] = useState(() => firstScheduled ? parseISO(firstScheduled) : new Date());
  const days = useMemo(() => eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  }), [month]);
  const scheduled = useMemo(() => tasks.filter((task) => task.exp_end_date), [tasks]);
  const unscheduled = tasks.filter((task) => !task.exp_end_date);

  return (
    <div className="space-y-4">
      <section className="surface-card overflow-hidden">
        <header className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-display text-base font-bold text-slate-800">{format(month, "MMMM yyyy")}</p><p className="mt-0.5 text-xs text-slate-400">Tasks are shown by expected end date</p></div>
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => setMonth((value) => subMonths(value, 1))} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600" aria-label="Previous month"><ChevronLeft size={15} /></button>
            <button type="button" onClick={() => setMonth(new Date())} className="h-8 rounded-lg px-3 text-xs font-bold text-slate-600 hover:bg-white hover:text-indigo-600">Today</button>
            <button type="button" onClick={() => setMonth((value) => addMonths(value, 1))} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600" aria-label="Next month"><ChevronRight size={15} /></button>
          </div>
        </header>

        <div className="overflow-x-auto">
        <div className="min-w-[760px]">
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <div key={day} className="px-2 py-2.5 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">{day}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const dayTasks = scheduled.filter((task) => isSameDay(parseISO(task.exp_end_date), day));
            return (
              <div key={day.toISOString()} className={cn("min-h-28 border-b border-r border-slate-100 p-1.5 last:border-r-0 sm:min-h-32 sm:p-2", !isSameMonth(day, month) && "bg-slate-50/60")}>
                <div className={cn("mb-1.5 flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-semibold", isToday(day) ? "bg-indigo-600 text-white shadow-sm" : isSameMonth(day, month) ? "text-slate-600" : "text-slate-300")}>{format(day, "d")}</div>
                <div className="space-y-1">
                  {dayTasks.slice(0, 3).map((task) => <button key={task.name} type="button" onClick={() => onEditTask(task)} title={task.subject} className={cn("block w-full truncate rounded-md border px-1.5 py-1 text-left text-[9px] font-semibold sm:text-[10px]", task.status === "Completed" ? "border-emerald-200 bg-emerald-50 text-emerald-700 line-through" : Number(task.is_milestone) ? "border-violet-300 bg-violet-100 text-violet-700 ring-1 ring-violet-200" : isPast(day) && !isToday(day) ? "border-rose-200 bg-rose-50 text-rose-700" : PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.Low)}>{Number(task.is_milestone) ? "◆ " : ""}{task.subject}</button>)}
                  {dayTasks.length > 3 && <p className="px-1 text-[9px] font-bold text-slate-400">+{dayTasks.length - 3} more</p>}
                </div>
              </div>
            );
          })}
        </div>
        </div>
        </div>
      </section>

      {unscheduled.length > 0 && <section className="surface-card p-4"><div className="flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" /><p className="text-sm font-bold text-slate-700">Unscheduled tasks</p><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">{unscheduled.length}</span></div><div className="mt-3 flex flex-wrap gap-2">{unscheduled.map((task) => <button key={task.name} type="button" onClick={() => onEditTask(task)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">{task.subject}</button>)}</div></section>}
    </div>
  );
}
