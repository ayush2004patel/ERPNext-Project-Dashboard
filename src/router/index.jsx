import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { queryClient } from "@/lib/queryClient";
import AppShell from "@/components/layout/AppShell";

const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage"));
const ProjectsPage = lazy(() => import("@/features/projects/ProjectsPage"));
const ProjectBoardPage = lazy(() => import("@/features/tasks/ProjectBoardPage"));
const MyTasksPage = lazy(() => import("@/features/tasks/MyTasksPage"));
const AnalyticsPage = lazy(() => import("@/features/analytics/AnalyticsPage"));
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" />
        Loading page…
      </div>
    </div>
  );
}

// ─── Route definitions ────────────────────────────────────────────────────────
const router = createBrowserRouter([
  {
    // AppShell is the persistent root layout — Sidebar + Topbar + <Outlet />
    path: "/",
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "projects",
        children: [
          {
            index: true,
            element: <ProjectsPage />,
          },
          {
            path: ":id",
            element: <ProjectBoardPage />,
          },
        ],
      },
      {
        path: "my-tasks",
        element: <MyTasksPage />,
      },
      {
        path: "analytics",
        element: <AnalyticsPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
      },
      {
        // Catch-all 404
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);

// ─── AppRouter ────────────────────────────────────────────────────────────────
/**
 * Top-level component that composes all providers.
 * Mount this once in src/main.jsx:
 *
 *   import AppRouter from "@/router";
 *   ReactDOM.createRoot(document.getElementById("root")).render(<AppRouter />);
 */
export default function AppRouter() {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<RouteFallback />}>
        <RouterProvider router={router} />
      </Suspense>

      {/* Dev tools: only renders in development mode */}
      {import.meta.env.DEV && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
      )}
    </QueryClientProvider>
  );
}
