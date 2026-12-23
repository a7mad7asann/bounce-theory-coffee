import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Link2, Copy, TrendingUp } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { egpToPiastres, formatEGP } from "../../lib/money";
import type { CampaignRecord } from "../types";
import {
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  inputClass,
} from "../components/AdminUI";

export default function CampaignsPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<CampaignRecord["platform"]>("instagram");
  const [budget, setBudget] = useState("0");
  const [spend, setSpend] = useState("0");
  const [utmSource, setUtmSource] = useState("instagram");
  const [utmMedium, setUtmMedium] = useState("paid_social");
  const [utmCampaign, setUtmCampaign] = useState("");
  const [utmContent, setUtmContent] = useState("");
  const [coupon, setCoupon] = useState("");
  const [saving, setSaving] = useState(false);

  const campaignsQ = useQuery({ queryKey: ["admin", "campaigns"], queryFn: adminService.listCampaigns });
  const ordersQ = useQuery({ queryKey: ["admin", "orders"], queryFn: adminService.listOrders });

  const siteBase = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "");
  const buildUtmUrl = (c: { utmSource: string; utmMedium: string; utmCampaign: string; utmContent?: string; destinationPath?: string }) => {
    const url = new URL(c.destinationPath || "/", siteBase);
    if (c.utmSource) url.searchParams.set("utm_source", c.utmSource);
    if (c.utmMedium) url.searchParams.set("utm_medium", c.utmMedium);
    if (c.utmCampaign) url.searchParams.set("utm_campaign", c.utmCampaign);
    if (c.utmContent) url.searchParams.set("utm_content", c.utmContent);
    return url.href;
  };

  const save = async () => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لإنشاء الحملات.");
      return;
    }
    if (!name.trim() || !utmCampaign.trim()) {
      push("error", "أدخل اسم الحملة وقيمة utm_campaign.");
      return;
    }
    setSaving(true);
    try {
      await adminService.upsertCampaign({
        name: name.trim(),
        platform,
        objective: "",
        budgetPiastres: egpToPiastres(budget) ?? 0,
        actualSpendPiastres: egpToPiastres(spend) ?? 0,
        utmSource: utmSource.trim(),
        utmMedium: utmMedium.trim(),
        utmCampaign: utmCampaign.trim(),
        utmContent: utmContent.trim(),
        destinationPath: "/",
        associatedCouponCode: coupon.trim().toUpperCase() || null,
        status: "active",
        startsAt: null,
        endsAt: null,
        notes: "",
      });
      await qc.invalidateQueries({ queryKey: ["admin", "campaigns"] });
      setOpen(false);
      push("success", "تم حفظ الحملة ومولّد رابط التتبع جاهز.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  const orders = ordersQ.data ?? [];

  return (
    <div>
      <PageHeader
        title="الحملات الإعلانية وتتبع UTM"
        description="لتخطيط الحملات وقياس الأداء الحقيقي (بدون نشر تلقائي على السوشيال ميديا) — يتم التفريق بين فتح واتساب وتأكيد الطلب وتسليمه"
        actions={<PrimaryButton onClick={() => setOpen(true)}><Plus className="size-4" /> حملة جديدة</PrimaryButton>}
      />
      {!configured && <SetupNotice />}

      <Card className="p-4">
        {(campaignsQ.data ?? []).length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="size-5" />}
            title="لا توجد حملات مسجّلة بعد"
            description="أنشئ حملة لإنستجرام أو فيسبوك أو تيك توك وانسخ رابط UTM لربط كل طلب مسلّم بالحملة التي أتت به."
            action={<PrimaryButton onClick={() => setOpen(true)}><Plus className="size-4" /> إنشاء أول حملة</PrimaryButton>}
          />
        ) : (
          <div className="space-y-4">
            {(campaignsQ.data ?? []).map((c) => {
              const linkedOrders = orders.filter((o) => o.campaignId === c.id || (c.utmCampaign && o.utmCampaign === c.utmCampaign));
              const confirmed = linkedOrders.filter((o) => ["confirmed", "preparing", "shipped", "delivered"].includes(o.status));
              const delivered = linkedOrders.filter((o) => o.status === "delivered");
              const rev = delivered.reduce((s, o) => s + Math.max(0, o.subtotalPiastres - o.discountPiastres - o.loyaltyDiscountPiastres), 0);
              const roas = c.actualSpendPiastres > 0 ? (rev / c.actualSpendPiastres).toFixed(2) : "—";
              const cpo = confirmed.length > 0 && c.actualSpendPiastres > 0 ? formatEGP(Math.round(c.actualSpendPiastres / confirmed.length)) : "—";
              const utmUrl = buildUtmUrl(c);

              return (
                <div key={c.id} className="rounded-2xl border border-[#E8E2D8] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#38251C]">{c.name}</h3>
                      <p className="text-xs text-[#7B6557]">المنصة: {c.platform} · الميزانية: {formatEGP(c.budgetPiastres)} · الإنفاق الفعلي: {formatEGP(c.actualSpendPiastres)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => { await navigator.clipboard.writeText(utmUrl); push("success", "تم نسخ رابط UTM!"); }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D8] px-3 py-1.5 text-xs font-bold hover:bg-[#F7F5F0]"
                    >
                      <Copy className="size-3.5" /> نسخ رابط التتبع
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-5">
                    <div className="rounded-xl bg-[#FAF8F4] p-2.5"><p className="text-[11px] text-[#7B6557]">فتح واتساب</p><p className="font-bold">{linkedOrders.length}</p></div>
                    <div className="rounded-xl bg-[#FAF8F4] p-2.5"><p className="text-[11px] text-[#7B6557]">مؤكدة</p><p className="font-bold">{confirmed.length}</p></div>
                    <div className="rounded-xl bg-[#FAF8F4] p-2.5"><p className="text-[11px] text-[#7B6557]">مسلّمة</p><p className="font-bold text-[#48735A]">{delivered.length}</p></div>
                    <div className="rounded-xl bg-[#FAF8F4] p-2.5"><p className="text-[11px] text-[#7B6557]">الإيراد الفعلي</p><p className="font-bold">{formatEGP(rev)}</p></div>
                    <div className="rounded-xl bg-[#FAF8F4] p-2.5"><p className="text-[11px] text-[#7B6557]">CPO / ROAS</p><p className="text-xs font-bold">{cpo} / {roas}x</p></div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#F7F5F0] px-3 py-2 text-[11px] font-mono text-[#6B5447]" dir="ltr">
                    <Link2 className="size-3.5 shrink-0" />
                    <span className="truncate">{utmUrl}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal open={open} title="إنشاء حملة جديدة" onClose={() => setOpen(false)}>
        <div className="space-y-3">
          <Field label="اسم الحملة"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="حملة رمضان إنستجرام" className={inputClass} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="المنصة">
              <select value={platform} onChange={(e) => { setPlatform(e.target.value as any); setUtmSource(e.target.value); }} className={inputClass}>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
                <option value="tiktok">TikTok</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="google">Google</option>
                <option value="other">أخرى</option>
              </select>
            </Field>
            <Field label="الكوبون المرتبط"><input dir="ltr" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="الميزانية (ج.م)"><input type="number" dir="ltr" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} className={inputClass} /></Field>
            <Field label="الإنفاق الفعلي (ج.م)"><input type="number" dir="ltr" min="0" value={spend} onChange={(e) => setSpend(e.target.value)} className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Field label="utm_source"><input dir="ltr" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} className={inputClass} /></Field>
            <Field label="utm_medium"><input dir="ltr" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} className={inputClass} /></Field>
            <Field label="utm_campaign"><input dir="ltr" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="winter_launch" className={inputClass} /></Field>
          </div>
          <Field label="utm_content (اختياري)"><input dir="ltr" value={utmContent} onChange={(e) => setUtmContent(e.target.value)} className={inputClass} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setOpen(false)}>إلغاء</SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void save()}>{saving ? "جاري الحفظ…" : "حفظ الحملة"}</PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
