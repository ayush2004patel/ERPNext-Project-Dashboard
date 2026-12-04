import { useState, useMemo, useCallback, useDeferredValue } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  X,
  FolderOpen,
  AlertTriangle,
  Loader2,
  ChevronDown,
  Grid3X3,
  Rows3,
  FolderCheck,
  Clock3,
  TrendingUp,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProjects }      from "@/hooks/useProjects";
import { useDeleteProject } from "@/hooks/useProjects";
import { useProjectPermissions } from "@/hooks/useProjects";
import { useToast } from "@/hooks/useToast";
import ProjectCard      from "./components/ProjectCard";
import ProjectFormModal from "./components/ProjectFormModal";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import ErrorState from "@/components/feedback/ErrorState";

// ─── Status options ────────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "",           label: "All Statuses" },
  { value: "Open",       label: "Open"         },
  { value: "Completed",  label: "Completed"    },
  { value: "Cancelled",  label: "Cancelled"    },
];
const PAGE_SIZE = 24;

// ─── Skeleton grid ─────────────────────────────────────────────────────────────
function ProjectCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded-full bg-slate-200" />
          <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" />
        </div>
        <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between">
          <div className="h-3 w-12 animate-pulse rounded-full bg-slate-100" />
          <div className="h-3 w-8 animate-pulse rounded-full bg-slate-100" />
        </div>
        <div className="h-1.5 w-full animate-pulse rounded-full bg-slate-100" />
      </div>
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 animate-pulse rounded-full bg-slate-100" />
        <div className="h-6 w-6 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

function PortfolioMetric({ icon: MetricIcon, label, value, helper, color }) {
  return (
    <div className="surface-card flex items-center gap-4 p-4">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", color)}>
        <MetricIcon size={17} />
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
        <div className="mt-0.5 flex items-baseline gap-2"><span className="font-display text-xl font-bold text-slate-900">{value}</span><span className="text-[10px] text-slate-400">{helper}</span></div>
      </div>
    </div>
  );
}

