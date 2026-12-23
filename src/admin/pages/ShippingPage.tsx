import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Search, CheckSquare, Square } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { egpToPiastres, formatEGP, piastresToEgpInput } from "../../lib/money";
import type { ShippingZone } from "../../types/storefront";
import {
  Card,
  Field,
  Modal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  ToggleSwitch,
  inputClass,
} from "../components/AdminUI";

export default function ShippingPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<ShippingZone | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [fee, setFee] = useState("0");
  const [actualCost, setActualCost] = useState("0");
  const [etaAr, setEtaAr] = useState("");
  const [etaEn, setEtaEn] = useState("");
  const [freeThreshold, setFreeThreshold] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const zonesQ = useQuery({ queryKey: ["admin", "shipping"], queryFn: adminService.listShippingZones });
  const allZones = zonesQ.data ?? [];
  const enabledCount = allZones.filter((z) => z.enabled).length;

  const openEdit = (z: ShippingZone) => {
    setEditing(z);
    setEnabled(z.enabled);
    setFee(piastresToEgpInput(z.feePiastres));
    setActualCost(piastresToEgpInput(z.actualCostPiastres ?? 0));
    setEtaAr(z.estimatedDeliveryAr);
    setEtaEn(z.estimatedDeliveryEn);
    setFreeThreshold(piastresToEgpInput(z.freeShippingThresholdPiastres));
    setNotes(z.notes);
  };

  const toggleZone = async (z: ShippingZone) => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لحفظ حالة تفعيل المحافظات.");
      return;
    }
    const nextEnabled = !z.enabled;
    setTogglingId(z.id);
    try {
      await adminService.updateShippingZone(z.id, { enabled: nextEnabled });
      await qc.invalidateQueries({ queryKey: ["admin", "shipping"] });
      push("success", nextEnabled ? `تم تفعيل التوصيل إلى ${z.nameAr}.` : `تم إيقاف التوصيل إلى ${z.nameAr}.`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل تحديث المحافظة.");
    } finally {
      setTogglingId(null);
    }
  };

  const save = async () => {
    if (!editing) return;
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لحفظ أسعار الشحن.");
      return;
    }
    setSaving(true);
    try {
      await adminService.updateShippingZone(editing.id, {
        enabled,
        feePiastres: egpToPiastres(fee) ?? 0,
        actualCostPiastres: egpToPiastres(actualCost) ?? 0,
        estimatedDeliveryAr: etaAr,
        estimatedDeliveryEn: etaEn,
        freeShippingThresholdPiastres: freeThreshold ? egpToPiastres(freeThreshold) : null,
        notes,
      });
      await qc.invalidateQueries({ queryKey: ["admin", "shipping"] });
      setEditing(null);
      push("success", `تم تحديث شحن ${editing.nameAr}.`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل التحديث.");
    } finally {
      setSaving(false);
    }
  };

  const zones = allZones.filter((z) => {
    if (filter === "enabled" && !z.enabled) return false;
    if (filter === "disabled" && z.enabled) return false;
    if (search.trim() && !`${z.nameAr} ${z.nameEn} ${z.governorateCode}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        title="إدارة الشحن (27 محافظة)"
        description="علّم على المحافظات المتاح التوصيل إليها مباشرة من الجدول — القائمة المنسدلة في الموقع تعرض المحافظات المفعّلة فقط مع سعر الشحن"
        actions={
          <span className="inline-flex items-center rounded-full border border-[#48735A]/30 bg-[#48735A]/10 px-3.5 py-1.5 text-xs font-bold text-[#2E523D]">
            متاح التوصيل إلى: {enabledCount} / {allZones.length || 27} محافظة
          </span>
        }
      />
      {!configured && <SetupNotice />}

      <Card className="mb-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#9A887A]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث عن محافظة…" className={`${inputClass} ps-9`} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              ["all", `الكل (${allZones.length})`],
              ["enabled", `متاح التوصيل (${enabledCount})`],
              ["disabled", `غير مفعّل (${allZones.length - enabledCount})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-10 rounded-xl px-3.5 text-xs font-bold ${
                  filter === key
                    ? "bg-[#482819] text-white"
                    : "border border-[#E8E2D8] bg-white text-[#4D382D] hover:bg-[#FAF7F2]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-sm">
            <thead>
              <tr className="border-b border-[#E8E2D8] bg-[#FAF8F4] text-xs text-[#6B5447]">
                <th className="w-28 px-4 py-3 text-start font-bold">متاح للتوصيل</th>
                <th className="px-4 py-3 text-start font-bold">المحافظة</th>
                <th className="px-4 py-3 text-start font-bold">الكود</th>
                <th className="px-4 py-3 text-start font-bold">سعر الشحن للعميل</th>
                <th className="px-4 py-3 text-start font-bold">التكلفة الفعلية</th>
                <th className="px-4 py-3 text-start font-bold">الشحن المجاني فوق</th>
                <th className="px-4 py-3 text-start font-bold">المدة المتوقعة</th>
                <th className="px-4 py-3 text-end font-bold">السعر والتفاصيل</th>
              </tr>
            </thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z.id} className={`border-b border-[#E8E2D8]/60 last:border-0 ${z.enabled ? "bg-[#F4F8F5]/60" : ""}`}>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={z.enabled}
                      aria-label={z.enabled ? `إلغاء تفعيل التوصيل إلى ${z.nameAr}` : `تفعيل التوصيل إلى ${z.nameAr}`}
                      disabled={togglingId === z.id}
                      onClick={() => void toggleZone(z)}
                      className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-bold hover:bg-[#EFEBE3] disabled:opacity-50"
                    >
                      {z.enabled ? (
                        <CheckSquare className="size-5 text-[#48735A]" />
                      ) : (
                        <Square className="size-5 text-[#9A887A]" />
                      )}
                      <span className={z.enabled ? "text-[#2E523D]" : "text-[#7B6557]"}>
                        {z.enabled ? "متاح" : "مغلق"}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3 font-bold">
                    {z.nameAr} <span className="text-xs font-normal text-[#7B6557]">({z.nameEn})</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{z.governorateCode}</td>
                  <td className="px-4 py-3 font-bold">{formatEGP(z.feePiastres)}</td>
                  <td className="px-4 py-3 text-[#6B5447]">{formatEGP(z.actualCostPiastres ?? 0)}</td>
                  <td className="px-4 py-3 text-xs">{z.freeShippingThresholdPiastres ? formatEGP(z.freeShippingThresholdPiastres) : "—"}</td>
                  <td className="px-4 py-3 text-xs text-[#6B5447]">{z.estimatedDeliveryAr || "—"}</td>
                  <td className="px-4 py-3 text-end">
                    <SecondaryButton onClick={() => openEdit(z)}><Edit3 className="size-3.5" /> تعديل</SecondaryButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={Boolean(editing)} title={editing ? `إعدادات شحن ${editing.nameAr}` : ""} onClose={() => setEditing(null)}>
        <div className="space-y-4">
          <ToggleSwitch checked={enabled} onChange={setEnabled} label="تفعيل التوصيل لهذه المحافظة" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="سعر الشحن للعميل (ج.م)">
              <input type="number" min="0" step="1" dir="ltr" value={fee} onChange={(e) => setFee(e.target.value)} className={inputClass} />
            </Field>
            <Field label="التكلفة الفعلية عليك (ج.م)">
              <input type="number" min="0" step="1" dir="ltr" value={actualCost} onChange={(e) => setActualCost(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label="حد الشحن المجاني (اختياري، ج.م)">
            <input type="number" min="0" dir="ltr" value={freeThreshold} onChange={(e) => setFreeThreshold(e.target.value)} placeholder="مثال: 500" className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="المدة المتوقعة (عربي)">
              <input value={etaAr} onChange={(e) => setEtaAr(e.target.value)} placeholder="٢–٣ أيام عمل" className={inputClass} />
            </Field>
            <Field label="ETA (English)">
              <input dir="ltr" value={etaEn} onChange={(e) => setEtaEn(e.target.value)} placeholder="2–3 business days" className={inputClass} />
            </Field>
          </div>
          <Field label="ملاحظات داخلية">
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex justify-end gap-2">
            <SecondaryButton onClick={() => setEditing(null)}>إلغاء</SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void save()}>{saving ? "جاري الحفظ…" : "حفظ"}</PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
