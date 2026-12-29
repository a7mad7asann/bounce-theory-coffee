import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, SlidersHorizontal, History } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { formatCairoDateTime } from "../../lib/cairoTime";
import type { AdminProductVariant } from "../../types/storefront";
import {
  Card,
  EmptyState,
  Field,
  InventoryStatusBadge,
  Modal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  inputClass,
} from "../components/AdminUI";

const REASON_LABELS: Record<string, string> = {
  manual_adjustment: "تعديل يدوي",
  restock: "تزويد مخزون",
  damage: "تالف",
  order_confirmed: "خصم لتأكيد طلب",
  order_cancelled_restore: "استرجاع لإلغاء طلب",
  returned_inspection: "مرتجع مفحوص صالح للبيع",
  audit_correction: "تسوية جرد",
};

export default function InventoryPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [tab, setTab] = useState<"stock" | "ledger">("stock");
  const [target, setTarget] = useState<AdminProductVariant | null>(null);
  const [deltaStr, setDeltaStr] = useState("10");
  const [reason, setReason] = useState("restock");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const variantsQ = useQuery({ queryKey: ["admin", "variants"], queryFn: adminService.listVariants });
  const movementsQ = useQuery({ queryKey: ["admin", "inventory-movements"], queryFn: adminService.listInventoryMovements });

  const submitAdjustment = async () => {
    if (!target) return;
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لتعديل المخزون فعليًا.");
      return;
    }
    const delta = parseInt(deltaStr, 10);
    if (!Number.isInteger(delta) || delta === 0) {
      push("error", "أدخل رقمًا صحيحًا غير الصفر (موجب للإضافة أو سالب للخصم).");
      return;
    }
    setSaving(true);
    try {
      const res = await adminService.adjustInventory(accessToken, {
        variantId: target.id,
        delta,
        reason,
        note: note.trim(),
      });
      await qc.invalidateQueries({ queryKey: ["admin", "variants"] });
      await qc.invalidateQueries({ queryKey: ["admin", "inventory-movements"] });
      push("success", `تم تحديث المخزون بنجاح. الرصيد الجديد: ${res.stock_qty} عبوة.`);
      setTarget(null);
      setNote("");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل تعديل المخزون.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="إدارة المخزون والحركات"
        description="متابعة التوفر، منع الرصيد السالب، وسجل كامل لكل إضافة أو خصم أو مرتجع"
        actions={
          <div className="flex gap-2">
            <button type="button" onClick={() => setTab("stock")} className={`min-h-10 rounded-xl px-4 text-sm font-bold ${tab === "stock" ? "bg-[#482819] text-white" : "border border-[#E8E2D8] bg-white"}`}>
              الأرصدة الحالية
            </button>
            <button type="button" onClick={() => setTab("ledger")} className={`min-h-10 inline-flex items-center gap-1.5 rounded-xl px-4 text-sm font-bold ${tab === "ledger" ? "bg-[#482819] text-white" : "border border-[#E8E2D8] bg-white"}`}>
              <History className="size-4" /> سجل الحركات
            </button>
          </div>
        }
      />
      {!configured && <SetupNotice />}

      {tab === "stock" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D8] bg-[#FAF8F4] text-xs text-[#6B5447]">
                  <th className="px-4 py-3 text-start font-bold">المنتج</th>
                  <th className="px-4 py-3 text-start font-bold">SKU</th>
                  <th className="px-4 py-3 text-start font-bold">الوزن</th>
                  <th className="px-4 py-3 text-start font-bold">الرصيد المتاح</th>
                  <th className="px-4 py-3 text-start font-bold">حد التنبيه</th>
                  <th className="px-4 py-3 text-start font-bold">الحالة</th>
                  <th className="px-4 py-3 text-end font-bold">تعديل</th>
                </tr>
              </thead>
              <tbody>
                {(variantsQ.data ?? []).map((v) => (
                  <tr key={v.id} className="border-b border-[#E8E2D8]/60 last:border-0">
                    <td className="px-4 py-3 font-bold">{v.nameAr}</td>
                    <td className="px-4 py-3 font-mono text-xs">{v.sku}</td>
                    <td className="px-4 py-3">{v.size}</td>
                    <td className="px-4 py-3 text-base font-bold tabular-nums">{v.stockQty}</td>
                    <td className="px-4 py-3 text-xs text-[#7B6557]">{v.lowStockThreshold}</td>
                    <td className="px-4 py-3"><InventoryStatusBadge status={v.inventoryStatus} /></td>
                    <td className="px-4 py-3 text-end">
                      <SecondaryButton onClick={() => { setTarget(v); setDeltaStr("10"); setReason("restock"); }}>
                        <SlidersHorizontal className="size-3.5" /> تعديل الرصيد
                      </SecondaryButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden p-4">
          {(movementsQ.data ?? []).length === 0 ? (
            <EmptyState title="لا توجد حركات مخزون بعد" description="كل عملية تزويد أو تأكيد طلب أو إلغاء أو مرتجع ستظهر هنا مع التاريخ والسبب." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-[#E8E2D8] text-xs text-[#6B5447]">
                    <th className="px-3 py-2.5 text-start font-bold">SKU</th>
                    <th className="px-3 py-2.5 text-start font-bold">التغيير</th>
                    <th className="px-3 py-2.5 text-start font-bold">الرصيد بعد</th>
                    <th className="px-3 py-2.5 text-start font-bold">السبب</th>
                    <th className="px-3 py-2.5 text-start font-bold">ملاحظة</th>
                    <th className="px-3 py-2.5 text-start font-bold">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {(movementsQ.data ?? []).map((m) => (
                    <tr key={m.id} className="border-b border-[#E8E2D8]/60 last:border-0">
                      <td className="px-3 py-2.5 font-mono text-xs">{m.sku ?? m.variantId.slice(0, 8)}</td>
                      <td className={`px-3 py-2.5 font-bold ${m.delta > 0 ? "text-[#48735A]" : "text-[#9A342A]"}`}>
                        <span className="inline-flex items-center gap-1" dir="ltr">
                          {m.delta > 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownLeft className="size-3.5" />}
                          {m.delta > 0 ? `+${m.delta}` : m.delta}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-bold tabular-nums">{m.balanceAfter}</td>
                      <td className="px-3 py-2.5 text-xs">{REASON_LABELS[m.reason] ?? m.reason}</td>
                      <td className="px-3 py-2.5 text-xs text-[#6B5447]">{m.note || "—"}</td>
                      <td className="px-3 py-2.5 text-xs text-[#7B6557]">{formatCairoDateTime(m.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Modal open={Boolean(target)} title={target ? `تعديل مخزون ${target.nameAr} · ${target.size}` : ""} onClose={() => setTarget(null)}>
        {target && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#FAF8F4] p-3 text-sm">
              الرصيد الحالي: <strong className="text-lg">{target.stockQty}</strong> عبوة
            </div>
            <Field label="الفرق (موجب للإضافة مثل 20، سالب للخصم مثل -5)">
              <input type="number" dir="ltr" value={deltaStr} onChange={(e) => setDeltaStr(e.target.value)} className={inputClass} />
            </Field>
            <Field label="السبب">
              <select value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass}>
                <option value="restock">تزويد مخزون جديد</option>
                <option value="manual_adjustment">تعديل يدوي</option>
                <option value="returned_inspection">مرتجع مفحوص صالح للبيع</option>
                <option value="damage">تالف / فاقد</option>
                <option value="audit_correction">تسوية جرد</option>
              </select>
            </Field>
            <Field label="ملاحظة (اختياري)">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="رقم الفاتورة أو سبب التعديل…" className={inputClass} />
            </Field>
            <div className="flex justify-end gap-2">
              <SecondaryButton onClick={() => setTarget(null)}>إلغاء</SecondaryButton>
              <PrimaryButton disabled={saving} onClick={() => void submitAdjustment()}>
                {saving ? "جاري الحفظ…" : "تنفيذ الحركة"}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
