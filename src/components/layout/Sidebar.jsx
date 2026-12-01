import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  Settings,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview", to: "/", icon: LayoutDashboard, end: true },
  { label: "Projects", to: "/projects", icon: FolderKanban },
  { label: "My Tasks", to: "/my-tasks", icon: ListChecks },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
];

function NavItem({ item, collapsed, onNavigate }) {
  const NavIcon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold",
          "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
          isActive
            ? "bg-white text-slate-950 shadow-[0_8px_24px_rgba(2,6,23,0.22)]"
            : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
        )
      }
    >
      {({ isActive }) => (
        <>
          <NavIcon
            size={18}
            strokeWidth={isActive ? 2.25 : 1.8}
            className={cn("shrink-0", isActive ? "text-indigo-600" : "text-slate-500 group-hover:text-slate-200")}
          />
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                className="whitespace-nowrap"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>
          {isActive && !collapsed && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-500" />}
          {collapsed && (
            <span className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ collapsed, onToggle, onNavigate, mobile = false }) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 256 }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      style={{ minWidth: collapsed ? 76 : 256 }}
      className="relative z-30 flex h-full flex-col overflow-hidden bg-[#111827] text-white"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(99,102,241,0.22),transparent_22rem)]" />

      <div className="relative flex h-20 shrink-0 items-center gap-3 px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/40 ring-1 ring-white/15">
          <Workflow size={19} />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden">
            <p className="whitespace-nowrap font-display text-[15px] font-bold tracking-tight">FlowERP</p>
            <p className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Project OS</p>
          </motion.div>
        )}
      </div>

      {!collapsed && (
        <div className="relative mx-3 mb-5 rounded-xl border border-white/[0.08] bg-white/[0.05] p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
              <Sparkles size={14} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-200">ERPNext workspace</p>
              <p className="text-[10px] text-slate-500">Live project data</p>
            </div>
            <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.1)]" />
          </div>
        </div>
      )}

      <nav className="relative flex flex-1 flex-col gap-1.5 overflow-y-auto px-3">
        {!collapsed && <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">Workspace</p>}
        {NAV_ITEMS.map((item) => <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />)}
      </nav>

      <div className="relative p-3">
        <NavItem item={{ label: "Settings", to: "/settings", icon: Settings }} collapsed={collapsed} onNavigate={onNavigate} />
        {!collapsed && (
          <div className="mt-3 border-t border-white/[0.07] px-3 pt-4">
            <p className="text-[10px] text-slate-600">Connected to ERPNext</p>
            <p className="mt-0.5 text-[10px] font-medium text-slate-500">Secure session mode</p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={mobile ? "Close navigation" : collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn("absolute z-40 flex items-center justify-center border border-slate-200 bg-white text-slate-500 shadow-lg hover:text-indigo-600", mobile ? "right-4 top-6 h-9 w-9 rounded-xl" : "-right-3 top-24 h-7 w-7 rounded-full")}
      >
        {mobile ? <X size={15} /> : collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
      </button>
    </motion.aside>
  );
}
