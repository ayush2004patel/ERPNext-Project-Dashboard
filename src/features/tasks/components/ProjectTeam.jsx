import { isPast, isToday, isValid, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { AlertTriangle, CircleUserRound, ListChecks, Loader2, Mail, Paperclip, Plus, Trash2, Users } from "lucide-react";
import { getAssigneeDisplayName, getTaskAssignees } from "@/lib/assignments";
import { useProjectMemberMetadata, useProjectPermissions, useUpdateProject } from "@/hooks/useProjects";
import { useAssignableUsers } from "@/hooks/useSystem";
import { useToast } from "@/hooks/useToast";

function initials(value = "") {
  return getAssigneeDisplayName(value).split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function isOverdue(task) {
  if (!task.exp_end_date || ["Completed", "Cancelled"].includes(task.status)) return false;
  const date = parseISO(task.exp_end_date);
  return isValid(date) && isPast(date) && !isToday(date);
}

export default function ProjectTeam({ project, tasks, onEditTask }) {
  const projectUsers = useMemo(() => Array.isArray(project?.users) ? project.users : [], [project]);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const usersQuery = useAssignableUsers();
  const permissionsQuery = useProjectPermissions(project?.name);
  const memberMetadataQuery = useProjectMemberMetadata();
  const updateProject = useUpdateProject();
  const toast = useToast();
  const canManageMembers = !permissionsQuery.data || Boolean(permissionsQuery.data.write);
  const roleMetadata = memberMetadataQuery.data;
  const availableUsers = useMemo(() => {
    const memberIds = new Set(projectUsers.map((entry) => entry.user || entry.email));
    return (usersQuery.data ?? []).filter((user) => !memberIds.has(user.name));
  }, [projectUsers, usersQuery.data]);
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

  function saveMembers(users, successMessage) {
    if (!project?.name || !canManageMembers) return;
    updateProject.mutate({ projectId: project.name, payload: { users } }, {
      onSuccess: () => toast.success("Project team updated", successMessage),
      onError: (error) => toast.error("Team could not be updated", error?.message ?? "Check your ERPNext permissions and try again."),
    });
  }

  function addMember() {
    const user = (usersQuery.data ?? []).find((entry) => entry.name === selectedUser);
    if (!user) return;
    const roleValue = roleMetadata?.roleField && selectedRole ? { [roleMetadata.roleField]: selectedRole } : {};
    saveMembers([...projectUsers, { user: user.name, email: user.name, full_name: user.full_name, view_attachments: 1, ...roleValue }], `${user.full_name || user.name} was added in ERPNext.`);
    setSelectedUser("");
    setSelectedRole("");
  }

  function removeMember(userId) {
    saveMembers(projectUsers.filter((entry) => (entry.user || entry.email) !== userId), `${getAssigneeDisplayName(userId)} was removed from the project.`);
  }

  function toggleAttachmentAccess(userId) {
    const users = projectUsers.map((entry) => (entry.user || entry.email) === userId
      ? { ...entry, view_attachments: Number(entry.view_attachments) ? 0 : 1 }
      : entry);
    saveMembers(users, "Member access was updated in ERPNext.");
  }

  function changeMemberRole(userId, value) {
    if (!roleMetadata?.roleField) return;
    saveMembers(projectUsers.map((entry) => (entry.user || entry.email) === userId ? { ...entry, [roleMetadata.roleField]: value } : entry), "The project role was updated in ERPNext.");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-4 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Users size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{members.length}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Contributors</p></div></div>
        <div className="surface-card flex items-center gap-4 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ListChecks size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{assignedCount}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned tasks</p></div></div>
        <div className="surface-card flex items-center gap-4 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CircleUserRound size={17} /></span><div><p className="font-display text-xl font-bold text-slate-900">{unassigned.length}</p><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Unassigned</p></div></div>
      </div>

      <section className="surface-card overflow-hidden">
        <header className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-sm font-bold text-slate-800">ERPNext project members</h2><p className="mt-1 text-xs text-slate-400">Membership and file access are saved directly on the Project document.</p></div>
          {canManageMembers ? <div className="flex min-w-0 flex-wrap gap-2 sm:w-[34rem] sm:flex-nowrap">
            <select value={selectedUser} onChange={(event) => setSelectedUser(event.target.value)} disabled={usersQuery.isPending || updateProject.isPending} className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500/20">
              <option value="">{usersQuery.isPending ? "Loading users…" : "Select an ERPNext user"}</option>
              {availableUsers.map((user) => <option key={user.name} value={user.name}>{user.full_name || user.name} ({user.name})</option>)}
            </select>
            {roleMetadata?.roleField && (roleMetadata.roleOptions.length ? <select value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)} className="h-10 min-w-36 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-600"><option value="">{roleMetadata.roleLabel}</option>{roleMetadata.roleOptions.map((role) => <option key={role}>{role}</option>)}</select> : <input value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)} placeholder={roleMetadata.roleLabel} className="h-10 min-w-36 rounded-xl border border-slate-200 px-3 text-xs" />)}
            <button type="button" onClick={addMember} disabled={!selectedUser || updateProject.isPending} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 text-xs font-bold text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40">{updateProject.isPending ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} Add</button>
          </div> : <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">Read only</span>}
        </header>
        {usersQuery.isError && <p className="border-b border-amber-100 bg-amber-50 px-5 py-3 text-xs text-amber-700">ERPNext did not allow access to the User list. Existing project members are still shown below.</p>}
        {!memberMetadataQuery.isPending && !roleMetadata?.roleField && <p className="border-b border-indigo-100 bg-indigo-50/60 px-5 py-3 text-xs text-indigo-700">Standard ERPNext Project User records do not include a per-project role. Add a custom role/designation field to Project User if this workspace should manage roles.</p>}
        {projectUsers.length ? <div className="divide-y divide-slate-100">
          {projectUsers.map((entry) => {
            const id = entry.user || entry.email || entry.name;
            return <div key={id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[10px] font-bold text-indigo-600">{initials(entry.full_name || id)}</span>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-700">{entry.full_name || getAssigneeDisplayName(id)}</p><p className="truncate text-[10px] text-slate-400">{id}</p></div>
              {roleMetadata?.roleField && (roleMetadata.roleOptions.length ? <select value={entry[roleMetadata.roleField] || ""} onChange={(event) => changeMemberRole(id, event.target.value)} disabled={!canManageMembers || updateProject.isPending} aria-label={`${roleMetadata.roleLabel} for ${entry.full_name || id}`} className="h-9 min-w-36 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600"><option value="">No role</option>{roleMetadata.roleOptions.map((role) => <option key={role}>{role}</option>)}</select> : <input key={`${id}-${entry[roleMetadata.roleField] || ""}`} defaultValue={entry[roleMetadata.roleField] || ""} onBlur={(event) => { if (event.target.value !== (entry[roleMetadata.roleField] || "")) changeMemberRole(id, event.target.value); }} disabled={!canManageMembers || updateProject.isPending} aria-label={`${roleMetadata.roleLabel} for ${entry.full_name || id}`} className="h-9 min-w-36 rounded-lg border border-slate-200 px-2 text-xs" />)}
              <label className={`flex items-center gap-2 text-xs font-semibold ${canManageMembers ? "cursor-pointer text-slate-500" : "text-slate-400"}`}><input type="checkbox" checked={Boolean(Number(entry.view_attachments))} disabled={!canManageMembers || updateProject.isPending} onChange={() => toggleAttachmentAccess(id)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" /><Paperclip size={12} /> View attachments</label>
              {canManageMembers && <button type="button" onClick={() => removeMember(id)} disabled={updateProject.isPending} aria-label={`Remove ${entry.full_name || id}`} className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[10px] font-bold uppercase tracking-wider text-rose-500 hover:bg-rose-50 disabled:opacity-40"><Trash2 size={12} /> Remove</button>}
            </div>;
          })}
        </div> : <p className="px-5 py-8 text-center text-xs text-slate-400">No users are explicitly added to this ERPNext project yet.</p>}
      </section>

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
