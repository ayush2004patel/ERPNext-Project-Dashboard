import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronRight, Command, Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ROUTE_LABELS = {
  "/": "Overview",
  "/projects": "Projects",
  "/my-tasks": "My Tasks",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

function useBreadcrumbs() {
  const { pathname } = useLocation();
  if (pathname === "/") return [{ label: "Overview", to: "/" }];
  const crumbs = [{ label: "Workspace", to: "/" }];
  let path = "";
  for (const segment of pathname.split("/").filter(Boolean)) {
    path += `/${segment}`;
    crumbs.push({
      label: ROUTE_LABELS[path] ?? decodeURIComponent(segment).replace(/-/g, " "),
      to: path,
    });
  }
  return crumbs;
}

function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 w-56 items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 text-sm text-slate-400 transition hover:border-indigo-200 hover:bg-white lg:w-72"
      >
        <Search size={15} />
        <span className="truncate">Search workspace</span>
        <span className="ml-auto flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
          <Command size={9} />K
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close search"
              className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[2px]"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="fixed left-1/2 top-24 z-50 w-[min(92vw,600px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/15"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <Search size={18} className="text-indigo-500" />
                <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects and tasks…" className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
                {query && <button type="button" onClick={() => setQuery("")}><X size={15} className="text-slate-400" /></button>}
              </div>
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">Global search is coming next</p>
                <p className="mt-1 text-xs text-slate-400">Use project filters while search indexing is being connected.</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function UserBadge() {
  const user = "ERPNext User";
  const initials = user.split(/[.@\s]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <Link to="/settings" className="flex items-center gap-2.5 rounded-xl p-1.5 pr-2 transition hover:bg-slate-50">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[10px] font-bold text-white shadow-sm">{initials || "EU"}</span>
      <span className="hidden min-w-0 lg:block">
        <span className="block max-w-28 truncate text-xs font-bold text-slate-700">{user.split("@")[0]}</span>
        <span className="block text-[10px] text-slate-400">ERPNext account</span>
      </span>
    </Link>
  );
}

export default function Topbar({ onSidebarToggle }) {
  const breadcrumbs = useBreadcrumbs();
  return (
    <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onSidebarToggle} className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open navigation">
          <Menu size={19} />
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
          {breadcrumbs.map((crumb, index) => {
            const last = index === breadcrumbs.length - 1;
            return (
              <span key={crumb.to} className="flex min-w-0 items-center gap-1.5">
                {index > 0 && <ChevronRight size={13} className="shrink-0 text-slate-300" />}
                {last ? (
                  <span className="truncate text-sm font-bold capitalize text-slate-800">{crumb.label}</span>
                ) : (
                  <Link to={crumb.to} className="hidden truncate text-sm font-medium text-slate-400 hover:text-indigo-600 sm:block">{crumb.label}</Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <GlobalSearch />
        <button type="button" aria-label="Notifications" className={cn("relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600", "focus-ring")}>
          <Bell size={16} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>
        <div className="mx-1 hidden h-7 w-px bg-slate-200 sm:block" />
        <UserBadge />
      </div>
    </header>
  );
}
