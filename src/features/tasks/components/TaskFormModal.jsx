import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, FileText, Loader2, ListChecks, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateTask, useTaskActivity, useTaskMetadata, useUpdateTask, useUpdateTaskAssignees } from "@/hooks/useTasks";
import { useAssignableUsers } from "@/hooks/useSystem";
import { useToast } from "@/hooks/useToast";
import { getTaskAssignees } from "@/lib/assignments";
import TaskActivityPanel from "./TaskActivityPanel";
import TaskDependenciesPanel from "./TaskDependenciesPanel";
import TaskTimePanel from "./TaskTimePanel";
import { useDialogFocus } from "@/hooks/useDialogFocus";

function initialForm(task) {
  return {
    subject: task?.subject ?? "",
    status: task?.status ?? "Open",
    priority: task?.priority ?? "Medium",
    progress: String(task?.progress ?? 0),
    exp_start_date: task?.exp_start_date ?? "",
    exp_end_date: task?.exp_end_date ?? "",
    description: task?.description ?? "",
    parent_task: task?.parent_task ?? "",
    is_milestone: Boolean(task?.is_milestone),
  };
}

function validate(form) {
  const errors = {};
  if (!form.subject.trim()) errors.subject = "Task subject is required.";
  const progress = Number(form.progress);
  if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
    errors.progress = "Progress must be between 0 and 100.";
  }
  if (
    form.exp_start_date &&
    form.exp_end_date &&
    form.exp_end_date < form.exp_start_date
  ) {
    errors.exp_end_date = "End date cannot be before the start date.";
  }
  return errors;
}

function Field({ label, error, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
      {label}
      {children}
      {error && <span className="normal-case tracking-normal text-rose-500">{error}</span>}
    </label>
  );
}

const controlClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-normal normal-case tracking-normal text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60";

