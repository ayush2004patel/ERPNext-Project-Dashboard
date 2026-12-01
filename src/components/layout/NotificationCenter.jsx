import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Bell, CalendarClock, Check, ChevronRight, Inbox, Loader2, MessageSquare, UserX, X } from "lucide-react";
import { isPast, isToday, isValid, parseISO } from "date-fns";
import { useTasks } from "@/hooks/useTasks";
import { getTaskAssignees } from "@/lib/assignments";
import { cn } from "@/lib/utils";
import { useConnectionStatus, useMarkNotificationsRead, useNotifications } from "@/hooks/useSystem";

function buildAlerts(tasks) {
  const alerts = [];
  tasks.forEach((task) => {
    if (["Completed", "Cancelled"].includes(task.status)) return;
    const dueDate = task.exp_end_date ? parseISO(task.exp_end_date) : null;
    if (dueDate && isValid(dueDate) && isToday(dueDate)) alerts.push({ id: `today-${task.name}`, task, type: "today", title: "Due today", message: task.subject });
    else if (dueDate && isValid(dueDate) && isPast(dueDate)) alerts.push({ id: `overdue-${task.name}`, task, type: "overdue", title: "Overdue task", message: task.subject });
    if (["Urgent", "High"].includes(task.priority) && getTaskAssignees(task).length === 0) alerts.push({ id: `unassigned-${task.name}`, task, type: "unassigned", title: `${task.priority} task is unassigned`, message: task.subject });
  });
  const order = { overdue: 0, today: 1, unassigned: 2 };
  return alerts.sort((a, b) => order[a.type] - order[b.type]);
}

const STYLES = {
  overdue: { icon: AlertTriangle, color: "bg-rose-50 text-rose-600" },
  today: { icon: CalendarClock, color: "bg-amber-50 text-amber-600" },
  unassigned: { icon: UserX, color: "bg-violet-50 text-violet-600" },
};

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState([]);
  const navigate = useNavigate();
  const connection = useConnectionStatus();
  const tasksQuery = useTasks({ limit: 500 }, { enabled: Boolean(connection.data?.authenticated) });
  const notificationsQuery = useNotifications(connection.data?.user);
  const markRead = useMarkNotificationsRead(connection.data?.user);
  const alerts = useMemo(() => buildAlerts(tasksQuery.data?.data ?? []).filter((alert) => !dismissed.includes(alert.id)), [dismissed, tasksQuery.data]);
  const notifications = notificationsQuery.data ?? [];
  const unread = notifications.filter((item) => !Number(item.read));
  const count = alerts.length + unread.length;

  function openAlert(alert) {
    setOpen(false);
    navigate(alert.task.project ? `/projects/${encodeURIComponent(alert.task.project)}` : "/my-tasks");
  }

  function openNotification(item) {
    if (!Number(item.read)) markRead.mutate([item.name]);
    setOpen(false);
    if (item.document_type === "Project" && item.document_name) navigate(`/projects/${encodeURIComponent(item.document_name)}`);
    else if (item.document_type === "Task") navigate("/my-tasks");
    else navigate("/");
  }

  return <div className="relative">
    <button type="button" onClick={() => setOpen((value) => !value)} aria-label="Notifications" aria-expanded={open} className={cn("relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600", "focus-ring")}><Bell size={16} />{count > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[8px] font-bold text-white ring-2 ring-white">{count > 9 ? "9+" : count}</span>}</button>
    {open && <><button type="button" aria-label="Close alerts" onClick={() => setOpen(false)} className="fixed inset-0 z-40" /><section className="fixed right-3 top-[4.5rem] z-50 w-[calc(100%-1.5rem)] max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/15 sm:absolute sm:right-0 sm:top-12 sm:w-96">
      <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5"><div><p className="text-sm font-bold text-slate-800">Notifications</p><p className="mt-0.5 text-[10px] text-slate-400">ERPNext inbox and delivery risks</p></div><button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={14} /></button></header>
      <div className="max-h-[420px] overflow-y-auto p-2">
        {tasksQuery.isPending || notificationsQuery.isPending ? <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400"><Loader2 size={14} className="animate-spin" /> Checking ERPNext…</div> : tasksQuery.isError && notificationsQuery.isError ? <div className="p-7 text-center"><p className="text-sm font-semibold text-rose-600">Notifications could not load</p><p className="mt-1 text-xs text-slate-400">Check your ERPNext connection.</p></div> : <>{notifications.length > 0 && <><div className="px-2 pb-1 pt-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">ERPNext inbox</div>{notifications.slice(0, 12).map((item) => <button key={item.name} type="button" onClick={() => openNotification(item)} className={cn("flex w-full items-start gap-3 rounded-xl p-2.5 text-left hover:bg-indigo-50", !Number(item.read) && "bg-indigo-50/50")}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">{item.type === "Mention" ? <MessageSquare size={14} /> : <Inbox size={14} />}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-700">{item.subject || item.type || "ERPNext notification"}</span><span className="mt-0.5 block truncate text-[10px] text-slate-400">{item.document_type || "ERPNext"}{item.document_name ? ` · ${item.document_name}` : ""}</span></span>{!Number(item.read) && <span className="mt-2 h-2 w-2 rounded-full bg-indigo-500" />}</button>)}</>}{alerts.length > 0 && <><div className="mt-2 border-t border-slate-100 px-2 pb-1 pt-3 text-[9px] font-bold uppercase tracking-wider text-slate-400">Work alerts</div>{alerts.map((alert) => { const style = STYLES[alert.type]; const Icon = style.icon; return <div key={alert.id} className="group flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50"><button type="button" onClick={() => openAlert(alert)} className="flex min-w-0 flex-1 items-start gap-3 text-left"><span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", style.color)}><Icon size={15} /></span><span className="min-w-0 flex-1"><span className="block text-xs font-bold text-slate-700">{alert.title}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{alert.message}</span><span className="mt-1 block truncate text-[9px] font-medium text-slate-400">{alert.task.project || "No project"} · {alert.task.priority || "No priority"}</span></span><ChevronRight size={13} className="mt-2 text-slate-300" /></button><button type="button" onClick={() => setDismissed((current) => [...current, alert.id])} className="mt-1 rounded-lg p-1 text-slate-300 opacity-0 hover:bg-emerald-50 hover:text-emerald-600 group-hover:opacity-100" aria-label="Dismiss alert"><Check size={13} /></button></div>; })}</>}{!notifications.length && !alerts.length && <div className="flex flex-col items-center py-12 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><Check size={18} /></span><p className="mt-3 text-sm font-bold text-slate-700">All clear</p><p className="mt-1 text-xs text-slate-400">No unread notifications or urgent alerts.</p></div>}</>}
      </div>
      {count > 0 && <footer className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5"><button type="button" onClick={() => { setDismissed((current) => [...current, ...alerts.map((alert) => alert.id)]); if (unread.length) markRead.mutate(unread.map((item) => item.name)); }} disabled={markRead.isPending} className="text-[10px] font-bold text-slate-500 hover:text-indigo-600 disabled:opacity-50">Mark all as seen</button></footer>}
    </section></>}
  </div>;
}
