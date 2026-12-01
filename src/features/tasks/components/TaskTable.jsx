import { AlertCircle, Calendar, Flag, Pencil, Trash2, UserRound } from "lucide-react";
import { format, isPast, isToday, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { getPrimaryAssignee } from "@/lib/assignments";

const STATUS_STYLES = {
  Open: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  Working: "bg-amber-50 text-amber-700 ring-amber-200/70",
  "Pending Review": "bg-violet-50 text-violet-700 ring-violet-200/70",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const PRIORITY_DOTS = {
  Urgent: "bg-rose-500",
  High: "bg-orange-500",
  Medium: "bg-amber-400",
  Low: "bg-slate-300",
};

function DueDate({ task }) {
  if (!task.exp_end_date) return <span className="text-slate-300">No date</span>;
  const date = parseISO(task.exp_end_date);
  const overdue = isPast(date) && !isToday(date) && task.status !== "Completed";
  const today = isToday(date);

  return (
    <span className={cn("inline-flex items-center gap-1.5", overdue ? "font-semibold text-rose-600" : today ? "font-semibold text-amber-600" : "text-slate-500")}>
      {overdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
      {today ? "Today" : format(date, "MMM d, yyyy")}
    </span>
  );
}

export default function TaskTable({ tasks, onEdit, onDelete }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="divide-y divide-slate-100 md:hidden">
        {tasks.map((task) => {
          const progress = Math.min(100, Math.max(0, Number(task.progress) || 0));
          const assignee = getPrimaryAssignee(task);
          return <article key={task.name} className="p-4">
            <button type="button" onClick={() => onEdit(task)} className="w-full text-left"><span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">{Boolean(Number(task.is_milestone)) && <Flag size={12} className="shrink-0 text-violet-500" />}{task.subject}</span><span className="mt-1 block font-mono text-[10px] text-slate-400">{task.name}</span></button>
            <div className="mt-3 flex flex-wrap items-center gap-2"><span className={cn("inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1", STATUS_STYLES[task.status] ?? STATUS_STYLES.Open)}>{task.status || "Open"}</span><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600"><span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_DOTS[task.priority] ?? PRIORITY_DOTS.Low)} />{task.priority || "Low"}</span><span className="ml-auto text-xs"><DueDate task={task} /></span></div>
            <div className="mt-4 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${progress}%` }} /></div><span className="text-xs font-semibold text-slate-500">{progress}%</span></div>
            <div className="mt-3 flex items-center"><span className="inline-flex min-w-0 flex-1 items-center gap-1.5 truncate text-xs text-slate-500"><UserRound size={13} className="shrink-0" />{assignee || "Unassigned"}</span><button type="button" onClick={() => onEdit(task)} className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" aria-label={`Edit ${task.subject}`}><Pencil size={14} /></button>{onDelete && <button type="button" onClick={() => onDelete(task)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${task.subject}`}><Trash2 size={14} /></button>}</div>
          </article>;
        })}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <tr>
              <th className="px-5 py-3.5">Task</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Progress</th>
              <th className="px-4 py-3.5">Due date</th>
              <th className="px-4 py-3.5">Assignee</th>
              {onDelete && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const progress = Math.min(100, Math.max(0, Number(task.progress) || 0));
              const assignee = getPrimaryAssignee(task);
              return (
                <tr key={task.name} onDoubleClick={() => onEdit(task)} className="group transition-colors hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <button type="button" onClick={() => onEdit(task)} className="max-w-xs text-left">
                      <span className="flex items-center gap-1.5 truncate text-sm font-bold text-slate-800 transition-colors group-hover:text-indigo-700">{Boolean(Number(task.is_milestone)) && <Flag size={12} className="shrink-0 text-violet-500" />}{task.subject}</span>
                      <span className="mt-0.5 block font-mono text-[10px] text-slate-400">{task.name}</span>
                    </button>
                  </td>
                  <td className="px-4 py-4"><span className={cn("inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1", STATUS_STYLES[task.status] ?? STATUS_STYLES.Open)}>{task.status || "Open"}</span></td>
                  <td className="px-4 py-4"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600"><span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_DOTS[task.priority] ?? PRIORITY_DOTS.Low)} />{task.priority || "Low"}</span></td>
                  <td className="px-4 py-4"><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${progress}%` }} /></div><span className="w-8 text-right text-xs font-semibold text-slate-500">{progress}%</span></div></td>
                  <td className="px-4 py-4 text-xs"><DueDate task={task} /></td>
                  <td className="px-4 py-4"><span className="inline-flex max-w-40 items-center gap-1.5 truncate text-xs text-slate-500"><UserRound size={13} className="shrink-0 text-slate-400" />{assignee || "Unassigned"}</span></td>
                  {onDelete && <td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => onEdit(task)} className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" aria-label={`Edit ${task.subject}`}><Pencil size={14} /></button><button type="button" onClick={() => onDelete(task)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${task.subject}`}><Trash2 size={14} /></button></div></td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-[10px] font-medium text-slate-400"><span className="hidden md:inline">Double-click a row to edit · </span>{tasks.length} task{tasks.length === 1 ? "" : "s"}</div>
    </div>
  );
}
