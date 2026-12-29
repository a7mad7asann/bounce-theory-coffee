import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit3, Megaphone } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { cairoInputToUtc, formatCairoDateTime, utcToCairoInput } from "../../lib/cairoTime";
import type { BannerKind, BannerPlacement, PromotionalBannerRecord } from "../../types/storefront";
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

export default function BannersPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [kind, setKind] = useState<BannerKind>("announcement");
  const [placement, setPlacement] = useState<BannerPlacement>("top_bar");
  const [priority, setPriority] = useState("10");
  const [coupon, setCoupon] = useState("");
  const [ctaAr, setCtaAr] = useState("");
  const [ctaEn, setCtaEn] = useState("");
  const [ctaTarget, setCtaTarget] = useState("#products");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [visible, setVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const bannersQ = useQuery({ queryKey: ["admin", "banners"], queryFn: adminService.listBanners });

  const openNew = () => {
    setEditingId(undefined);
    setTitleAr(""); setTitleEn(""); setDescAr(""); setDescEn("");
    setKind("announcement"); setPlacement("top_bar"); setPriority("10");
    setCoupon(""); setCtaAr(""); setCtaEn(""); setCtaTarget("#products");
    setStartsAt(""); setEndsAt(""); setVisible(true);
    setOpen(true);
  };

  const openEdit = (b: PromotionalBannerRecord) => {
    setEditingId(b.id);
    setTitleAr(b.titleAr); setTitleEn(b.titleEn); setDescAr(b.descriptionAr); setDescEn(b.descriptionEn);
    setKind(b.bannerKind); setPlacement(b.placement); setPriority(String(b.priority));
    setCoupon(b.linkedCouponCode); setCtaAr(b.ctaLabelAr); setCtaEn(b.ctaLabelEn); setCtaTarget(b.ctaTarget);
    setStartsAt(utcToCairoInput(b.startsAt)); setEndsAt(utcToCairoInput(b.endsAt)); setVisible(b.visible);
    setOpen(true);
  };

  const save = async () => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لإنشاء البانرات المجدولة.");
      return;
    }
    setSaving(true);
    try {
      await adminService.upsertBanner({
        id: editingId,
        titleAr, titleEn, descriptionAr: descAr, descriptionEn: descEn,
        bannerKind: kind, placement, position: 1, priority: Number(priority) || 0,
        desktopImage: "", mobileImage: "", imageAltAr: "", imageAltEn: "",
        ctaLabelAr: ctaAr, ctaLabelEn: ctaEn, ctaActionType: ctaTarget.startsWith("http") ? "external" : "section",
        ctaTarget, linkedCouponCode: coupon.toUpperCase(),
        startsAt: cairoInputToUtc(startsAt), endsAt: cairoInputToUtc(endsAt), visible,
      });
      await qc.invalidateQueries({ queryKey: ["admin", "banners"] });
      setOpen(false);
      push("success", "تم حفظ البانر الترويجي.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await adminService.deleteBanner(id);
      await qc.invalidateQueries({ queryKey: ["admin", "banners"] });
      push("success", "تم حذف البانر.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحذف.");
    }
  };

  return (
    <div>
      <PageHeader
        title="البانرات الترويجية المجدولة"
        description="تُفعّل وتُلغى تلقائيًا وفق وقت الخادم حتى لو كانت لوحة الإدارة مغلقة"
        actions={<PrimaryButton onClick={openNew}><Plus className="size-4" /> بانر جديد</PrimaryButton>}
      />
      {!configured && <SetupNotice />}

      <Card className="p-4">
        {(bannersQ.data ?? []).length === 0 ? (
          <EmptyState
            icon={<Megaphone className="size-5" />}
            title="لا توجد بانرات ترويجية بعد"
            description="يمكنك إضافة شريط إعلانات علوي أو بانر خصم أو عدّاد تنازلي بدون أي كود."
            action={<PrimaryButton onClick={openNew}><Plus className="size-4" /> إضافة أول بانر</PrimaryButton>}
          />
        ) : (
          <div className="space-y-3">
            {(bannersQ.data ?? []).map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E2D8] p-4">
                <div>
                  <p className="font-bold text-[#38251C]">{b.titleAr}</p>
                  <p className="text-xs text-[#7B6557]">
                    الموضع: {b.placement} · الأولوية: {b.priority} · {b.startsAt ? formatCairoDateTime(b.startsAt) : "فوري"} ← {b.endsAt ? formatCairoDateTime(b.endsAt) : "مفتوح"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${b.visible ? "bg-[#48735A]/15 text-[#2E523D]" : "bg-[#F7F5F0] text-[#7B6557]"}`}>
                    {b.visible ? "مفعّل" : "مخفي"}
                  </span>
                  <button type="button" onClick={() => openEdit(b)} className="rounded-lg border border-[#E8E2D8] p-2 hover:bg-[#F7F5F0]"><Edit3 className="size-4" /></button>
                  <button type="button" onClick={() => void remove(b.id)} className="rounded-lg border border-[#E8E2D8] p-2 text-[#9A342A] hover:bg-[#FEF2F2]"><Trash2 className="size-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={open} title={editingId ? "تعديل البانر" : "إنشاء بانر ترويجي"} onClose={() => setOpen(false)}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="نوع البانر">
              <select value={kind} onChange={(e) => setKind(e.target.value as BannerKind)} className={inputClass}>
                <option value="announcement">شريط إعلان علوي</option>
                <option value="discount">بانر خصم</option>
                <option value="cta">دعوة لإجراء (CTA)</option>
                <option value="image">بانر صورة</option>
                <option value="countdown">بانر عدّاد تنازلي</option>
              </select>
            </Field>
            <Field label="الموضع">
              <select value={placement} onChange={(e) => setPlacement(e.target.value as BannerPlacement)} className={inputClass}>
                <option value="top_bar">أعلى الموقع</option>
                <option value="below_hero">أسفل البداية</option>
                <option value="above_products">أعلى قسم المنتجات</option>
              </select>
            </Field>
          </div>
          <Field label="النص العربي"><input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className={inputClass} /></Field>
          <Field label="English text"><input dir="ltr" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={inputClass} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="كود الكوبون المرتبط"><input dir="ltr" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} className={inputClass} /></Field>
            <Field label="الأولوية"><input type="number" dir="ltr" value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="نص الزر (عربي)"><input value={ctaAr} onChange={(e) => setCtaAr(e.target.value)} className={inputClass} /></Field>
            <Field label="وجهة الزر"><input dir="ltr" value={ctaTarget} onChange={(e) => setCtaTarget(e.target.value)} className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="يبدأ (توقيت القاهرة)"><input type="datetime-local" dir="ltr" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={inputClass} /></Field>
            <Field label="ينتهي (توقيت القاهرة)"><input type="datetime-local" dir="ltr" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={inputClass} /></Field>
          </div>
          <ToggleSwitch checked={visible} onChange={setVisible} label="البانر مفعّل" />
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setOpen(false)}>إلغاء</SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void save()}>{saving ? "جاري الحفظ…" : "حفظ البانر"}</PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
