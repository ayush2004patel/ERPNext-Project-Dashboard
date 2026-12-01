import { lazy, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, ChevronRight, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

const GlobalSearch = lazy(() => import("./GlobalSearch"));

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
        <Suspense fallback={<div className="hidden h-10 w-56 rounded-xl bg-slate-100 sm:block lg:w-72" />}><GlobalSearch /></Suspense>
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
