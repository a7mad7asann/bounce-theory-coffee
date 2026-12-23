import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit3, TicketPercent } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { egpToPiastres, formatEGP, piastresToEgpInput } from "../../lib/money";
import { cairoInputToUtc, formatCairoDateTime, utcToCairoInput } from "../../lib/cairoTime";
import { COUPON_PREFILL_STORAGE_KEY, type CouponPrefill } from "../data/egyptOccasions";
import type { CouponRecord, CouponType } from "../../types/storefront";
import {
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  ToggleSwitch,
  inputClass,
} from "../components/AdminUI";

export default function CouponsPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [code, setCode] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [type, setType] = useState<CouponType>("percentage");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [active, setActive] = useState(true);
  const [stackable, setStackable] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const couponsQ = useQuery({ queryKey: ["admin", "coupons"], queryFn: adminService.listCoupons });

  // Consume optional 1-click prefill from the Overview Occasions & Discount Reminders card
  useEffect(() => {
    if (couponsQ.isLoading) return;
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(COUPON_PREFILL_STORAGE_KEY);
      if (raw) sessionStorage.removeItem(COUPON_PREFILL_STORAGE_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    try {
      const prefill = JSON.parse(raw) as CouponPrefill;
      if (!prefill?.code) return;
      const existing = (couponsQ.data ?? []).find(
        (c) => c.code.trim().toUpperCase() === prefill.code.trim().toUpperCase()
      );
      if (existing) {
        openEdit(existing);
      } else {
        setEditingId(undefined);
        setCode(prefill.code.toUpperCase());
        setTitleAr(prefill.titleAr || "");
        setType(prefill.discountType || "percentage");
        setValue(prefill.discountValue || "10");
        setMinOrder("0");
        setMaxDiscount("");
        setUsageLimit("");
        setStartsAt(prefill.startsAt || "");
        setEndsAt(prefill.endsAt || "");
        setActive(true);
        setStackable(false);
        setNotes(prefill.notes || "");
        setOpen(true);
      }
    } catch {
      // ignore malformed prefill
    }
  }, [couponsQ.isLoading, couponsQ.data]);

  const openNew = () => {
    setEditingId(undefined);
    setCode("");
    setTitleAr("");
    setType("percentage");
    setValue("10");
    setMinOrder("0");
    setMaxDiscount("");
    setUsageLimit("");
    setStartsAt("");
    setEndsAt("");
    setActive(true);
    setStackable(false);
    setNotes("");
    setOpen(true);
  };

  const openEdit = (c: CouponRecord) => {
    setEditingId(c.id);
    setCode(c.code);
    setTitleAr(c.titleAr);
    setType(c.discountType);
    setValue(c.discountType === "fixed" ? piastresToEgpInput(c.discountValue) : String(c.discountValue));
    setMinOrder(piastresToEgpInput(c.minOrderPiastres));
    setMaxDiscount(piastresToEgpInput(c.maxDiscountPiastres));
    setUsageLimit(c.usageLimit ? String(c.usageLimit) : "");
    setStartsAt(utcToCairoInput(c.startsAt));
    setEndsAt(utcToCairoInput(c.endsAt));
    setActive(c.active);
    setStackable(c.stackable);
    setNotes(c.notes);
    setOpen(true);
  };

  const save = async () => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لإنشاء الكوبونات.");
      return;
    }
    if (!code.trim()) {
      push("error", "أدخل كود الخصم.");
      return;
    }
    setSaving(true);
    try {
      await adminService.upsertCoupon({
        id: editingId,
        code: code.trim().toUpperCase(),
        titleAr,
        titleEn: "",
        discountType: type,
        discountValue: type === "fixed" ? (egpToPiastres(value) ?? 0) : type === "free_shipping" ? 0 : Math.min(100, Math.max(0, Number(value) || 0)),
        minOrderPiastres: egpToPiastres(minOrder) ?? 0,
        maxDiscountPiastres: maxDiscount ? egpToPiastres(maxDiscount) : null,
        usageLimit: usageLimit ? Math.max(1, parseInt(usageLimit, 10)) : null,
        startsAt: cairoInputToUtc(startsAt),
        endsAt: cairoInputToUtc(endsAt),
        active,
        stackable,
        applicableVariantIds: [],
        notes,
      });
      await qc.invalidateQueries({ queryKey: ["admin", "coupons"] });
      setOpen(false);
      push("success", "تم حفظ الكوبون بنجاح.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل حفظ الكوبون.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await adminService.deleteCoupon(id);
      await qc.invalidateQueries({ queryKey: ["admin", "coupons"] });
      push("success", "تم حذف الكوبون.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "تعذّر الحذف.");
    }
  };

  const toggleActive = async (c: CouponRecord) => {
    if (!configured) {
      push("warning", "أكمل ربط قاعدة البيانات أولاً لتفعيل أو إيقاف الكوبون.");
      return;
    }
    try {
      await adminService.upsertCoupon({ ...c, active: !c.active });
      await qc.invalidateQueries({ queryKey: ["admin", "coupons"] });
      push("success", !c.active ? `تم تفعيل الكوبون ${c.code}` : `تم إيقاف الكوبون ${c.code}`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "تعذّر تحديث حالة الكوبون.");
    }
  };

  return (
    <div>
      <PageHeader
        title="الكوبونات والخصومات"
        description="يتم التحقق من الصلاحية والحدود والجدولة على الخادم بتوقيت UTC لمنع أي تلاعب أو استخدام مزدوج"
        actions={<PrimaryButton onClick={openNew}><Plus className="size-4" /> إنشاء كوبون</PrimaryButton>}
      />
      {!configured && <SetupNotice />}

      <Card className="p-4">
        {(couponsQ.data ?? []).length === 0 ? (
          <EmptyState
            icon={<TicketPercent className="size-5" />}
            title="لا توجد كوبونات بعد"
            description="أنشئ كوبون نسبة مئوية أو مبلغ ثابت أو شحن مجاني وفعّله بجدولة دقيقة."
            action={<PrimaryButton onClick={openNew}><Plus className="size-4" /> إنشاء أول كوبون</PrimaryButton>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D8] text-xs text-[#6B5447]">
                  <th className="px-3 py-2.5 text-start font-bold">الكود</th>
                  <th className="px-3 py-2.5 text-start font-bold">القيمة</th>
                  <th className="px-3 py-2.5 text-start font-bold">الحد الأدنى</th>
                  <th className="px-3 py-2.5 text-start font-bold">الاستخدام</th>
                  <th className="px-3 py-2.5 text-start font-bold">الصلاحية (القاهرة)</th>
                  <th className="px-3 py-2.5 text-start font-bold">الحالة</th>
                  <th className="px-3 py-2.5 text-end font-bold">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {(couponsQ.data ?? []).map((c) => (
                  <tr key={c.id} className="border-b border-[#E8E2D8]/60 last:border-0">
                    <td className="px-3 py-3 font-mono font-bold text-[#482819]">{c.code}</td>
                    <td className="px-3 py-3 font-bold">
                      {c.discountType === "percentage" ? `${c.discountValue}%` : c.discountType === "fixed" ? formatEGP(c.discountValue) : "شحن مجاني"}
                    </td>
                    <td className="px-3 py-3">{formatEGP(c.minOrderPiastres)}</td>
                    <td className="px-3 py-3 text-xs">{c.usageCount} / {c.usageLimit ?? "∞"}</td>
                    <td className="px-3 py-3 text-xs text-[#6B5447]">
                      {c.startsAt ? formatCairoDateTime(c.startsAt) : "فوري"} ← {c.endsAt ? formatCairoDateTime(c.endsAt) : "مفتوح"}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => void toggleActive(c)}
                        title={c.active ? "اضغط لإيقاف الكوبون" : "اضغط لتفعيل الكوبون"}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                          c.active
                            ? "border-[#48735A]/30 bg-[#48735A]/12 text-[#2E523D] hover:bg-[#48735A]/20"
                            : "border-[#9A572D]/30 bg-[#FFF7ED] text-[#9A572D] hover:bg-[#FDEBD3]"
                        }`}
                      >
                        <span className={`size-1.5 rounded-full ${c.active ? "bg-[#48735A]" : "bg-[#9A572D]"}`} />
                        {c.active ? "مفعّل (إيقاف)" : "جاهز (تفعيل)"}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-end">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => openEdit(c)} className="rounded-lg border border-[#E8E2D8] p-2 hover:bg-[#F7F5F0]"><Edit3 className="size-4" /></button>
                        <button type="button" onClick={() => void remove(c.id)} className="rounded-lg border border-[#E8E2D8] p-2 text-[#9A342A] hover:bg-[#FEF2F2]"><Trash2 className="size-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} title={editingId ? "تعديل كوبون" : "إنشاء كوبون جديد"} onClose={() => setOpen(false)}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="كود الخصم">
              <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SOKOON10" className={inputClass} />
            </Field>
            <Field label="نوع الخصم">
              <select value={type} onChange={(e) => setType(e.target.value as CouponType)} className={inputClass}>
                <option value="percentage">نسبة مئوية (%)</option>
                <option value="fixed">مبلغ ثابت (ج.م)</option>
                <option value="free_shipping">شحن مجاني</option>
              </select>
            </Field>
          </div>
          {type !== "free_shipping" && (
            <Field label={type === "percentage" ? "النسبة (%)" : "قيمة الخصم (ج.م)"}>
              <input type="number" dir="ltr" min="0" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
            </Field>
          )}
          <div className="grid grid-cols-3 gap-3">
            <Field label="الحد الأدنى (ج.م)"><input type="number" dir="ltr" min="0" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} className={inputClass} /></Field>
            <Field label="سقف الخصم (ج.م)"><input type="number" dir="ltr" min="0" value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} className={inputClass} /></Field>
            <Field label="حد الاستخدام"><input type="number" dir="ltr" min="1" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="يبدأ (توقيت القاهرة)"><input type="datetime-local" dir="ltr" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={inputClass} /></Field>
            <Field label="ينتهي (توقيت القاهرة)"><input type="datetime-local" dir="ltr" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={inputClass} /></Field>
          </div>
          <ToggleSwitch checked={active} onChange={setActive} label="الكوبون مفعّل" />
          <ToggleSwitch checked={stackable} onChange={setStackable} label="السماح بالدمج مع خصومات أخرى" />
          <Field label="ملاحظات"><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} /></Field>
          <div className="flex justify-end gap-2">
            <SecondaryButton onClick={() => setOpen(false)}>إلغاء</SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void save()}>{saving ? "جاري الحفظ…" : "حفظ الكوبون"}</PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
