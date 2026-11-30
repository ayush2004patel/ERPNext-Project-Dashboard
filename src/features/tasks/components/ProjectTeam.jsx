import { isPast, isToday, isValid, parseISO } from "date-fns";
import { AlertTriangle, CircleUserRound, ListChecks, Mail, Users } from "lucide-react";
import { getAssigneeDisplayName, getTaskAssignees } from "@/lib/assignments";

function initials(value = "") {
  return getAssigneeDisplayName(value).split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function isOverdue(task) {
  if (!task.exp_end_date || ["Completed", "Cancelled"].includes(task.status)) return false;
  const date = parseISO(task.exp_end_date);
  return isValid(date) && isPast(date) && !isToday(date);
}

export default function ProjectTeam({ project, tasks, onEditTask }) {
  const projectUsers = Array.isArray(project?.users) ? project.users : [];
  const people = new Map();

  projectUsers.forEach((entry) => {
    const id = entry.user || entry.email || entry.name;
    if (id) people.set(id, { id, name: entry.full_name || getAssigneeDisplayName(id), source: "Project member", tasks: [] });
  });
  tasks.forEach((task) => getTaskAssignees(task).forEach((id) => {
    if (!people.has(id)) people.set(id, { id, name: getAssigneeDisplayName(id), source: "Task assignee", tasks: [] });
    people.get(id).tasks.push(task);
  }));

  const members = [...people.values()].sort((a, b) => b.tasks.length - a.tasks.length || a.name.localeCompare(b.name));
  const assignedCount = tasks.filter((task) => getTaskAssignees(task).length > 0).length;
  const unassigned = tasks.filter((task) => getTaskAssignees(task).length === 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-4 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Users size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{members.length}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Contributors</p></div></div>
        <div className="surface-card flex items-center gap-4 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ListChecks size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{assignedCount}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned tasks</p></div></div>
        <div className="surface-card flex items-center gap-4 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CircleUserRound size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{unassigned.length}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Unassigned</p></div></div>
      </div>

      {members.length ? <div className="grid gap-4 lg:grid-cols-2">
        {members.map((member) => {
          const active = member.tasks.filter((task) => !["Completed", "Cancelled"].includes(task.status));
          const completed = member.tasks.filter((task) => task.status === "Completed");
          const overdue = member.tasks.filter(isOverdue);
          return <section key={member.id} className="surface-card overflow-hidden">
            <header className="flex items-center gap-3 border-b border-slate-100 p-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">{initials(member.name)}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{member.name}</p><p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-slate-400"><Mail size={10} />{member.id}</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">{member.source}</span></header>
            <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50/60"><div className="p-3 text-center"><p className="text-sm font-bold text-slate-800">{active.length}</p><p className="text-[9px] uppercase tracking-wider text-slate-400">Active</p></div><div className="border-x border-slate-100 p-3 text-center"><p className="text-sm font-bold text-emerald-600">{completed.length}</p><p className="text-[9px] uppercase tracking-wider text-slate-400">Done</p></div><div className="p-3 text-center"><p className="text-sm font-bold text-rose-600">{overdue.length}</p><p className="text-[9px] uppercase tracking-wider text-slate-400">Overdue</p></div></div>
            <div className="p-3">{active.length ? active.slice(0, 4).map((task) => <button key={task.name} type="button" onClick={() => onEditTask(task)} className="group flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-slate-50"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isOverdue(task) ? "bg-rose-500" : "bg-indigo-400"}`} /><span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-600 group-hover:text-indigo-700">{task.subject}</span><span className="text-[10px] text-slate-400">{Number(task.progress) || 0}%</span></button>) : <p className="py-4 text-center text-xs text-slate-400">No active assigned tasks</p>}</div>
          </section>;
        })}
      </div> : <div className="surface-card flex min-h-64 flex-col items-center justify-center p-8 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Users size={20} /></span><p className="mt-3 text-sm font-bold text-slate-700">No team assignments yet</p><p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">Assign ERPNext users from a task drawer. Contributors and their workload will appear here automatically.</p></div>}

      {unassigned.length > 0 && <section className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5"><div className="flex items-center gap-2 text-sm font-bold text-amber-800"><AlertTriangle size={15} /> Unassigned work</div><div className="mt-3 flex flex-wrap gap-2">{unassigned.slice(0, 8).map((task) => <button key={task.name} type="button" onClick={() => onEditTask(task)} className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-amber-100 hover:text-amber-700">{task.subject}</button>)}</div></section>}
    </div>
  );
}
