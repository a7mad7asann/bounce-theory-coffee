import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  LayoutTemplate,
  FileText,
  Package,
  Warehouse,
  ShoppingBag,
  Truck,
  TicketPercent,
  Megaphone,
  HelpCircle,
  Image as ImageIcon,
  TrendingUp,
  Gift,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  PanelRightClose,
  PanelRightOpen,
  ExternalLink,
  ChevronLeft,
} from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import type { AdminRoute } from "../types";

export const NAV_GROUPS: {
  title: string;
  items: { route: AdminRoute; label: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    title: "الرئيسية والمحتوى",
    items: [
      { route: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
      { route: "/admin/homepage", label: "محرر الصفحة الرئيسية", icon: LayoutTemplate },
      { route: "/admin/content", label: "إدارة كل النصوص", icon: FileText },
      { route: "/admin/banners", label: "البانرات الترويجية", icon: Megaphone },
      { route: "/admin/quiz", label: "اختبار اكتشف قهوتك", icon: HelpCircle },
      { route: "/admin/media", label: "مكتبة الوسائط", icon: ImageIcon },
    ],
  },
  {
    title: "المتجر والطلبات",
    items: [
      { route: "/admin/products", label: "المنتجات والأنواع", icon: Package },
      { route: "/admin/inventory", label: "المخزون والحركات", icon: Warehouse },
      { route: "/admin/orders", label: "الطلبات وواتساب", icon: ShoppingBag },
      { route: "/admin/shipping", label: "الشحن (27 محافظة)", icon: Truck },
      { route: "/admin/coupons", label: "الكوبونات والخصومات", icon: TicketPercent },
    ],
  },
  {
    title: "النمو والإعدادات",
    items: [
      { route: "/admin/campaigns", label: "الحملات والتتبع", icon: TrendingUp },
      { route: "/admin/loyalty", label: "نقاط الولاء", icon: Gift },
      { route: "/admin/analytics", label: "المبيعات والأرباح", icon: BarChart3 },
      { route: "/admin/settings", label: "إعدادات الموقع", icon: Settings },
    ],
  },
];

export const ROUTE_LABELS: Record<AdminRoute, string> = NAV_GROUPS.flatMap((g) => g.items).reduce(
  (acc, item) => {
    acc[item.route] = item.label;
    return acc;
  },
  { "/admin/login": "تسجيل الدخول" } as Record<AdminRoute, string>
);

export default function AdminLayout({
  route,
  navigate,
  children,
}: {
  route: AdminRoute;
  navigate: (to: AdminRoute) => void;
  children: ReactNode;
}) {
  const { signOut, configured, session } = useAdminAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNav = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className={`flex h-16 shrink-0 items-center border-b border-[#E8E2D8] px-4 ${collapsed && !isMobile ? "justify-center" : "justify-between"}`}>
        {(!collapsed || isMobile) && (
          <button type="button" onClick={() => navigate("/admin")} className="flex items-center gap-2.5">
            <img src="/sokoon/Sokoon-Header.svg" alt="سُكون" className="h-9 w-auto" />
          </button>
        )}
        {isMobile ? (
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="إغلاق القائمة" className="grid size-9 place-items-center rounded-xl hover:bg-[#F7F5F0]">
            <X className="size-5 text-[#38251C]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "توسيع القائمة" : "طي القائمة"}
            className="grid size-9 place-items-center rounded-xl text-[#6B5447] hover:bg-[#F7F5F0]"
          >
            {collapsed ? <PanelRightOpen className="size-4" /> : <PanelRightClose className="size-4" />}
          </button>
        )}
      </div>

      <nav className="admin-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-3 text-[11px] font-bold text-[#8E7768]">{group.title}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    title={collapsed && !isMobile ? item.label : undefined}
                    onClick={() => {
                      navigate(item.route);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-[#482819] text-white shadow-sm"
                        : "text-[#4D382D] hover:bg-[#F7F5F0]"
                    } ${collapsed && !isMobile ? "justify-center px-2" : ""}`}
                  >
                    <Icon className={`size-4.5 shrink-0 ${active ? "text-[#F2C66D]" : "text-[#7B6557]"}`} />
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E8E2D8] p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={`mb-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#6B5447] hover:bg-[#F7F5F0] ${collapsed && !isMobile ? "justify-center" : ""}`}
        >
          <ExternalLink className="size-4 shrink-0" />
          {(!collapsed || isMobile) && <span>عرض الموقع العام</span>}
        </a>
        {session && (
          <button
            type="button"
            onClick={() => void signOut()}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#9A342A] hover:bg-[#9A342A]/8 ${collapsed && !isMobile ? "justify-center" : ""}`}
          >
            <LogOut className="size-4 shrink-0" />
            {(!collapsed || isMobile) && <span>تسجيل الخروج</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F5F0] text-[#38251C]" dir="rtl">
      {/* Desktop right-side sidebar */}
      <aside className={`hidden shrink-0 border-e border-[#E8E2D8] bg-white lg:sticky lg:top-0 lg:block lg:h-screen ${collapsed ? "lg:w-[74px]" : "lg:w-64"}`}>
        {renderNav(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] bg-white shadow-2xl">{renderNav(true)}</div>
          <div className="flex-1 bg-[#2A170E]/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E8E2D8] bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#E8E2D8] bg-white lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <button type="button" onClick={() => navigate("/admin")} className="hidden font-semibold text-[#7B6557] hover:text-[#38251C] sm:inline">
                لوحة الإدارة
              </button>
              <ChevronLeft className="hidden size-4 text-[#B5A598] sm:inline" />
              <span className="truncate font-bold text-[#38251C]">{ROUTE_LABELS[route]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold sm:inline-flex ${
                configured
                  ? "border-[#48735A]/30 bg-[#48735A]/10 text-[#2E523D]"
                  : "border-[#9A572D]/30 bg-[#9A572D]/10 text-[#7A3F1A]"
              }`}
            >
              <span className={`size-1.5 rounded-full ${configured ? "bg-[#48735A]" : "bg-[#9A572D]"}`} />
              {configured ? "متصل بقاعدة البيانات" : "وضع المعاينة المحلية"}
            </span>
            {session?.user?.email && (
              <span className="hidden max-w-[180px] truncate rounded-xl bg-[#F7F5F0] px-3 py-1.5 text-xs font-semibold text-[#6B5447] md:inline">
                {session.user.email}
              </span>
            )}
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate("/admin/login");
              }}
              aria-label="تسجيل الخروج"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#9A342A]/25 bg-[#FEF2F2] px-3 py-1.5 text-xs font-bold text-[#9A342A] hover:bg-[#FEE2E2]"
            >
              <LogOut className="size-3.5 shrink-0" />
              <span>خروج</span>
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
