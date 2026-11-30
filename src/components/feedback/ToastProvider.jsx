import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { ToastContext } from "@/lib/toastContext";
import { cn } from "@/lib/utils";

const TONES = {
  success: { icon: CheckCircle2, iconClass: "bg-emerald-50 text-emerald-600" },
  error: { icon: AlertCircle, iconClass: "bg-rose-50 text-rose-600" },
  info: { icon: Info, iconClass: "bg-indigo-50 text-indigo-600" },
};

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((tone, title, message, duration = 3800) => {
    const id = ++nextId.current;
    setToasts((current) => [...current, { id, tone, title, message }]);
    window.setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  const value = useMemo(() => ({
    success: (title, message, duration) => show("success", title, message, duration),
    error: (title, message, duration) => show("error", title, message, duration),
    info: (title, message, duration) => show("info", title, message, duration),
    dismiss,
  }), [dismiss, show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:right-6 sm:top-6">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const tone = TONES[toast.tone] ?? TONES.info;
            const Icon = tone.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: 28, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.97 }}
                className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 shadow-[0_18px_50px_rgba(15,23,42,0.16)] backdrop-blur"
                role="status"
              >
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", tone.iconClass)}>
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm font-bold text-slate-800">{toast.title}</p>
                  {toast.message && <p className="mt-0.5 text-xs leading-5 text-slate-500">{toast.message}</p>}
                </div>
                <button type="button" onClick={() => dismiss(toast.id)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Dismiss notification">
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
