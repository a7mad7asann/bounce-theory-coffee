import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { AdminAuthProvider, useAdminAuth } from "./context/AdminAuthContext";
import { AdminToastProvider } from "./context/AdminToastContext";
import AdminLayout from "./layouts/AdminLayout";
import { SkeletonRows } from "./components/AdminUI";
import type { AdminRoute } from "./types";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const OverviewPage = lazy(() => import("./pages/OverviewPage"));
const HomepageBuilderPage = lazy(() => import("./pages/HomepageBuilderPage"));
const ContentPage = lazy(() => import("./pages/ContentPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const InventoryPage = lazy(() => import("./pages/InventoryPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const ShippingPage = lazy(() => import("./pages/ShippingPage"));
const CouponsPage = lazy(() => import("./pages/CouponsPage"));
const BannersPage = lazy(() => import("./pages/BannersPage"));
const QuizPage = lazy(() => import("./pages/QuizPage"));
const MediaPage = lazy(() => import("./pages/MediaPage"));
const CampaignsPage = lazy(() => import("./pages/CampaignsPage"));
const LoyaltyPage = lazy(() => import("./pages/LoyaltyPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

const VALID_ROUTES = new Set<string>([
  "/admin/login",
  "/admin",
  "/admin/homepage",
  "/admin/content",
  "/admin/products",
  "/admin/inventory",
  "/admin/orders",
  "/admin/shipping",
  "/admin/coupons",
  "/admin/banners",
  "/admin/quiz",
  "/admin/media",
  "/admin/campaigns",
  "/admin/loyalty",
  "/admin/analytics",
  "/admin/settings",
]);

function normalizeRoute(pathname: string): AdminRoute {
  const clean = pathname.replace(/\/+$/, "") || "/admin";
  return (VALID_ROUTES.has(clean) ? clean : "/admin") as AdminRoute;
}

function AdminRouter() {
  const { loading, configured, session, isAuthorizedAdmin, recovering } = useAdminAuth();
  const [route, setRoute] = useState<AdminRoute>(() => normalizeRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: AdminRoute) => {
    const target = normalizeRoute(to);
    if (window.location.pathname !== target) {
      window.history.pushState(null, "", target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0]">
        <div className="w-full max-w-md"><SkeletonRows rows={4} /></div>
      </div>
    );
  }

  // Always require configured Supabase Auth + admin_users membership
  if (!configured || !session || !isAuthorizedAdmin) {
    return (
      <Suspense fallback={<SkeletonRows rows={4} />}>
        <LoginPage navigate={navigate} />
      </Suspense>
    );
  }

  if (recovering || route === "/admin/login") {
    return (
      <Suspense fallback={<SkeletonRows rows={4} />}>
        <LoginPage navigate={navigate} />
      </Suspense>
    );
  }

  const renderPage = () => {
    switch (route) {
      case "/admin": return <OverviewPage navigate={navigate} />;
      case "/admin/homepage": return <HomepageBuilderPage />;
      case "/admin/content": return <ContentPage />;
      case "/admin/products": return <ProductsPage />;
      case "/admin/inventory": return <InventoryPage />;
      case "/admin/orders": return <OrdersPage />;
      case "/admin/shipping": return <ShippingPage />;
      case "/admin/coupons": return <CouponsPage />;
      case "/admin/banners": return <BannersPage />;
      case "/admin/quiz": return <QuizPage />;
      case "/admin/media": return <MediaPage />;
      case "/admin/campaigns": return <CampaignsPage />;
      case "/admin/loyalty": return <LoyaltyPage />;
      case "/admin/analytics": return <AnalyticsPage />;
      case "/admin/settings": return <SettingsPage />;
      default: return <OverviewPage navigate={navigate} />;
    }
  };

  return (
    <AdminLayout route={route} navigate={navigate}>
      <Suspense fallback={<SkeletonRows rows={6} />}>
        {renderPage()}
      </Suspense>
    </AdminLayout>
  );
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminToastProvider>
        <AdminRouter />
      </AdminToastProvider>
    </AdminAuthProvider>
  );
}
