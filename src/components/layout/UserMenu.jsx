import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronDown, CircleUserRound, ListChecks, Loader2, LogOut, Settings, ShieldCheck, UserRound, XCircle } from "lucide-react";
import { useConnectionStatus, useLogout } from "@/hooks/useSystem";
import { useToast } from "@/hooks/useToast";

function initials(user = "") {
  return user.split(/[.@\s_-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "GU";
}

export default function UserMenu() {
  const [open, setOpen] = useState(false);
  const connection = useConnectionStatus();
  const logout = useLogout();
  const toast = useToast();
  const navigate = useNavigate();
  const user = connection.data?.user || (connection.isPending ? "Checking…" : "Guest");
  const authenticated = connection.data?.authenticated;

  function signOut() {
    const developmentToken = connection.data?.authMode === "Development API token";
    logout.mutate(undefined, {
      onSuccess: () => {
        setOpen(false);
        navigate("/settings");
        toast.info(
          developmentToken ? "Development token disconnected" : "Signed out",
          developmentToken
            ? "API-token access is disabled for this browser tab. Open a new tab to reconnect during development."
            : "Your ERPNext session has ended."
        );
      },
      onError: (error) => toast.error("Sign out failed", error?.message ?? "ERPNext could not end this session."),
    });
  }

  return <div className="relative">
    <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex items-center gap-2.5 rounded-xl p-1.5 pr-2 transition hover:bg-slate-50">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[10px] font-bold text-white shadow-sm">{initials(user)}<span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${authenticated ? "bg-emerald-500" : "bg-amber-400"}`} /></span>
      <span className="hidden min-w-0 text-left lg:block"><span className="block max-w-28 truncate text-xs font-bold text-slate-700">{user.split("@")[0]}</span><span className="block text-[10px] text-slate-400">{authenticated ? "ERPNext account" : "Guest session"}</span></span>
      <ChevronDown size={12} className="hidden text-slate-400 lg:block" />
    </button>
    {open && <><button type="button" onClick={() => setOpen(false)} aria-label="Close account menu" className="fixed inset-0 z-40" /><section className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/15">
      <div className="border-b border-slate-100 bg-slate-50/70 p-4"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">{initials(user)}</span><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{user.split("@")[0]}</p><p className="truncate text-[10px] text-slate-400">{user}</p></div></div><div className={`mt-3 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[10px] font-semibold ${authenticated ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{authenticated ? <CheckCircle2 size={12} /> : <XCircle size={12} />}{authenticated ? `Connected · ${connection.data?.latencyMs ?? "—"} ms` : "ERPNext authentication required"}</div></div>
      <nav className="p-2">
        {authenticated && <Link to="/my-tasks" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"><ListChecks size={15} /> My Tasks</Link>}
        <Link to="/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"><Settings size={15} /> Connection settings</Link>
        <div className="my-1 border-t border-slate-100" />
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-slate-400"><ShieldCheck size={15} /><span>{connection.data?.authMode || "ERPNext session"}</span></div>
        {authenticated ? <button type="button" onClick={signOut} disabled={logout.isPending} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50">{logout.isPending ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />} {connection.data?.authMode === "Development API token" ? "Disconnect development token" : "Sign out of ERPNext"}</button> : <Link to="/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"><UserRound size={15} /> Review sign-in setup</Link>}
      </nav>
    </section></>}
  </div>;
}
