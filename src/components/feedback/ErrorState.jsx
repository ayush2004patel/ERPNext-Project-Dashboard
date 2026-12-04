import { AlertTriangle, RefreshCw, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const GUIDANCE = {
  authentication: "Sign in to ERPNext again, then retry this action.",
  permission: "Your ERPNext account does not have permission for this action.",
  network: "Check your internet connection and the ERPNext proxy configuration.",
  timeout: "ERPNext took too long to respond. Retrying is safe for this read request.",
  rate_limit: "ERPNext received too many requests. Wait briefly, then retry.",
  server: "ERPNext could not complete the request. Try again or check the server logs.",
};

export default function ErrorState({
  error,
  title = "ERPNext data could not be loaded",
  fallback = "An unexpected error occurred.",
  onRetry,
  retrying = false,
  compact = false,
  className,
}) {
  const category = error?.category;
  const guidance = GUIDANCE[category];
  const showSettings = ["authentication", "network", "timeout"].includes(category);

  return (
    <div role="alert" className={cn("flex gap-3 rounded-2xl border border-rose-100 bg-rose-50 text-rose-800", compact ? "p-3" : "p-4", className)}>
      <AlertTriangle size={compact ? 15 : 17} className="mt-0.5 shrink-0 text-rose-500" />
      <div className="min-w-0 flex-1">
        <p className={cn("font-bold", compact ? "text-xs" : "text-sm")}>{title}</p>
        <p className={cn("mt-1 break-words leading-5 text-rose-700", compact ? "text-[11px]" : "text-xs")}>{error?.message || fallback}</p>
        {guidance && <p className="mt-1 text-[10px] text-rose-600/80">{guidance}</p>}
        {(onRetry || showSettings) && <div className="mt-3 flex flex-wrap gap-2">
          {onRetry && <button type="button" onClick={onRetry} disabled={retrying} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[10px] font-bold text-rose-700 shadow-sm ring-1 ring-rose-100 hover:bg-rose-100 disabled:opacity-50"><RefreshCw size={11} className={retrying ? "animate-spin" : ""} />{retrying ? "Retrying…" : "Retry"}</button>}
          {showSettings && <Link to="/settings" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100"><Settings size={11} /> Connection settings</Link>}
        </div>}
      </div>
    </div>
  );
}
