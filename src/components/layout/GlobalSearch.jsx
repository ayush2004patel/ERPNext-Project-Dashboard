import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronRight, Command, FileCheck2, FolderKanban, Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProjects } from "@/hooks/useProjects";
import { useTasks } from "@/hooks/useTasks";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import ErrorState from "@/components/feedback/ErrorState";

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const projectsQuery = useProjects({ limit: 200 }, { enabled: open });
  const tasksQuery = useTasks({ limit: 500 }, { enabled: open });
  const normalized = query.trim().toLowerCase();
  const projects = (projectsQuery.data?.data ?? []).filter((project) => !normalized || project.project_name?.toLowerCase().includes(normalized) || project.name?.toLowerCase().includes(normalized)).slice(0, 5);
  const tasks = (tasksQuery.data?.data ?? []).filter((task) => !normalized || task.subject?.toLowerCase().includes(normalized) || task.name?.toLowerCase().includes(normalized) || task.project?.toLowerCase().includes(normalized)).slice(0, 7);
  const loading = projectsQuery.isPending || tasksQuery.isPending;
  const close = () => { setOpen(false); setQuery(""); };
  const dialogRef = useDialogFocus(open, close);
  const openResult = (path) => { close(); navigate(path); };

  useEffect(() => {
    const handleKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(true); requestAnimationFrame(() => inputRef.current?.focus()); }
      if (event.key === "Escape") { setOpen(false); setQuery(""); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return <div className="relative hidden sm:block">
    <button type="button" onClick={() => setOpen(true)} className="flex h-10 w-56 items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 text-sm text-slate-400 transition hover:border-indigo-200 hover:bg-white lg:w-72"><Search size={15} /><span className="truncate">Search workspace</span><span className="ml-auto flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400"><Command size={9} />K</span></button>
    <AnimatePresence>{open && <><motion.button type="button" aria-label="Close search" className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} /><motion.div ref={dialogRef} tabIndex="-1" role="dialog" aria-modal="true" aria-label="Search projects and tasks" initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} className="fixed left-1/2 top-24 z-50 w-[min(92vw,600px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/15">
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3"><Search size={18} className="text-indigo-500" /><input ref={inputRef} autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects and tasks…" className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />{query && <button type="button" onClick={() => setQuery("")}><X size={15} className="text-slate-400" /></button>}</div>
      <div className="max-h-[min(65vh,520px)] overflow-y-auto p-2">{loading ? <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-400"><Loader2 size={16} className="animate-spin" /> Searching ERPNext…</div> : projectsQuery.isError || tasksQuery.isError ? <ErrorState compact error={projectsQuery.error || tasksQuery.error} title="Search data could not be loaded" onRetry={() => { projectsQuery.refetch(); tasksQuery.refetch(); }} retrying={projectsQuery.isFetching || tasksQuery.isFetching} className="m-2" /> : <>
        <div className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Projects · {projects.length}</div>
        {projects.map((project) => <button key={project.name} type="button" onClick={() => openResult(`/projects/${encodeURIComponent(project.name)}`)} className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-indigo-50"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-white"><FolderKanban size={15} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-700 group-hover:text-indigo-700">{project.project_name || project.name}</span><span className="block truncate text-[10px] text-slate-400">{project.status || "Project"} · {project.company || project.name}</span></span><ChevronRight size={14} className="text-slate-300" /></button>)}
        {!projects.length && <p className="px-3 py-3 text-xs text-slate-400">No matching projects</p>}
        <div className="mt-2 border-t border-slate-100 px-2 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Tasks · {tasks.length}</div>
        {tasks.map((task) => <button key={task.name} type="button" onClick={() => openResult(task.project ? `/projects/${encodeURIComponent(task.project)}` : "/my-tasks")} className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-violet-50"><span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", task.status === "Completed" ? "bg-emerald-50 text-emerald-600" : "bg-violet-50 text-violet-600")}>{task.status === "Completed" ? <CheckCircle2 size={15} /> : <FileCheck2 size={15} />}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-700 group-hover:text-violet-700">{task.subject}</span><span className="block truncate text-[10px] text-slate-400">{task.project || "No project"} · {task.status || "Open"}</span></span><ChevronRight size={14} className="text-slate-300" /></button>)}
        {!tasks.length && <p className="px-3 py-3 text-xs text-slate-400">No matching tasks</p>}
      </>}</div>
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[10px] text-slate-400"><span>Live ERPNext workspace results</span><span>Esc to close</span></div>
    </motion.div></>}</AnimatePresence>
  </div>;
}
