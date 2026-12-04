import { useMemo, useState } from "react";
import { Check, CheckCircle2, Link2, Loader2, Save, Search, ShieldAlert } from "lucide-react";
import { useTask, useTasks, useUpdateTask } from "@/hooks/useTasks";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/lib/utils";
import ErrorState from "@/components/feedback/ErrorState";

export default function TaskDependenciesPanel({ taskId, projectId }) {
  const [selection, setSelection] = useState(null);
  const [search, setSearch] = useState("");
  const detailQuery = useTask(taskId, { refetchInterval: 10_000, refetchOnMount: "always" });
  const tasksQuery = useTasks({ projectId, limit: 500 }, { enabled: Boolean(projectId) });
  const updateTask = useUpdateTask();
  const toast = useToast();
  const current = useMemo(() => (detailQuery.data?.depends_on ?? []).map((row) => row.task).filter(Boolean), [detailQuery.data]);
  const selected = selection ?? current;
  const candidates = useMemo(() => (tasksQuery.data?.data ?? []).filter((task) => task.name !== taskId && (!search.trim() || task.subject?.toLowerCase().includes(search.toLowerCase()) || task.name?.toLowerCase().includes(search.toLowerCase()))), [search, taskId, tasksQuery.data]);
  const unresolved = (tasksQuery.data?.data ?? []).filter((task) => selected.includes(task.name) && !["Completed", "Cancelled"].includes(task.status));
  const changed = selected.length !== current.length || selected.some((id) => !current.includes(id));

  function toggle(id) {
    setSelection((value) => {
      const active = value ?? current;
      return active.includes(id) ? active.filter((item) => item !== id) : [...active, id];
    });
  }

  function save() {
    updateTask.mutate({ taskId, payload: { depends_on: selected.map((task) => ({ task })) } }, {
      onSuccess: () => {
        setSelection(null);
        toast.success("Dependencies updated", "Task prerequisites were saved to ERPNext.");
      },
      onError: (error) => toast.error("Dependencies could not be saved", error?.message ?? "Check your ERPNext permissions."),
    });
  }

  return <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
    <div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><Link2 size={14} className="text-violet-500" /><p className="text-xs font-bold uppercase tracking-wider text-slate-600">Dependencies</p></div><p className="mt-1 text-[10px] text-slate-400">Tasks that must finish before this work can proceed.</p></div>{selected.length > 0 && <span className={cn("rounded-full px-2 py-1 text-[9px] font-bold", unresolved.length ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700")}>{unresolved.length ? `${unresolved.length} blocking` : "All clear"}</span>}</div>
    {detailQuery.isPending || tasksQuery.isPending ? <div className="flex items-center gap-2 py-6 text-xs text-slate-400"><Loader2 size={13} className="animate-spin" /> Loading ERPNext dependencies…</div> : detailQuery.isError || tasksQuery.isError ? <ErrorState compact error={detailQuery.error || tasksQuery.error} title="Dependencies could not be loaded" onRetry={() => { detailQuery.refetch(); tasksQuery.refetch(); }} retrying={detailQuery.isFetching || tasksQuery.isFetching} className="mt-3" /> : <>
      {unresolved.length > 0 && <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-3"><div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700"><ShieldAlert size={12} /> Unresolved blockers</div><div className="mt-2 space-y-1">{unresolved.map((task) => <p key={task.name} className="truncate text-xs font-semibold text-amber-800">{task.subject} · {task.status}</p>)}</div></div>}
      <div className="relative mt-3"><Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a task prerequisite…" className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-500/10" /></div>
      <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5">{candidates.length ? candidates.map((task) => { const active = selected.includes(task.name); const complete = ["Completed", "Cancelled"].includes(task.status); return <button key={task.name} type="button" onClick={() => toggle(task.name)} className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50", active && "bg-violet-50")}><span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border", active ? "border-violet-500 bg-violet-500 text-white" : "border-slate-300 text-transparent")}><Check size={11} /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-slate-700">{task.subject}</span><span className="block truncate text-[9px] text-slate-400">{task.name} · {task.status}</span></span>{complete && <CheckCircle2 size={13} className="text-emerald-500" />}</button>; }) : <p className="px-3 py-5 text-center text-xs text-slate-400">No matching project tasks.</p>}</div>
      <div className="mt-3 flex items-center justify-between"><p className="text-[10px] text-slate-400">{selected.length} prerequisite{selected.length === 1 ? "" : "s"} selected</p><button type="button" onClick={save} disabled={!changed || updateTask.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">{updateTask.isPending ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />} Save dependencies</button></div>
    </>}
  </section>;
}
