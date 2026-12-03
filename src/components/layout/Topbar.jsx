import { lazy, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Menu } from "lucide-react";

const GlobalSearch = lazy(() => import("./GlobalSearch"));
const NotificationCenter = lazy(() => import("./NotificationCenter"));
const UserMenu = lazy(() => import("./UserMenu"));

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

export default function Topbar({ onSidebarToggle }) {
  const breadcrumbs = useBreadcrumbs();
  return (
    <header className="relative z-[80] flex h-16 shrink-0 items-center justify-between gap-3 overflow-visible border-b border-slate-200/70 bg-white/90 px-3 backdrop-blur-xl sm:h-20 sm:px-6 lg:px-8">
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

      <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">
        <Suspense fallback={<div className="hidden h-10 w-56 rounded-xl bg-slate-100 sm:block lg:w-72" />}><GlobalSearch /></Suspense>
        <Suspense fallback={<div className="h-10 w-10 rounded-xl bg-slate-100" />}><NotificationCenter /></Suspense>
        <div className="mx-1 hidden h-7 w-px bg-slate-200 sm:block" />
        <Suspense fallback={<div className="h-10 w-10 rounded-xl bg-slate-100" />}><UserMenu /></Suspense>
      </div>
    </header>
  );
}
