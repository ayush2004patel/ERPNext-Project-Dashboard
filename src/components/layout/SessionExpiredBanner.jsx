import { useEffect, useState } from "react";
import { LogIn, ShieldAlert, X } from "lucide-react";

export default function SessionExpiredBanner() {
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const show = () => setExpired(true);
    window.addEventListener("erpnext:session-expired", show);
    return () => window.removeEventListener("erpnext:session-expired", show);
  }, []);

  if (!expired) return null;
  const signInUrl = `/login?redirect-to=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  return <section role="alert" className="flex flex-col gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 sm:flex-row sm:items-center sm:px-6 lg:px-8"><div className="flex min-w-0 flex-1 items-start gap-3"><ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-600" /><div><p className="text-sm font-bold">Your ERPNext session has expired</p><p className="mt-0.5 text-xs text-amber-700">Sign in again, then return to this page. Unsaved form changes may need to be entered again.</p></div></div><div className="flex items-center gap-2 pl-7 sm:pl-0"><a href={signInUrl} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-950"><LogIn size={13} /> Sign in</a><button type="button" onClick={() => setExpired(false)} aria-label="Dismiss session warning" className="rounded-lg p-2 text-amber-700 hover:bg-amber-100"><X size={15} /></button></div></section>;
}
