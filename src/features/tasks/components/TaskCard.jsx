import { motion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, GripVertical, AlertCircle, Pencil, Trash2 } from "lucide-react";
import { format, parseISO, isPast, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { getPrimaryAssignee } from "@/lib/assignments";

// ─── Priority config ──────────────────────────────────────────────────────────
const PRIORITY_CONFIG = {
  Urgent: { label: "Urgent", classes: "bg-rose-50 text-rose-600 ring-rose-200/60",   dot: "bg-rose-500"   },
  High:   { label: "High",   classes: "bg-orange-50 text-orange-600 ring-orange-200/60", dot: "bg-orange-400" },
  Medium: { label: "Medium", classes: "bg-amber-50 text-amber-600 ring-amber-200/60", dot: "bg-amber-400"  },
  Low:    { label: "Low",    classes: "bg-slate-50 text-slate-500 ring-slate-200/60",  dot: "bg-slate-300"  },
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  try { return format(parseISO(dateStr), "MMM d"); }
  catch { return null; }
}

function getInitials(name = "") {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase() || "?";
}

// ─── TaskCard ─────────────────────────────────────────────────────────────────
/**
 * @param {Object}  props
 * @param {Object}  props.task
 * @param {boolean} props.isDragging  - true while this card is being dragged (overlay clone)
 */
export default function TaskCard({
  task,
  isDragging = false,
  onEdit,
  onDelete,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.name });

  const style = {
    transform:  CSS.Transform.toString(transform),
    transition,
    opacity:    isSortableDragging ? 0.4 : 1,
  };

  const priority    = PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.Low;
  const dueDate     = formatDate(task.exp_end_date);
  const isOverdue   = task.exp_end_date && isPast(parseISO(task.exp_end_date)) && task.status !== "Completed";
  const isDueToday  = task.exp_end_date && isToday(parseISO(task.exp_end_date));

  const assignedName = getPrimaryAssignee(task);

  return (
    <div ref={setNodeRef} style={style} className="touch-none">
      <motion.div
        role={onEdit ? "button" : undefined}
        tabIndex={onEdit ? 0 : undefined}
        onClick={() => onEdit?.(task)}
        onKeyDown={(event) => {
          if (onEdit && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onEdit(task);
          }
        }}
        whileHover={!isSortableDragging ? { y: -2, boxShadow: "0 6px 20px -4px rgba(99,102,241,0.15)" } : {}}
        transition={{ duration: 0.15 }}
        className={cn(
          "group relative flex flex-col gap-3 rounded-xl border bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
          "cursor-grab active:cursor-grabbing",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
          isDragging
            ? "border-indigo-300 shadow-xl shadow-indigo-100/60 ring-2 ring-indigo-400/30"
            : "border-slate-200/80 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/40",
          isSortableDragging && "opacity-40"
        )}
      >
        {/* ── Drag handle ── */}
        <button
          type="button"
          aria-label={`Drag ${task.subject}`}
          onClick={(event) => event.stopPropagation()}
          className="absolute left-0 top-0 flex h-full w-5 flex-col items-center justify-center rounded-l-xl text-slate-300 opacity-0 transition-opacity hover:text-indigo-400 focus:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={12} className="text-slate-300" />
        </button>

        {/* ── Priority + subject ── */}
        <div className="flex items-start justify-between gap-2 pl-1">
          <p className={cn(
            "flex-1 text-[13px] font-semibold leading-snug text-slate-800",
            "line-clamp-2 group-hover:text-indigo-700 transition-colors duration-150"
          )}>
            {task.subject}
          </p>

          <div className="flex shrink-0 items-center gap-1">
            {task.priority && (
              <span className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5",
                "text-[10px] font-semibold ring-1",
                priority.classes
              )}>
                <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
                {priority.label}
              </span>
            )}
            {!isDragging && onEdit && (
              <button
                type="button"
                onClick={(event) => { event.stopPropagation(); onEdit(task); }}
                className="rounded p-1 text-slate-300 opacity-0 hover:bg-indigo-50 hover:text-indigo-500 focus:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
                aria-label={`Edit ${task.subject}`}
              >
                <Pencil size={12} />
              </button>
            )}
            {!isDragging && onDelete && (
              <button
                type="button"
                onClick={(event) => { event.stopPropagation(); onDelete(task); }}
                className="rounded p-1 text-slate-300 opacity-0 hover:bg-rose-50 hover:text-rose-500 focus:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
                aria-label={`Delete ${task.subject}`}
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>

        {/* ── Task name / ID ── */}
        {task.name && (
          <p className="pl-1 text-[10px] font-mono text-slate-300">{task.name}</p>
        )}

        {Number(task.progress) > 0 && (
          <div className="pl-1">
            <div className="mb-1.5 flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-slate-400">
              <span>Progress</span>
              <span>{Math.min(100, Math.max(0, Number(task.progress)))}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                style={{ width: `${Math.min(100, Math.max(0, Number(task.progress)))}%` }}
              />
            </div>
          </div>
        )}

        {/* ── Footer: due date + assignee ── */}
        <div className="flex items-center justify-between gap-2 pl-1">
          {/* Due date */}
          {dueDate ? (
            <div className={cn(
              "flex items-center gap-1 text-[11px] font-medium",
              isOverdue  ? "text-rose-500"  :
              isDueToday ? "text-amber-500" :
                           "text-slate-400"
            )}>
              {isOverdue
                ? <AlertCircle size={11} className="shrink-0" />
                : <Calendar    size={11} className="shrink-0" />
              }
              {isOverdue ? "Overdue" : isDueToday ? "Today" : dueDate}
            </div>
          ) : (
            <span />
          )}

          {/* Assignee avatar */}
          {assignedName && (
            <div
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                "bg-gradient-to-br from-violet-400 to-indigo-500",
                "text-[9px] font-bold text-white ring-1 ring-white"
              )}
              title={assignedName}
            >
              {getInitials(assignedName.split("@")[0])}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
