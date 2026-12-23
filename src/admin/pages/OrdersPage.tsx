import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Download, Eye, MessageCircle } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { formatEGP } from "../../lib/money";
import { formatCairoDateTime } from "../../lib/cairoTime";
import type { OrderRecord, OrderStatus } from "../../types/storefront";
import {
  Card,
  EmptyState,
  Field,
  Modal,
  ORDER_STATUS_META,
  OrderStatusBadge,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  inputClass,
} from "../components/AdminUI";

const NEXT_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "shipped", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export default function OrdersPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [internalNotes, setInternalNotes] = useState("");
  const [transitionNote, setTransitionNote] = useState("");
  const [restockReturned, setRestockReturned] = useState(false);
  const [busy, setBusy] = useState(false);

  const ordersQ = useQuery({ queryKey: ["admin", "orders"], queryFn: adminService.listOrders });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (ordersQ.data ?? []).filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (q && !`${o.orderNo} ${o.governorateNameAr} ${o.couponCode ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [ordersQ.data, search, statusFilter]);

  const exportCsv = () => {
    const header = ["order_no", "status", "governorate", "subtotal_egp", "discount_egp", "shipping_egp", "total_egp", "coupon", "utm_campaign", "created_at"];
    const rows = filtered.map((o) => [
      o.orderNo,
      o.status,
      o.governorateNameEn,
      (o.subtotalPiastres / 100).toFixed(2),
      ((o.discountPiastres + o.loyaltyDiscountPiastres) / 100).toFixed(2),
      (o.shippingFeePiastres / 100).toFixed(2),
      (o.totalPiastres / 100).toFixed(2),
      o.couponCode ?? "",
      o.utmCampaign ?? "",
      o.createdAt,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sokoon-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const changeStatus = async (order: OrderRecord, toStatus: OrderStatus) => {
    setBusy(true);
    try {
      await adminService.transitionOrderStatus(accessToken, order.id, toStatus, transitionNote.trim(), restockReturned);
      await qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      await qc.invalidateQueries({ queryKey: ["admin", "variants"] });
      await qc.invalidateQueries({ queryKey: ["admin", "inventory-movements"] });
      setTransitionNote("");
      setRestockReturned(false);
      setSelected(null);
      push("success", `تم تحديث حالة الطلب ${order.orderNo} إلى «${ORDER_STATUS_META[toStatus].label}».`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل تغيير حالة الطلب.");
    } finally {
      setBusy(false);
    }
  };

  const saveNotes = async () => {
    if (!selected) return;
    try {
      await adminService.updateOrderInternalNotes(selected.id, internalNotes);
      await qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      push("success", "تم حفظ الملاحظات الداخلية.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "تعذّر حفظ الملاحظات.");
    }
  };

  return (
    <div>
      <PageHeader
        title="الطلبات وتأكيد واتساب"
        description="تُحفظ الطلبات معلّقة قبل فتح واتساب — يبدأ خصم المخزون مرة واحدة عند التأكيد اليدوي فقط"
        actions={
          <SecondaryButton onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="size-4" /> تصدير CSV
          </SecondaryButton>
        }
      />
      {!configured && <SetupNotice />}

      <Card className="mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#9A887A]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث برقم الطلب أو المحافظة أو الكوبون…" className={`${inputClass} ps-9`} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
            <option value="">كل الحالات</option>
            {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
              <option key={st} value={st}>{ORDER_STATUS_META[st].label}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="لا توجد طلبات مسجّلة"
              description="لا نستخدم بيانات طلبات وهمية. الطلبات الحقيقية ستظهر هنا فور إنشائها من السلة."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D8] bg-[#FAF8F4] text-xs text-[#6B5447]">
                  <th className="px-4 py-3 text-start font-bold">رقم الطلب</th>
                  <th className="px-4 py-3 text-start font-bold">المحافظة</th>
                  <th className="px-4 py-3 text-start font-bold">الأصناف</th>
                  <th className="px-4 py-3 text-start font-bold">الإجمالي</th>
                  <th className="px-4 py-3 text-start font-bold">الكوبون / الحملة</th>
                  <th className="px-4 py-3 text-start font-bold">الحالة</th>
                  <th className="px-4 py-3 text-start font-bold">التاريخ</th>
                  <th className="px-4 py-3 text-end font-bold">التفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} className="border-b border-[#E8E2D8]/60 last:border-0">
                    <td className="px-4 py-3 font-mono font-bold text-[#482819]">{o.orderNo}</td>
                    <td className="px-4 py-3">{o.governorateNameAr}</td>
                    <td className="px-4 py-3">{o.items.reduce((s, i) => s + i.quantity, 0)} عبوة</td>
                    <td className="px-4 py-3 font-bold">{formatEGP(o.totalPiastres)}</td>
                    <td className="px-4 py-3 text-xs">
                      {o.couponCode && <span className="me-1 rounded bg-[#48735A]/12 px-1.5 py-0.5 font-mono font-bold text-[#2E523D]">{o.couponCode}</span>}
                      {o.utmCampaign && <span className="rounded bg-[#9A572D]/12 px-1.5 py-0.5 font-mono text-[#7A3F1A]">{o.utmCampaign}</span>}
                    </td>
                    <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-xs text-[#7B6557]">{formatCairoDateTime(o.createdAt)}</td>
                    <td className="px-4 py-3 text-end">
                      <SecondaryButton onClick={() => { setSelected(o); setInternalNotes(o.internalNotes || ""); }}>
                        <Eye className="size-3.5" /> عرض
                      </SecondaryButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={Boolean(selected)} title={selected ? `تفاصيل الطلب ${selected.orderNo}` : ""} onClose={() => setSelected(null)} maxWidth="max-w-2xl">
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F4] p-3">
              <OrderStatusBadge status={selected.status} />
              <span className="text-xs text-[#6B5447]">
                المخزون: {selected.stockDeducted ? (selected.stockRestored ? "تم الاسترجاع" : "مخصوم") : "لم يُخصم بعد"}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold">الأصناف (لقطة أسعار وتكاليف وقت الطلب)</h3>
              {selected.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-[#E8E2D8] p-3 text-sm">
                  <div>
                    <p className="font-bold">{item.nameAr} · {item.size}</p>
                    <p className="font-mono text-[11px] text-[#7B6557]">{item.sku} × {item.quantity} (تكلفة الوحدة: {formatEGP(item.unitCostPiastres)})</p>
                  </div>
                  <span className="font-bold">{formatEGP(item.lineTotalPiastres)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-xl bg-[#FAF8F4] p-4 text-sm">
              <div className="flex justify-between"><span>إجمالي المنتجات</span><strong>{formatEGP(selected.subtotalPiastres)}</strong></div>
              {selected.discountPiastres > 0 && <div className="flex justify-between text-[#48735A]"><span>خصم الكوبون ({selected.couponCode})</span><strong>−{formatEGP(selected.discountPiastres)}</strong></div>}
              {selected.loyaltyDiscountPiastres > 0 && <div className="flex justify-between text-[#48735A]"><span>خصم نقاط الولاء</span><strong>−{formatEGP(selected.loyaltyDiscountPiastres)}</strong></div>}
              <div className="flex justify-between"><span>الشحن ({selected.governorateNameAr})</span><strong>{formatEGP(selected.shippingFeePiastres)}</strong></div>
              <div className="flex justify-between border-t border-[#E8E2D8] pt-2 text-base font-bold"><span>الإجمالي النهائي</span><span>{formatEGP(selected.totalPiastres)}</span></div>
            </div>

            {selected.whatsappMessage && (
              <div className="space-y-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold"><MessageCircle className="size-4 text-[#48735A]" /> رسالة واتساب المحفوظة</h3>
                <pre className="whitespace-pre-wrap rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] p-3 font-sans text-xs leading-6">{selected.whatsappMessage}</pre>
              </div>
            )}

            <div className="space-y-2">
              <Field label="ملاحظات داخلية (خاصة بالإدارة)">
                <textarea rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className={inputClass} />
              </Field>
              <SecondaryButton onClick={() => void saveNotes()}>حفظ الملاحظات الداخلية</SecondaryButton>
            </div>

            {NEXT_TRANSITIONS[selected.status].length > 0 && (
              <div className="space-y-3 border-t border-[#E8E2D8] pt-4">
                <h3 className="text-sm font-bold">تغيير حالة الطلب</h3>
                <Field label="سبب أو ملاحظة التحويل (اختياري)">
                  <input value={transitionNote} onChange={(e) => setTransitionNote(e.target.value)} className={inputClass} />
                </Field>
                {NEXT_TRANSITIONS[selected.status].includes("returned") && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#482819]">
                    <input type="checkbox" checked={restockReturned} onChange={(e) => setRestockReturned(e.target.checked)} />
                    تم فحص المرتجع وهو صالح لإرجاعه للمخزون
                  </label>
                )}
                <div className="flex flex-wrap gap-2">
                  {NEXT_TRANSITIONS[selected.status].map((next) => (
                    <PrimaryButton
                      key={next}
                      disabled={busy}
                      onClick={() => void changeStatus(selected, next)}
                      className={next === "cancelled" || next === "returned" ? "!bg-[#9A342A] hover:!bg-[#7D261D]" : ""}
                    >
                      تحويل إلى: {ORDER_STATUS_META[next].label}
                    </PrimaryButton>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
