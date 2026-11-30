import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, FileText, Loader2, ListChecks, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateTask, useUpdateTask } from "@/hooks/useTasks";
import { useToast } from "@/hooks/useToast";
import { TASK_COLUMNS } from "../taskColumns";

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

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
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const toast = useToast();
  const isPending = createTask.isPending || updateTask.isPending;

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isPending, onClose]);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerError("");
  }

  function submit(event) {
    event.preventDefault();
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
    };

    const callbacks = {
      onSuccess: () => {
        toast.success(isEdit ? "Task updated" : "Task created", `${payload.subject} was saved to ERPNext.`);
        onClose();
      },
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

              <Field label="Subject" error={errors.subject}>
                <input name="subject" value={form.subject} onChange={change} disabled={isPending} className={controlClass} placeholder="What needs to be done?" autoFocus />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Status">
                  <select name="status" value={form.status} onChange={change} disabled={isPending} className={controlClass}>
                    {TASK_COLUMNS.map((column) => <option key={column.id}>{column.id}</option>)}
                  </select>
                </Field>
                <Field label="Priority">
                  <select name="priority" value={form.priority} onChange={change} disabled={isPending} className={controlClass}>
                    {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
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

              <footer className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-5">
                <button type="button" onClick={onClose} disabled={isPending} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={isPending} className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60">
                  {isPending && <Loader2 size={14} className="animate-spin" />}
                  {isPending ? "Saving…" : isEdit ? "Save changes" : "Create task"}
                </button>
              </footer>
            </form>
          </motion.section>
        </div>
      </>
    </AnimatePresence>
  );
}
