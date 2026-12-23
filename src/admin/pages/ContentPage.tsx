import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Rocket, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { createDefaultSiteDocument } from "../../lib/defaultStorefront";
import {
  Card,
  Field,
  LocalizedInput,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  ToggleSwitch,
  inputClass,
} from "../components/AdminUI";
import type {
  BrewingSectionProps,
  CoffeeStoryProps,
  FaqSectionProps,
  SiteDocument,
  WhySokoonProps,
} from "../../types/storefront";

type TabKey = "navbar" | "story" | "brewing" | "why" | "faq" | "footer" | "system";

export default function ContentPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();
  const [tab, setTab] = useState<TabKey>("navbar");
  const [doc, setDoc] = useState<SiteDocument>(() => createDefaultSiteDocument());
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const versionsQ = useQuery({
    queryKey: ["admin", "site-versions"],
    queryFn: () => adminService.getSiteVersions(accessToken),
  });

  useEffect(() => {
    const base = versionsQ.data?.draft?.document ?? versionsQ.data?.published?.document;
    if (base && !dirty) setDoc(base as SiteDocument);
  }, [versionsQ.data, dirty]);

  const mutate = (fn: (prev: SiteDocument) => SiteDocument) => {
    setDoc((prev) => fn(prev));
    setDirty(true);
  };

  const save = async (publishAfter = false) => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لحفظ ونشر المحتوى.");
      return;
    }
    setSaving(true);
    try {
      const expected = versionsQ.data?.draft?.revision ?? null;
      await adminService.saveDraft(accessToken, doc, expected, "تعديل النصوص الشامل", doc.scheduledPublishAt);
      if (publishAfter) {
        await adminService.publishVersion(accessToken, undefined, "publish");
        push("success", "تم حفظ النصوص ونشرها مباشرة على الموقع!");
      } else {
        push("success", "تم حفظ المسودة بنجاح.");
      }
      setDirty(false);
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  const storySec = doc.sections.find((s) => s.type === "coffee_story");
  const brewingSec = doc.sections.find((s) => s.type === "brewing");
  const whySec = doc.sections.find((s) => s.type === "why_sokoon");
  const faqSec = doc.sections.find((s) => s.type === "faq");

  const updateSecProps = (type: string, patch: Record<string, any>) =>
    mutate((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.type === type ? { ...s, props: { ...(s.props as any), ...patch } } : s)),
    }));

  const tabs: [TabKey, string][] = [
    ["navbar", "القائمة العلوية"],
    ["story", "رحلة البن"],
    ["brewing", "طريقة التحضير"],
    ["why", "ليه تختار سُكون والآراء"],
    ["faq", "الأسئلة الشائعة"],
    ["footer", "الفوتر"],
    ["system", "رسائل النظام"],
  ];

  return (
    <div>
      <PageHeader
        title="إدارة كل نصوص الموقع"
        description="تعديل المحتوى العربي والإنجليزي لكل أقسام الموقع ورسائل النظام بشكل مستقل"
        actions={
          <>
            <SecondaryButton disabled={saving} onClick={() => void save(false)}>
              <Save className="size-4" /> حفظ مسودة
            </SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void save(true)}>
              <Rocket className="size-4" /> حفظ ونشر
            </PrimaryButton>
          </>
        }
      />
      {!configured && <SetupNotice />}

      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-10 rounded-xl px-4 text-sm font-bold ${
              tab === key ? "bg-[#482819] text-white" : "border border-[#E8E2D8] bg-white text-[#4D382D] hover:bg-[#FAF7F2]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "navbar" && (
        <Card className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ToggleSwitch checked={doc.navbar.showLogo} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, showLogo: v } }))} label="إظهار الشعار" />
            <ToggleSwitch checked={doc.navbar.showTagline} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, showTagline: v } }))} label="إظهار الجملة التعريفية" />
            <ToggleSwitch checked={doc.navbar.showLanguageSwitcher} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, showLanguageSwitcher: v } }))} label="إظهار زر اللغة" />
            <ToggleSwitch checked={doc.navbar.showCart} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, showCart: v } }))} label="إظهار زر السلة" />
          </div>
          {doc.navbar.showTagline && (
            <LocalizedInput label="الجملة التعريفية بجانب الشعار" value={doc.navbar.tagline} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, tagline: v } }))} />
          )}
          <ToggleSwitch checked={doc.navbar.showContactButton} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, showContactButton: v } }))} label="إظهار زر تواصل معنا" />
          {doc.navbar.showContactButton && (
            <LocalizedInput label="نص زر التواصل" value={doc.navbar.contactLabel} onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, contactLabel: v } }))} />
          )}
          <div className="space-y-3 border-t border-[#E8E2D8] pt-4">
            <h3 className="text-sm font-bold">روابط القائمة</h3>
            {doc.navbar.links.map((link, idx) => (
              <div key={link.id} className="space-y-2 rounded-xl border border-[#E8E2D8] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#7B6557]">{link.href}</span>
                  <ToggleSwitch
                    checked={link.enabled}
                    onChange={(v) => mutate((d) => ({ ...d, navbar: { ...d.navbar, links: d.navbar.links.map((l, i) => (i === idx ? { ...l, enabled: v } : l)) } }))}
                    label="مفعّل"
                  />
                </div>
                <LocalizedInput
                  label="نص الرابط"
                  value={link.label}
                  onChange={(val) => mutate((d) => ({ ...d, navbar: { ...d.navbar, links: d.navbar.links.map((l, i) => (i === idx ? { ...l, label: val } : l)) } }))}
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "story" && storySec && (() => {
        const p = storySec.props as CoffeeStoryProps;
        return (
          <Card className="space-y-4 p-5">
            <LocalizedInput label="عنوان القسم (للقراءة الآلية)" value={p.sectionTitle} onChange={(v) => updateSecProps("coffee_story", { sectionTitle: v })} />
            {p.steps.map((step, idx) => (
              <div key={step.id} className="space-y-2 rounded-xl border border-[#E8E2D8] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#482819]">مرحلة {idx + 1}: {step.tabLabel.ar}</h3>
                  <ToggleSwitch
                    checked={step.enabled}
                    onChange={(v) => updateSecProps("coffee_story", { steps: p.steps.map((s, i) => (i === idx ? { ...s, enabled: v } : s)) })}
                    label="إظهار"
                  />
                </div>
                <LocalizedInput label="اسم التبويب" value={step.tabLabel} onChange={(v) => updateSecProps("coffee_story", { steps: p.steps.map((s, i) => (i === idx ? { ...s, tabLabel: v } : s)) })} />
                <LocalizedInput label="عنوان المرحلة" value={step.title} onChange={(v) => updateSecProps("coffee_story", { steps: p.steps.map((s, i) => (i === idx ? { ...s, title: v } : s)) })} />
                <LocalizedInput label="وصف المرحلة" multiline value={step.description} onChange={(v) => updateSecProps("coffee_story", { steps: p.steps.map((s, i) => (i === idx ? { ...s, description: v } : s)) })} />
              </div>
            ))}
          </Card>
        );
      })()}

      {tab === "brewing" && brewingSec && (() => {
        const p = brewingSec.props as BrewingSectionProps;
        return (
          <Card className="space-y-4 p-5">
            <LocalizedInput label="عنوان القسم" value={p.title} onChange={(v) => updateSecProps("brewing", { title: v })} />
            <LocalizedInput label="وصف القسم" multiline value={p.description} onChange={(v) => updateSecProps("brewing", { description: v })} />
            {p.steps.map((step, idx) => (
              <div key={step.id} className="space-y-2 rounded-xl border border-[#E8E2D8] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">خطوة 0{idx + 1}</h3>
                  <ToggleSwitch checked={step.enabled} onChange={(v) => updateSecProps("brewing", { steps: p.steps.map((s, i) => (i === idx ? { ...s, enabled: v } : s)) })} label="إظهار" />
                </div>
                <LocalizedInput label="العنوان" value={step.title} onChange={(v) => updateSecProps("brewing", { steps: p.steps.map((s, i) => (i === idx ? { ...s, title: v } : s)) })} />
                <LocalizedInput label="الوصف" multiline value={step.description} onChange={(v) => updateSecProps("brewing", { steps: p.steps.map((s, i) => (i === idx ? { ...s, description: v } : s)) })} />
              </div>
            ))}
          </Card>
        );
      })()}

      {tab === "why" && whySec && (() => {
        const p = whySec.props as WhySokoonProps;
        return (
          <div className="space-y-5">
            <Card className="space-y-4 p-5">
              <LocalizedInput label="عنوان القسم" value={p.title} onChange={(v) => updateSecProps("why_sokoon", { title: v })} />
              {p.features.map((feat, idx) => (
                <div key={feat.id} className="space-y-2 rounded-xl border border-[#E8E2D8] p-4">
                  <ToggleSwitch checked={feat.enabled} onChange={(v) => updateSecProps("why_sokoon", { features: p.features.map((f, i) => (i === idx ? { ...f, enabled: v } : f)) })} label={`ميزة ${idx + 1}`} />
                  <LocalizedInput label="العنوان" value={feat.title} onChange={(v) => updateSecProps("why_sokoon", { features: p.features.map((f, i) => (i === idx ? { ...f, title: v } : f)) })} />
                  <LocalizedInput label="الوصف" multiline value={feat.description} onChange={(v) => updateSecProps("why_sokoon", { features: p.features.map((f, i) => (i === idx ? { ...f, description: v } : f)) })} />
                </div>
              ))}
            </Card>
            <Card className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">آراء العملاء المعتمدة</h3>
                <SecondaryButton
                  onClick={() => updateSecProps("why_sokoon", { reviews: [...p.reviews, { id: `rev-${Date.now()}`, author: "", ar: "", en: "", enabled: true }] })}
                >
                  <Plus className="size-4" /> إضافة رأي عميل
                </SecondaryButton>
              </div>
              <ToggleSwitch checked={p.showReviews} onChange={(v) => updateSecProps("why_sokoon", { showReviews: v })} label="إظهار قسم آراء العملاء" />
              {p.reviews.map((rev, idx) => (
                <div key={rev.id} className="space-y-2 rounded-xl border border-[#E8E2D8] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <ToggleSwitch checked={rev.enabled} onChange={(v) => updateSecProps("why_sokoon", { reviews: p.reviews.map((r, i) => (i === idx ? { ...r, enabled: v } : r)) })} label="منشور" />
                    <button type="button" onClick={() => updateSecProps("why_sokoon", { reviews: p.reviews.filter((_, i) => i !== idx) })} className="rounded-lg p-1.5 text-[#9A342A] hover:bg-[#FEF2F2]">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <Field label="اسم العميل">
                    <input value={rev.author} onChange={(e) => updateSecProps("why_sokoon", { reviews: p.reviews.map((r, i) => (i === idx ? { ...r, author: e.target.value } : r)) })} className={inputClass} />
                  </Field>
                  <LocalizedInput label="نص التقييم" multiline value={{ ar: rev.ar, en: rev.en }} onChange={(v) => updateSecProps("why_sokoon", { reviews: p.reviews.map((r, i) => (i === idx ? { ...r, ar: v.ar, en: v.en } : r)) })} />
                </div>
              ))}
            </Card>
          </div>
        );
      })()}

      {tab === "faq" && faqSec && (() => {
        const p = faqSec.props as FaqSectionProps;
        const moveFaq = (idx: number, dir: -1 | 1) => {
          const target = idx + dir;
          if (target < 0 || target >= p.items.length) return;
          const copy = [...p.items];
          [copy[idx], copy[target]] = [copy[target], copy[idx]];
          updateSecProps("faq", { items: copy });
        };
        return (
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">الأسئلة الشائعة</h3>
              <PrimaryButton
                onClick={() => updateSecProps("faq", { items: [...p.items, { id: `faq-${Date.now()}`, question: { ar: "", en: "" }, answer: { ar: "", en: "" }, enabled: true }] })}
              >
                <Plus className="size-4" /> إضافة سؤال
              </PrimaryButton>
            </div>
            <LocalizedInput label="عنوان القسم" value={p.title} onChange={(v) => updateSecProps("faq", { title: v })} />
            {p.items.map((item, idx) => (
              <div key={item.id} className="space-y-2 rounded-xl border border-[#E8E2D8] p-4">
                <div className="flex items-center justify-between gap-2">
                  <ToggleSwitch checked={item.enabled} onChange={(v) => updateSecProps("faq", { items: p.items.map((it, i) => (i === idx ? { ...it, enabled: v } : it)) })} label={`سؤال ${idx + 1}`} />
                  <div className="flex gap-1">
                    <button type="button" disabled={idx === 0} onClick={() => moveFaq(idx, -1)} className="rounded p-1 hover:bg-[#F7F5F0] disabled:opacity-30"><ArrowUp className="size-4" /></button>
                    <button type="button" disabled={idx === p.items.length - 1} onClick={() => moveFaq(idx, 1)} className="rounded p-1 hover:bg-[#F7F5F0] disabled:opacity-30"><ArrowDown className="size-4" /></button>
                    <button type="button" onClick={() => updateSecProps("faq", { items: p.items.filter((_, i) => i !== idx) })} className="rounded p-1 text-[#9A342A] hover:bg-[#FEF2F2]"><Trash2 className="size-4" /></button>
                  </div>
                </div>
                <LocalizedInput label="السؤال" value={item.question} onChange={(v) => updateSecProps("faq", { items: p.items.map((it, i) => (i === idx ? { ...it, question: v } : it)) })} />
                <LocalizedInput label="الإجابة" multiline value={item.answer} onChange={(v) => updateSecProps("faq", { items: p.items.map((it, i) => (i === idx ? { ...it, answer: v } : it)) })} />
              </div>
            ))}
          </Card>
        );
      })()}

      {tab === "footer" && (
        <Card className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <ToggleSwitch checked={doc.footer.showLogo} onChange={(v) => mutate((d) => ({ ...d, footer: { ...d.footer, showLogo: v } }))} label="إظهار الشعار" />
            <ToggleSwitch checked={doc.footer.showLinks} onChange={(v) => mutate((d) => ({ ...d, footer: { ...d.footer, showLinks: v } }))} label="إظهار الروابط" />
            <ToggleSwitch checked={doc.footer.showSocials} onChange={(v) => mutate((d) => ({ ...d, footer: { ...d.footer, showSocials: v } }))} label="إظهار حسابات التواصل" />
          </div>
          <LocalizedInput label="نص حقوق النشر" value={doc.footer.copyrightText} onChange={(v) => mutate((d) => ({ ...d, footer: { ...d.footer, copyrightText: v } }))} />
          <LocalizedInput label="شارة بلد المنشأ" value={doc.footer.originBadge} onChange={(v) => mutate((d) => ({ ...d, footer: { ...d.footer, originBadge: v } }))} />
        </Card>
      )}

      {tab === "system" && (
        <Card className="space-y-4 p-5">
          {(Object.keys(doc.systemMessages) as (keyof SiteDocument["systemMessages"])[]).map((key) => {
            const labels: Record<keyof SiteDocument["systemMessages"], string> = {
              emptyCartTitle: "عنوان السلة الفارغة",
              emptyCartDescription: "وصف السلة الفارغة",
              checkoutHintWithNumber: "تلميح إتمام الطلب (مع رقم واتساب)",
              checkoutHintNoNumber: "تلميح إتمام الطلب (بدون رقم)",
              outOfStockMessage: "رسالة نفاد المخزون",
              loadingErrorMessage: "رسالة خطأ التحميل",
              retryLabel: "زر إعادة المحاولة",
              orderCreatedSuccess: "رسالة نجاح إنشاء الطلب",
              orderCreateError: "رسالة فشل إنشاء الطلب",
              couponAppliedSuccess: "رسالة نجاح الكوبون",
              couponInvalidError: "رسالة الكوبون غير صالح",
              shippingUnavailableError: "رسالة الشحن غير متاح",
              contactDialogTitle: "عنوان نافذة التواصل",
              contactDialogDescription: "وصف نافذة التواصل",
              contactWhatsappCta: "زر استفسر على واتساب",
            };
            return (
              <LocalizedInput
                key={key}
                label={labels[key]}
                value={doc.systemMessages[key]}
                onChange={(v) => mutate((d) => ({ ...d, systemMessages: { ...d.systemMessages, [key]: v } }))}
              />
            );
          })}
        </Card>
      )}
    </div>
  );
}
