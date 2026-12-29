import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ShoppingBag,
  Banknote,
  Package,
  AlertTriangle,
  TrendingUp,
  TicketPercent,
  Megaphone,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { formatEGP } from "../../lib/money";
import { formatCairoDateTime } from "../../lib/cairoTime";
import {
  Card,
  EmptyState,
  InventoryStatusBadge,
  OrderStatusBadge,
  PageHeader,
  SetupNotice,
  StatCard,
  inputClass,
} from "../components/AdminUI";
import type { AdminRoute } from "../types";
import OccasionRemindersCard from "../components/OccasionRemindersCard";

type DatePreset = "today" | "yesterday" | "7d" | "30d" | "this_month" | "prev_month" | "custom";

function getRangeBounds(preset: DatePreset, customFrom: string, customTo: string): [Date, Date] {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  switch (preset) {
    case "today":
      return [startOfDay(now), endOfDay(now)];
    case "yesterday": {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return [startOfDay(y), endOfDay(y)];
    }
    case "7d": {
      const s = new Date(now);
      s.setDate(s.getDate() - 6);
      return [startOfDay(s), endOfDay(now)];
    }
    case "this_month":
      return [new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0), endOfDay(now)];
    case "prev_month":
      return [
        new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0),
        new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59),
      ];
    case "custom":
      return [
        customFrom ? startOfDay(new Date(customFrom)) : new Date(now.getFullYear(), now.getMonth(), 1),
        customTo ? endOfDay(new Date(customTo)) : endOfDay(now),
      ];
    case "30d":
    default: {
      const s = new Date(now);
      s.setDate(s.getDate() - 29);
      return [startOfDay(s), endOfDay(now)];
    }
  }
}

