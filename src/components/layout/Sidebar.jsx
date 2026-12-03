import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, ChevronLeft, ChevronRight, FolderKanban, Gauge, LayoutDashboard, ListChecks, Settings, Sparkles, Workflow, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  { label: "Workspace", items: [
    { label: "Overview", helper: "Portfolio pulse", to: "/", icon: LayoutDashboard, end: true },
    { label: "Projects", helper: "Plan and deliver", to: "/projects", icon: FolderKanban },
    { label: "My Tasks", helper: "Your assigned work", to: "/my-tasks", icon: ListChecks },
  ] },
  { label: "Insights", items: [
    { label: "Analytics", helper: "Reports and trends", to: "/analytics", icon: BarChart3 },
  ] },
];

function NavItem({ item, collapsed, onNavigate }) {
  const NavIcon = item.icon;
  return <NavLink to={item.to} end={item.end} aria-label={item.label} onClick={onNavigate} className={({ isActive }) => cn(
    "group relative flex min-h-12 items-center gap-3 rounded-2xl px-3 transition-all duration-200",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1120]",
    isActive ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-[0_12px_28px_rgba(79,70,229,0.28)] ring-1 ring-white/15" : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
  )}>
    {({ isActive }) => <>
      <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors", isActive ? "bg-white/15 text-white" : "bg-white/[0.04] text-slate-500 group-hover:bg-white/[0.08] group-hover:text-slate-200")}><NavIcon size={16} strokeWidth={isActive ? 2.25 : 1.8} /></span>
      <AnimatePresence initial={false}>{!collapsed && <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -4 }} className="min-w-0 flex-1"><span className="block truncate text-[13px] font-bold">{item.label}</span><span className={cn("mt-0.5 block truncate text-[9px] font-medium", isActive ? "text-indigo-100" : "text-slate-600 group-hover:text-slate-400")}>{item.helper}</span></motion.span>}</AnimatePresence>
      {isActive && !collapsed && <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.12)]" />}
      {collapsed && <span className="pointer-events-none absolute left-full z-[100] ml-3 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-2xl transition-all group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:translate-x-1 group-focus-visible:opacity-100">{item.label}</span>}
    </>}
  </NavLink>;
}

function GroupLabel({ children, collapsed }) {
  if (collapsed) return <div className="mx-auto my-3 h-px w-7 bg-white/[0.08]" />;
  return <p className="mb-2 mt-5 px-3 text-[9px] font-bold uppercase tracking-[0.22em] text-slate-600 first:mt-0">{children}</p>;
}

export default function Sidebar({ collapsed, onToggle, onNavigate, mobile = false }) {
  const width = collapsed ? 88 : 272;

  return <motion.aside animate={{ width }} transition={{ type: "spring", stiffness: 320, damping: 32 }} style={{ minWidth: width }} className="relative z-30 flex h-full flex-col overflow-visible bg-[#0b1120] text-white shadow-[8px_0_32px_rgba(15,23,42,0.08)]">
    <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" /><div className="absolute -bottom-32 -right-24 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" /><div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent" /></div>

    <div className={cn("relative flex h-24 shrink-0 items-center", collapsed ? "justify-center px-4" : "px-5")}>
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 shadow-[0_10px_28px_rgba(79,70,229,0.35)] ring-1 ring-white/20"><Workflow size={20} /><span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#0b1120] bg-cyan-400" /></div>
      {!collapsed && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ml-3 min-w-0"><div className="flex items-center gap-2"><p className="font-display text-base font-bold tracking-[-0.03em]">FlowERP</p><span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-indigo-300">PM</span></div><p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-600">Project command center</p></motion.div>}
    </div>

    {!collapsed && <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="relative mx-3 mb-1 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.045] p-3.5"><div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-indigo-500/10 blur-2xl" /><div className="relative flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/10"><Sparkles size={15} /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-200">ERPNext workspace</p><p className="mt-0.5 truncate text-[9px] text-slate-500">Live projects and tasks</p></div><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.1)]" /></div></motion.div>}

    <nav aria-label="Primary navigation" className={cn("relative flex-1 px-3 pb-4 pt-3", collapsed ? "overflow-visible" : "overflow-y-auto overflow-x-hidden")}>{NAV_GROUPS.map((group) => <div key={group.label}><GroupLabel collapsed={collapsed}>{group.label}</GroupLabel><div className="space-y-1.5">{group.items.map((item) => <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />)}</div></div>)}</nav>

    <div className="relative p-3 pt-0">{!collapsed && <div className="mb-3 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />}<NavItem item={{ label: "Settings", helper: "Connection and display", to: "/settings", icon: Settings }} collapsed={collapsed} onNavigate={onNavigate} />{!collapsed && <div className="mt-3 flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-600"><Gauge size={13} /><span className="min-w-0 flex-1 truncate text-[9px] font-medium">ERPNext integration</span><span className="text-[8px] font-bold uppercase tracking-wider">v1.0</span></div>}</div>

    <button type="button" onClick={onToggle} aria-label={mobile ? "Close navigation" : collapsed ? "Expand sidebar" : "Collapse sidebar"} className={cn("absolute z-40 flex items-center justify-center border border-slate-200 bg-white text-slate-500 shadow-[0_8px_24px_rgba(15,23,42,0.16)] transition hover:border-indigo-200 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400", mobile ? "right-4 top-7 h-9 w-9 rounded-xl" : "-right-3 top-[6.75rem] h-7 w-7 rounded-full")}>{mobile ? <X size={15} /> : collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}</button>
  </motion.aside>;
}
