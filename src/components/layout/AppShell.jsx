import { useState, useCallback, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import SessionExpiredBanner from "./SessionExpiredBanner";
import { cn } from "@/lib/utils";

// ─── MobileOverlay ────────────────────────────────────────────────────────────
function MobileOverlay({ visible, onClick }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClick}
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        />
      )}
    </AnimatePresence>
  );
}

// ─── PageTransition ───────────────────────────────────────────────────────────
function PageTransition({ children }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="flex min-h-full flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ─── AppShell ─────────────────────────────────────────────────────────────────
export default function AppShell() {
  // Desktop: sidebar can be collapsed to icon-only mode
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  // Mobile: sidebar slides in as a drawer
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleDesktop = useCallback(() => setDesktopCollapsed((v) => !v), []);
  const toggleMobile  = useCallback(() => setMobileOpen((v) => !v), []);
  const closeMobile   = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === "Escape") closeMobile(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen, closeMobile]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f8fc] font-sans antialiased">
      <a href="#main-content" className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white shadow-xl transition-transform focus:translate-y-0">Skip to main content</a>

      {/* ── Desktop Sidebar ── */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <Sidebar collapsed={desktopCollapsed} onToggle={toggleDesktop} />
      </div>

      {/* ── Mobile Sidebar Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-sidebar"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 left-0 z-30 flex lg:hidden"
          >
            <Sidebar collapsed={false} onToggle={closeMobile} onNavigate={closeMobile} mobile />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile Overlay ── */}
      <MobileOverlay visible={mobileOpen} onClick={closeMobile} />

      {/* ── Main Column ── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Topbar */}
        <Topbar onSidebarToggle={toggleMobile} />
        <SessionExpiredBanner />

        {/* Scrollable content area */}
        <main
          id="main-content"
          tabIndex="-1"
          className={cn(
            "flex-1 overflow-y-auto overflow-x-hidden",
            "bg-transparent"
          )}
        >
          {/* Inner container with consistent padding */}
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