export default function OverviewPage({ navigate }: { navigate: (to: AdminRoute) => void }) {
  const { configured } = useAdminAuth();
  const [preset, setPreset] = useState<DatePreset>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const ordersQ = useQuery({ queryKey: ["admin", "orders"], queryFn: adminService.listOrders });
  const variantsQ = useQuery({ queryKey: ["admin", "variants"], queryFn: adminService.listVariants });
  const couponsQ = useQuery({ queryKey: ["admin", "coupons"], queryFn: adminService.listCoupons });
  const campaignsQ = useQuery({ queryKey: ["admin", "campaigns"], queryFn: adminService.listCampaigns });

  const [from, to] = useMemo(() => getRangeBounds(preset, customFrom, customTo), [preset, customFrom, customTo]);

  const metrics = useMemo(() => {
    const orders = (ordersQ.data ?? []).filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= from.getTime() && t <= to.getTime();
    });
    const delivered = orders.filter((o) => o.status === "delivered");
    const pending = orders.filter((o) => o.status === "pending");
    const confirmed = orders.filter((o) => o.status === "confirmed" || o.status === "preparing" || o.status === "shipped");
    const cancelled = orders.filter((o) => o.status === "cancelled");

    const netProductRevenue = delivered.reduce(
      (s, o) => s + Math.max(0, o.subtotalPiastres - o.discountPiastres - o.loyaltyDiscountPiastres),
      0
    );
    const cogs = delivered.reduce(
      (s, o) => s + o.items.reduce((is, item) => is + item.unitCostPiastres * item.quantity, 0),
      0
    );
    const grossProfit = netProductRevenue - cogs;
    const avgOrderValue = delivered.length ? Math.round(netProductRevenue / delivered.length) : 0;

    // Daily trend
    const dayMap = new Map<string, { day: string; sales: number; orders: number }>();
    for (const o of orders) {
      const key = new Date(o.createdAt).toLocaleDateString("ar-EG", { month: "short", day: "numeric" });
      const prev = dayMap.get(key) ?? { day: key, sales: 0, orders: 0 };
      prev.orders += 1;
      if (o.status === "delivered") {
        prev.sales += (o.subtotalPiastres - o.discountPiastres - o.loyaltyDiscountPiastres) / 100;
      }
      dayMap.set(key, prev);
    }

    // Best sellers
    const prodMap = new Map<string, { name: string; qty: number }>();
    for (const o of delivered) {
      for (const item of o.items) {
        const key = `${item.nameAr} ${item.size}`;
        const prev = prodMap.get(key) ?? { name: key, qty: 0 };
        prev.qty += item.quantity;
        prodMap.set(key, prev);
      }
    }
    const bestSellers = Array.from(prodMap.values()).sort((a, b) => b.qty - a.qty).slice(0, 6);

    // By governorate
    const govMap = new Map<string, { gov: string; orders: number }>();
    for (const o of orders) {
      const prev = govMap.get(o.governorateNameAr) ?? { gov: o.governorateNameAr, orders: 0 };
      prev.orders += 1;
      govMap.set(o.governorateNameAr, prev);
    }
    const byGov = Array.from(govMap.values()).sort((a, b) => b.orders - a.orders).slice(0, 8);

    const variants = variantsQ.data ?? [];
    const availableCount = variants.filter((v) => v.inventoryStatus === "available").length;
    const lowStock = variants.filter((v) => v.inventoryStatus === "low_stock");
    const outOfStock = variants.filter((v) => v.inventoryStatus === "out_of_stock");
    const activeCoupons = (couponsQ.data ?? []).filter((c) => c.active).length;
    const activeCampaigns = (campaignsQ.data ?? []).filter((c) => c.status === "active");
    const adSpend = activeCampaigns.reduce((s, c) => s + c.actualSpendPiastres, 0);

    return {
      orders,
      deliveredCount: delivered.length,
      pendingCount: pending.length,
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      netProductRevenue,
      grossProfit,
      avgOrderValue,
      adSpend,
      totalVariants: variants.length,
      availableCount,
      lowStock,
      outOfStock,
      activeCoupons,
      activeCampaignsCount: activeCampaigns.length,
      trend: Array.from(dayMap.values()),
      bestSellers,
      byGov,
      recentOrders: (ordersQ.data ?? []).slice(0, 6),
    };
  }, [ordersQ.data, variantsQ.data, couponsQ.data, campaignsQ.data, from, to]);

  return (
    <div>
      <PageHeader
        title="نظرة عامة"
        description="ملخص الأداء الفعلي من قاعدة البيانات (توقيت القاهرة · الجنيه المصري)"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as DatePreset)}
              className={`${inputClass} !w-auto min-w-[160px]`}
            >
              <option value="today">اليوم</option>
              <option value="yesterday">أمس</option>
              <option value="7d">آخر 7 أيام</option>
              <option value="30d">آخر 30 يومًا</option>
              <option value="this_month">هذا الشهر</option>
              <option value="prev_month">الشهر السابق</option>
              <option value="custom">فترة مخصصة</option>
            </select>
            {preset === "custom" && (
              <>
                <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className={`${inputClass} !w-auto`} />
                <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className={`${inputClass} !w-auto`} />
              </>
            )}
          </div>
        }
      />

      {!configured && <SetupNotice />}

      {/* KPI Row 1: Financial & Orders */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="صافي مبيعات المنتجات (المسلّمة)"
          value={formatEGP(metrics.netProductRevenue)}
          sublabel={`${metrics.deliveredCount} طلب مسلّم`}
          icon={<Banknote className="size-5" />}
          tone="success"
        />
        <StatCard
          label="إجمالي الربح (قبل الشحن والإعلان)"
          value={formatEGP(metrics.grossProfit)}
          sublabel={`متوسط الطلب: ${formatEGP(metrics.avgOrderValue)}`}
          icon={<TrendingUp className="size-5" />}
          tone="copper"
        />
        <StatCard
          label="طلبات معلّقة تنتظر التأكيد"
          value={metrics.pendingCount}
          sublabel={`مؤكد/تجهيز/شحن: ${metrics.confirmedCount}`}
          icon={<Clock className="size-5" />}
          tone="copper"
        />
        <StatCard
          label="طلبات ملغاة"
          value={metrics.cancelledCount}
          sublabel={`إجمالي الطلبات بالفترة: ${metrics.orders.length}`}
          icon={<XCircle className="size-5" />}
          tone="danger"
        />
      </div>

      {/* KPI Row 2: Catalog & Marketing */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="المنتجات / الأنواع (SKU)"
          value={metrics.totalVariants}
          sublabel={`متوفر: ${metrics.availableCount} · منخفض: ${metrics.lowStock.length}`}
          icon={<Package className="size-5" />}
        />
        <StatCard
          label="أصناف غير متوفرة (مخزون صفر)"
          value={metrics.outOfStock.length}
          sublabel="تظهر للزائر كـ «غير متوفر حاليًا»"
          icon={<AlertTriangle className="size-5" />}
          tone={metrics.outOfStock.length > 0 ? "danger" : "success"}
        />
        <StatCard
          label="الخصومات الفعالة"
          value={metrics.activeCoupons}
          sublabel="كوبونات نشطة حاليًا"
          icon={<TicketPercent className="size-5" />}
          tone="success"
        />
        <StatCard
          label="الحملات النشطة"
          value={metrics.activeCampaignsCount}
          sublabel={`الإنفاق الإعلاني: ${formatEGP(metrics.adSpend)}`}
          icon={<Megaphone className="size-5" />}
          tone="copper"
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 text-base font-bold">المبيعات والطلبات بمرور الوقت</h2>
          {metrics.trend.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="size-5" />}
              title="لا توجد طلبات مسجّلة في هذه الفترة"
              description="لا يتم عرض أرقام تجريبية — بمجرد وصول أول طلب حقيقي ستظهر المؤشرات تلقائيًا."
            />
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D8" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6B5447" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B5447" }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="sales" name="المبيعات (ج.م)" stroke="#482819" fill="#9A572D" fillOpacity={0.18} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-base font-bold">الطلبات حسب المحافظة</h2>
          {metrics.byGov.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="size-5" />}
              title="لا توجد بيانات محافظات بعد"
              description="بعد تفعيل مناطق الشحن واستلام طلبات، ستظهر أكثر المحافظات طلبًا هنا."
            />
          ) : (
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byGov}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D8" />
                  <XAxis dataKey="gov" tick={{ fontSize: 11, fill: "#6B5447" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B5447" }} />
                  <Tooltip />
                  <Bar dataKey="orders" name="الطلبات" fill="#48735A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Occasions & Discount Reminders */}
      <OccasionRemindersCard coupons={couponsQ.data ?? []} navigate={navigate} />

      {/* Bottom panels */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold">أحدث الطلبات</h2>
            <button type="button" onClick={() => navigate("/admin/orders")} className="text-xs font-bold text-[#9A572D] hover:underline">
              عرض الكل
            </button>
          </div>
          {metrics.recentOrders.length === 0 ? (
            <EmptyState title="لا توجد طلبات حتى الآن" description="عند إرسال أول طلب من سلة الموقع سيظهر هنا قبل فتح واتساب." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-[#E8E2D8] text-xs text-[#7B6557]">
                    <th className="py-2.5 text-start font-bold">رقم الطلب</th>
                    <th className="py-2.5 text-start font-bold">المحافظة</th>
                    <th className="py-2.5 text-start font-bold">الإجمالي</th>
                    <th className="py-2.5 text-start font-bold">الحالة</th>
                    <th className="py-2.5 text-start font-bold">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.recentOrders.map((o) => (
                    <tr key={o.id} className="border-b border-[#E8E2D8]/60 last:border-0">
                      <td className="py-3 font-mono font-bold text-[#482819]">{o.orderNo}</td>
                      <td className="py-3">{o.governorateNameAr}</td>
                      <td className="py-3 font-bold">{formatEGP(o.totalPiastres)}</td>
                      <td className="py-3"><OrderStatusBadge status={o.status} /></td>
                      <td className="py-3 text-xs text-[#7B6557]">{formatCairoDateTime(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold">تنبيهات المخزون</h2>
            <button type="button" onClick={() => navigate("/admin/inventory")} className="text-xs font-bold text-[#9A572D] hover:underline">
              إدارة المخزون
            </button>
          </div>
          {metrics.outOfStock.length === 0 && metrics.lowStock.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="size-5 text-[#48735A]" />}
              title="المخزون مستقر"
              description="لا توجد أصناف منخفضة أو نافدة حاليًا."
            />
          ) : (
            <div className="space-y-2.5">
              {[...metrics.outOfStock, ...metrics.lowStock].slice(0, 6).map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E2D8] p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{v.nameAr} · {v.size}</p>
                    <p className="font-mono text-[11px] text-[#7B6557]">{v.sku} — المتاح: {v.stockQty}</p>
                  </div>
                  <InventoryStatusBadge status={v.inventoryStatus} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