export default function TaskFormModal({ projectId, task, onClose }) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState(() => initialForm(task));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [selectedAssignees, setSelectedAssignees] = useState(() => getTaskAssignees(task));
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const updateAssignees = useUpdateTaskAssignees();
  const usersQuery = useAssignableUsers();
  const accessQuery = useTaskActivity(task?.name, { enabled: isEdit });
  const metadataQuery = useTaskMetadata();
  const toast = useToast();
  const isPending = createTask.isPending || updateTask.isPending || updateAssignees.isPending;
  const canWrite = !isEdit || !accessQuery.data?.permissions || Boolean(accessQuery.data.permissions.write);
  const statuses = [...new Set([...(metadataQuery.data?.statuses ?? ["Open", "Working", "Pending Review", "Completed", "Cancelled"]), form.status].filter(Boolean))];
  const priorities = [...new Set([...(metadataQuery.data?.priorities ?? ["Low", "Medium", "High", "Urgent"]), form.priority].filter(Boolean))];
  const dialogRef = useDialogFocus(true, () => { if (!isPending) onClose(); });

  function change(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerError("");
  }

  function submit(event) {
    event.preventDefault();
    if (!canWrite) return;
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      subject: form.subject.trim(),
      project: projectId,
      status: form.status,
      priority: form.priority,
      progress: Number(form.progress),
      exp_start_date: form.exp_start_date || null,
      exp_end_date: form.exp_end_date || null,
      description: form.description.trim(),
      parent_task: form.parent_task.trim() || null,
      is_milestone: form.is_milestone ? 1 : 0,
    };

    const saveComplete = () => {
      toast.success(isEdit ? "Task updated" : "Task created", `${payload.subject} and its assignments were saved to ERPNext.`);
      onClose();
    };
    const saveAssignments = (savedTask) => {
      const currentAssignees = isEdit ? getTaskAssignees(task) : [];
      const unchanged = currentAssignees.length === selectedAssignees.length && currentAssignees.every((user) => selectedAssignees.includes(user));
      if (unchanged) return saveComplete();
      updateAssignees.mutate({ taskId: savedTask.name, currentAssignees, nextAssignees: selectedAssignees }, {
        onSuccess: saveComplete,
        onError: (error) => {
          const message = error?.message ?? "Task fields were saved, but assignments could not be updated.";
          setServerError(message);
          toast.error("Assignment update failed", message);
        },
      });
    };
    const callbacks = {
      onSuccess: saveAssignments,
      onError: (error) => {
        const message = error?.message ?? "Task could not be saved.";
        setServerError(message);
        toast.error("Task could not be saved", message);
      },
    };

    if (isEdit) {
      updateTask.mutate({ taskId: task.name, payload }, callbacks);
    } else {
      createTask.mutate(payload, callbacks);
    }
  }

  return (
    <AnimatePresence>
      <>
        <motion.button
          type="button"
          aria-label="Close task form"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <div className="pointer-events-none fixed inset-0 z-50 flex justify-end">
          <motion.section
            ref={dialogRef}
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="pointer-events-auto h-full w-full max-w-xl overflow-y-auto border-l border-slate-200 bg-white shadow-[-24px_0_60px_rgba(15,23,42,0.14)]"
          >
            <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400" />
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
                  <ListChecks size={17} className="text-indigo-500" />
                </div>
                <div>
                  <h2 id="task-form-title" className="font-display font-semibold text-slate-800">
                    {isEdit ? "Edit Task" : "New Task"}
                  </h2>
                  <p className="text-xs text-slate-400">{projectId} · Saved directly to ERPNext</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X size={16} />
              </button>
            </header>

            <form onSubmit={submit} className="flex min-h-[calc(100vh-82px)] flex-col gap-5 p-6">
              {serverError && (
                <div className="rounded-lg border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {serverError}
                </div>
              )}

              {!canWrite && <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-700"><strong className="block text-amber-800">Read-only ERPNext access</strong>Your account can view this task but does not have permission to edit its fields, assignments, dependencies, or time entries.</div>}

              <fieldset disabled={!canWrite} className="contents disabled:opacity-70">

              <Field label="Subject" error={errors.subject}>
                <input name="subject" value={form.subject} onChange={change} disabled={isPending} className={controlClass} placeholder="What needs to be done?" autoFocus />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Status">
                  <select name="status" value={form.status} onChange={change} disabled={isPending} className={controlClass}>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </Field>
                <Field label="Priority">
                  <select name="priority" value={form.priority} onChange={change} disabled={isPending} className={controlClass}>
                    {priorities.map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                </Field>
                <Field label="Progress" error={errors.progress}>
                  <input type="number" name="progress" min="0" max="100" value={form.progress} onChange={change} disabled={isPending} className={controlClass} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={<span className="flex items-center gap-1.5"><Calendar size={12} /> Start date</span>}>
                  <input type="date" name="exp_start_date" value={form.exp_start_date} onChange={change} disabled={isPending} className={controlClass} />
                </Field>
                <Field label={<span className="flex items-center gap-1.5"><Calendar size={12} /> End date</span>} error={errors.exp_end_date}>
                  <input type="date" name="exp_end_date" value={form.exp_end_date} onChange={change} disabled={isPending} className={controlClass} />
                </Field>
              </div>

              <Field label={<span className="flex items-center gap-1.5"><FileText size={12} /> Description</span>}>
                <textarea name="description" value={form.description} onChange={change} disabled={isPending} className={cn(controlClass, "min-h-28 resize-y")} placeholder="Task details, expected result, or notes…" />
              </Field>

              <Field label="Parent task ID">
                <input name="parent_task" value={form.parent_task} onChange={change} disabled={isPending} className={controlClass} placeholder="Optional, for example TASK-00012" />
              </Field>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-violet-200 hover:bg-violet-50/50">
                <input type="checkbox" name="is_milestone" checked={form.is_milestone} onChange={change} disabled={isPending} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500" />
                <span><span className="block text-xs font-bold text-slate-700">Project milestone</span><span className="mt-0.5 block text-[10px] leading-4 text-slate-400">Mark this task as a key delivery checkpoint in ERPNext.</span></span>
              </label>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"><Users size={12} /> Assignees</span><span className="text-[10px] font-medium text-slate-400">{selectedAssignees.length} selected</span></div>
                <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2">
                  {usersQuery.isPending ? <div className="flex items-center gap-2 px-2 py-3 text-xs text-slate-400"><Loader2 size={13} className="animate-spin" /> Loading ERPNext users…</div> : usersQuery.isError ? <div className="px-2 py-3 text-xs leading-5 text-amber-700"><p>{usersQuery.error?.message || "Assignable users could not be loaded."}</p><button type="button" onClick={() => usersQuery.refetch()} disabled={usersQuery.isFetching} className="mt-2 font-bold text-amber-800 underline disabled:opacity-50">{usersQuery.isFetching ? "Retrying…" : "Retry users"}</button></div> : usersQuery.data?.length ? usersQuery.data.map((user) => {
                    const selected = selectedAssignees.includes(user.name);
                    return <button key={user.name} type="button" disabled={isPending} onClick={() => setSelectedAssignees((current) => selected ? current.filter((value) => value !== user.name) : [...current, user.name])} className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-white", selected && "bg-white shadow-sm")}><span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border", selected ? "border-indigo-500 bg-indigo-500 text-white" : "border-slate-300 bg-white text-transparent")}><Check size={12} /></span><span className="min-w-0"><span className="block truncate text-xs font-semibold text-slate-700">{user.full_name || user.name}</span><span className="block truncate text-[10px] text-slate-400">{user.name}</span></span></button>;
                  }) : <p className="px-2 py-3 text-xs text-slate-400">No assignable ERPNext users found.</p>}
                </div>
                <p className="text-[10px] leading-4 text-slate-400">Changes use ERPNext’s assignment API and will also appear in ERPNext Desk.</p>
              </div>

              </fieldset>

              {isEdit && <TaskActivityPanel taskId={task.name} />}

              {isEdit && canWrite && <TaskDependenciesPanel taskId={task.name} projectId={projectId} />}

              {isEdit && canWrite && <TaskTimePanel taskId={task.name} projectId={projectId} />}

              <footer className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-5">
                <button type="button" onClick={onClose} disabled={isPending} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={isPending || !canWrite} className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60">
                  {isPending && <Loader2 size={14} className="animate-spin" />}
                  {isPending ? "Saving…" : !canWrite ? "Read only" : isEdit ? "Save changes" : "Create task"}
                </button>
              </footer>
            </form>
          </motion.section>
        </div>
      </>
    </AnimatePresence>
  );
}