function ProjectTable({ projects, onEdit, onDelete }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <tr><th className="px-5 py-3.5">Project</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5">Progress</th><th className="px-4 py-3.5">Due date</th><th className="px-4 py-3.5">Company</th><th className="px-5 py-3.5 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.map((project) => {
              const progress = Math.round(project.percent_complete ?? 0);
              return (
                <tr key={project.name} className="group hover:bg-slate-50/70">
                  <td className="px-5 py-4"><Link to={`/projects/${encodeURIComponent(project.name)}`} className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><FolderOpen size={15} /></span><span><span className="block max-w-64 truncate text-sm font-bold text-slate-800 group-hover:text-indigo-700">{project.project_name || project.name}</span><span className="block text-[10px] text-slate-400">{project.name}</span></span></Link></td>
                  <td className="px-4 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{project.status || "Unknown"}</span></td>
                  <td className="px-4 py-4"><div className="flex items-center gap-2"><div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${progress}%` }} /></div><span className="text-xs font-semibold text-slate-500">{progress}%</span></div></td>
                  <td className="px-4 py-4 text-xs text-slate-500">{project.expected_end_date || "No date"}</td>
                  <td className="max-w-40 truncate px-4 py-4 text-xs text-slate-500">{project.company || "—"}</td>
                  <td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => onEdit(project)} className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600" aria-label="Edit project"><Pencil size={14} /></button><button type="button" onClick={() => onDelete(project)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete project"><Trash2 size={14} /></button></div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
function EmptyState({ filtered, onReset, onCreate }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="col-span-full flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-white py-20 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
        <FolderOpen size={24} className="text-slate-400" />
      </div>
      <div>
        <p className="font-display text-sm font-semibold text-slate-700">
          {filtered ? "No matching projects" : "No projects yet"}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {filtered
            ? "Try adjusting your search or filter."
            : "Create your first project to get started."}
        </p>
      </div>
      {filtered ? (
        <button
          onClick={onReset}
          className="text-xs font-medium text-indigo-500 hover:text-indigo-600"
        >
          Clear filters
        </button>
      ) : (
        <button
          onClick={onCreate}
          className={cn(
            "flex items-center gap-1.5 rounded-lg bg-indigo-500 px-4 py-2",
            "text-xs font-semibold text-white hover:bg-indigo-600"
          )}
        >
          <Plus size={13} /> New Project
        </button>
      )}
    </motion.div>
  );
}

// ─── DeleteConfirmModal ───────────────────────────────────────────────────────
function DeleteConfirmModal({ project, onConfirm, onCancel, isPending, checkingPermission, canDelete }) {
  const dialogRef = useDialogFocus(Boolean(project), onCancel);
  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            key="del-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              ref={dialogRef}
              tabIndex="-1"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-project-title"
              key="del-panel"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50">
                <AlertTriangle size={20} className="text-rose-500" />
              </div>
              <h3 id="delete-project-title" className="font-display text-base font-semibold text-slate-800">
                Delete Project?
              </h3>
              <p className="mt-1.5 text-sm text-slate-500">
                <strong className="text-slate-700">
                  {project.project_name || project.name}
                </strong>{" "}
                will be permanently deleted. This action cannot be undone.
              </p>
              {!checkingPermission && !canDelete && <p className="mt-3 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-700">Your ERPNext account does not have permission to delete this project.</p>}
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  onClick={onCancel}
                  disabled={isPending}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={onConfirm}
                  disabled={isPending || checkingPermission || !canDelete}
                  className="flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600 disabled:opacity-60"
                >
                  {isPending && <Loader2 size={13} className="animate-spin" />}
                  {checkingPermission ? "Checking…" : isPending ? "Deleting…" : !canDelete ? "Not permitted" : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── ProjectsPage ─────────────────────────────────────────────────────────────
export default function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const statusFilter = params.get("status") || "";
  const viewMode = params.get("view") === "table" ? "table" : "grid";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const deferredSearch = useDeferredValue(search);
  const [modalOpen,     setModalOpen]     = useState(false);
  const [editProject,   setEditProject]   = useState(null);   // project to edit
  const [deleteTarget,  setDeleteTarget]  = useState(null);   // project to delete

  const updateParam = useCallback((key, value, resetPage = false) => setParams((current) => {
    const next = new URLSearchParams(current);
    if (value && !(key === "view" && value === "grid")) next.set(key, String(value)); else next.delete(key);
    if (resetPage) next.delete("page");
    return next;
  }, { replace: true }), [setParams]);
  const setSearch = (value) => updateParam("search", value, true);
  const setStatusFilter = (value) => updateParam("status", value, true);
  const setViewMode = (value) => updateParam("view", value);
  const setPage = (value) => updateParam("page", value > 1 ? value : "");

  // Fetch all projects (client-side filter for instant search UX)
  const {
    data:      projectsData,
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useProjects({ limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, status: statusFilter, search: deferredSearch });
  const portfolioQuery = useProjects({ limit: 500 });

  const { mutate: deleteProject, isPending: deleting } = useDeleteProject();
  const deletePermissions = useProjectPermissions(deleteTarget?.name);
  const toast = useToast();

  const allProjects = useMemo(() => projectsData?.data ?? [], [projectsData]);
  const portfolioProjects = useMemo(() => portfolioQuery.data?.data ?? [], [portfolioQuery.data]);
  const totalCount = projectsData?.total_count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const isFiltered = Boolean(search || statusFilter);
  const portfolio = useMemo(() => {
    const open = portfolioProjects.filter((project) => project.status === "Open").length;
    const completed = portfolioProjects.filter((project) => project.status === "Completed").length;
    const avgProgress = portfolioProjects.length
      ? Math.round(portfolioProjects.reduce((sum, project) => sum + (project.percent_complete ?? 0), 0) / portfolioProjects.length)
      : 0;
    const dueSoon = portfolioProjects.filter((project) => project.expected_end_date && project.status !== "Completed").length;
    return { open, completed, avgProgress, dueSoon };
  }, [portfolioProjects]);

  const handleOpenCreate = useCallback(() => {
    setEditProject(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((project) => {
    setEditProject(project);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setEditProject(null);
  }, []);

  const handleReset = useCallback(() => {
    setParams((current) => { const next = new URLSearchParams(current); next.delete("search"); next.delete("status"); next.delete("page"); return next; }, { replace: true });
  }, [setParams]);

  const handleDeleteProject = useCallback(() => {
    if (!deleteTarget || !deletePermissions.data?.delete) return;
    const label = deleteTarget.project_name || deleteTarget.name;
    deleteProject(deleteTarget.name, {
      onSuccess: () => {
        toast.success("Project deleted", `${label} was removed from ERPNext.`);
        setDeleteTarget(null);
      },
      onError: (error) => toast.error("Project could not be deleted", error?.message ?? "Please try again."),
    });
  }, [deletePermissions.data, deleteProject, deleteTarget, toast]);

  return (
    <div className="flex flex-col gap-7 pb-8">

      {/* ── Page header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h1 className="page-title mt-1">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">
            {loading
              ? "Loading projects…"
              : `${portfolioQuery.data?.total_count ?? portfolioProjects.length} project${(portfolioQuery.data?.total_count ?? portfolioProjects.length) !== 1 ? "s" : ""} total`}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className={cn(
            "flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5",
            "text-sm font-semibold text-white shadow-sm shadow-indigo-200",
            "transition-all hover:bg-indigo-600 active:scale-[0.98]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          )}
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {!loading && !isError && !portfolioQuery.isError && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <PortfolioMetric icon={FolderOpen} label="Active" value={portfolio.open} helper="open projects" color="bg-indigo-50 text-indigo-600" />
          <PortfolioMetric icon={FolderCheck} label="Completed" value={portfolio.completed} helper="delivered" color="bg-emerald-50 text-emerald-600" />
          <PortfolioMetric icon={TrendingUp} label="Avg. progress" value={`${portfolio.avgProgress}%`} helper="portfolio" color="bg-violet-50 text-violet-600" />
          <PortfolioMetric icon={Clock3} label="Scheduled" value={portfolio.dueSoon} helper="with deadlines" color="bg-amber-50 text-amber-600" />
        </div>
      )}

      {/* ── Error banner ── */}
      {(isError || portfolioQuery.isError) && (
        <ErrorState error={error || portfolioQuery.error} title="Projects could not be loaded" onRetry={() => { refetch(); portfolioQuery.refetch(); }} retrying={isFetching || portfolioQuery.isFetching} />
      )}

      {/* ── Filters bar ── */}
      <div className="surface-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            aria-label="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className={cn(
              "w-full rounded-xl border-0 bg-slate-50 py-2.5 pl-9 pr-9",
              "text-sm text-slate-800 placeholder-slate-400",
              "transition-colors focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            )}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear project search"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status filter */}
        <div className="relative min-w-[160px]">
          <select
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={cn(
              "w-full appearance-none rounded-xl border-0 bg-slate-50",
              "py-2.5 pl-3.5 pr-8 text-sm text-slate-700",
              "transition-colors focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            )}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>

        {/* Active filter count badge */}
        <AnimatePresence>
          {isFiltered && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-500 shadow-sm hover:text-slate-700"
            >
              <X size={12} />
              Clear filters
            </motion.button>
          )}
        </AnimatePresence>
        <div className="hidden h-7 w-px bg-slate-200 sm:block" />
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button type="button" onClick={() => setViewMode("grid")} aria-pressed={viewMode === "grid"} className={cn("flex h-8 w-8 items-center justify-center rounded-lg", viewMode === "grid" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400")} aria-label="Grid view"><Grid3X3 size={14} /></button>
          <button type="button" onClick={() => setViewMode("table")} aria-pressed={viewMode === "table"} className={cn("flex h-8 w-8 items-center justify-center rounded-lg", viewMode === "table" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400")} aria-label="Table view"><Rows3 size={14} /></button>
        </div>
      </div>

      {/* ── Results summary ── */}
      {!loading && isFiltered && (
        <p className="text-xs text-slate-400">
          Showing {allProjects.length} of {totalCount} matching projects
        </p>
      )}

      {/* ── Grid ── */}
      <div className={cn(viewMode === "grid" && "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4")}>
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <ProjectCardSkeleton key={i} />)
          : allProjects.length === 0
          ? (
            <EmptyState
              filtered={isFiltered}
              onReset={handleReset}
              onCreate={handleOpenCreate}
            />
          )
          : viewMode === "table" ? (
            <ProjectTable projects={allProjects} onEdit={handleOpenEdit} onDelete={setDeleteTarget} />
          ) : allProjects.map((project, i) => (
            <ProjectCard
              key={project.name}
              project={project}
              index={i}
              onEdit={() => handleOpenEdit(project)}
              onDelete={() => setDeleteTarget(project)}
            />
          ))
        }
      </div>

      {!loading && totalPages > 1 && <nav aria-label="Project pages" className="surface-card flex items-center justify-between gap-3 p-3"><button type="button" onClick={() => setPage(page - 1)} disabled={page <= 1} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-35"><ChevronLeft size={14} /> Previous</button><span className="text-xs font-semibold text-slate-500">Page {page} of {totalPages} · {totalCount} projects</span><button type="button" onClick={() => setPage(page + 1)} disabled={page >= totalPages} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-35">Next <ChevronRight size={14} /></button></nav>}

      {/* ── Create / Edit modal ── */}
      {modalOpen && (
        <ProjectFormModal
          open
          onClose={handleCloseModal}
          project={editProject}
        />
      )}

      {/* ── Delete confirm modal ── */}
      <DeleteConfirmModal
        project={deleteTarget}
        isPending={deleting}
        checkingPermission={deletePermissions.isPending}
        canDelete={Boolean(deletePermissions.data?.delete)}
        onConfirm={handleDeleteProject}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
