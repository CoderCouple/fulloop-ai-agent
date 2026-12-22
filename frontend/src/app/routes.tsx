import { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { FullPageSpinner } from "@/components/app/full-page-spinner";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { MarketingLayout } from "./MarketingLayout";
import { RouteError } from "./RouteError";

function page(load: () => Promise<{ default: ComponentType }>) {
  const C = lazy(load);
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <C />
    </Suspense>
  );
}
const guarded = (el: ReactNode) => <RequireAuth>{el}</RequireAuth>;
const AppLayout = lazy(() => import("./AppLayout").then((m) => ({ default: m.AppLayout })));

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      {
        element: <MarketingLayout />,
        children: [
          { path: "/", element: page(() => import("@/features/marketing/HomePage")) },
          { path: "/privacy", element: page(() => import("@/features/marketing/PrivacyPage")) },
          { path: "/terms", element: page(() => import("@/features/marketing/TermsPage")) },
          { path: "/self-host", element: page(() => import("@/features/marketing/SelfHostPage")) },
        ],
      },
      { path: "/login", element: page(() => import("@/features/auth/LoginPage")) },
      { path: "/auth/callback", element: page(() => import("@/features/auth/AuthCallbackPage")) },
      { path: "/auth/reset", element: page(() => import("@/features/auth/ResetPasswordPage")) },
      {
        path: "/app",
        element: guarded(
          <Suspense fallback={<FullPageSpinner />}>
            <AppLayout />
          </Suspense>,
        ),
        children: [
          { index: true, element: page(() => import("@/features/app-home/AppHomePage")) },
          { path: "new", element: page(() => import("@/features/setup/SetupPage")) },
          { path: "report/:id", element: page(() => import("@/features/report/ReportPage")) },
          { path: "history", element: page(() => import("@/features/history/HistoryPage")) },
          { path: "drills", element: page(() => import("@/features/drills/DrillsPage")) },
          { path: "settings", element: page(() => import("@/features/settings/SettingsPage")) },
          { path: "admin", element: page(() => import("@/features/admin/AdminPage")) },
        ],
      },
      // Full-bleed interview workspace (own header, no sidebar).
      { path: "/app/interview/:id", element: guarded(page(() => import("@/features/interview/InterviewPage"))) },
      ...(import.meta.env.DEV
        ? [{ path: "/design-system", element: page(() => import("@/features/design-system/DesignSystemPage")) }]
        : []),
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
