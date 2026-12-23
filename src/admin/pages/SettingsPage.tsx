import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Rocket } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { createDefaultSiteDocument } from "../../lib/defaultStorefront";
import type { SiteDocument } from "../../types/storefront";
import {
  Card,
  Field,
  LocalizedInput,
  PageHeader,
  PrimaryButton,
  SetupNotice,
  ToggleSwitch,
  inputClass,
} from "../components/AdminUI";

export default function SettingsPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();
  const [doc, setDoc] = useState<SiteDocument>(() => createDefaultSiteDocument());
  const [saving, setSaving] = useState(false);

  const versionsQ = useQuery({ queryKey: ["admin", "site-versions"], queryFn: () => adminService.getSiteVersions(accessToken) });

  useEffect(() => {
    const base = versionsQ.data?.draft?.document ?? versionsQ.data?.published?.document;
    if (base) setDoc(base as SiteDocument);
  }, [versionsQ.data]);

  const s = doc.settings;
  const setS = (patch: Partial<SiteDocument["settings"]>) => setDoc((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const saveAndPublish = async () => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لحفظ ونشر الإعدادات.");
      return;
    }
    setSaving(true);
    try {
      await adminService.saveDraft(accessToken, doc, versionsQ.data?.draft?.revision ?? null, "تحديث إعدادات الموقع", null);
      await adminService.publishVersion(accessToken, undefined, "publish");
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
      push("success", "تم حفظ ونشر إعدادات الموقع بنجاح!");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="إعدادات الموقع"
        description="إدارة التواصل والروابط وSEO ووضع الصيانة — الهوية والألوان والخطوط ثابتة لحماية شكل البراند"
        actions={
          <PrimaryButton disabled={saving} onClick={() => void saveAndPublish()}>
            <Rocket className="size-4" /> <Save className="size-4 hidden" /> {saving ? "جاري الحفظ…" : "حفظ ونشر الإعدادات"}
          </PrimaryButton>
        }
      />
      {!configured && <SetupNotice />}

      <div className="space-y-5">
        <Card className="space-y-4 p-5">
          <h2 className="text-base font-bold text-[#482819]">البيانات الأساسية والتواصل</h2>
          <LocalizedInput label="اسم الموقع" value={s.siteName} onChange={(v) => setS({ siteName: v })} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="رقم واتساب الطلبات (دولي أو مصري محلي)">
              <input dir="ltr" value={s.whatsappNumber} onChange={(e) => setS({ whatsappNumber: e.target.value })} placeholder="201012345678" className={inputClass} />
            </Field>
            <Field label="البريد الإلكتروني للتواصل">
              <input type="email" dir="ltr" value={s.contactEmail} onChange={(e) => setS({ contactEmail: e.target.value })} placeholder="hello@sokoon.eg" className={inputClass} />
            </Field>
          </div>
          <LocalizedInput label="مواعيد العمل" value={s.businessHours} onChange={(v) => setS({ businessHours: v })} placeholderAr="يومياً من ١٠ ص إلى ١٠ م" placeholderEn="Daily 10 AM – 10 PM" />
          <Field label="اللغة الافتراضية للزائر الجديد">
            <select value={s.defaultLanguage} onChange={(e) => setS({ defaultLanguage: e.target.value as "ar" | "en" })} className={inputClass}>
              <option value="ar">العربية (RTL)</option>
              <option value="en">English (LTR)</option>
            </select>
          </Field>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-base font-bold text-[#482819]">حسابات التواصل الاجتماعي</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Instagram URL"><input dir="ltr" value={s.instagramUrl} onChange={(e) => setS({ instagramUrl: e.target.value })} placeholder="https://instagram.com/..." className={inputClass} /></Field>
            <Field label="Facebook URL"><input dir="ltr" value={s.facebookUrl} onChange={(e) => setS({ facebookUrl: e.target.value })} placeholder="https://facebook.com/..." className={inputClass} /></Field>
            <Field label="TikTok URL"><input dir="ltr" value={s.tiktokUrl} onChange={(e) => setS({ tiktokUrl: e.target.value })} placeholder="https://tiktok.com/@..." className={inputClass} /></Field>
            <Field label="YouTube URL"><input dir="ltr" value={s.youtubeUrl} onChange={(e) => setS({ youtubeUrl: e.target.value })} placeholder="https://youtube.com/@..." className={inputClass} /></Field>
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-base font-bold text-[#482819]">محركات البحث والمشاركة (SEO & Open Graph)</h2>
          <LocalizedInput label="عنوان الصفحة (SEO Title)" value={s.seoTitle} onChange={(v) => setS({ seoTitle: v })} />
          <LocalizedInput label="الوصف التعريفي (Meta Description)" multiline value={s.metaDescription} onChange={(v) => setS({ metaDescription: v })} />
          <Field label="رابط صورة المشاركة (OG Image)">
            <input dir="ltr" value={s.ogImageUrl} onChange={(e) => setS({ ogImageUrl: e.target.value })} className={inputClass} />
          </Field>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-base font-bold text-[#482819]">وضع الصيانة</h2>
          <ToggleSwitch
            checked={s.maintenanceMode}
            onChange={(v) => setS({ maintenanceMode: v })}
            label="تفعيل وضع الصيانة للموقع العام"
            description="يُخفي الموقع عن الزوار مؤقتًا مع إبقاء لوحة الإدارة والمعاينة متاحة لك"
          />
          {s.maintenanceMode && (
            <LocalizedInput label="رسالة الصيانة للزوار" multiline value={s.maintenanceMessage} onChange={(v) => setS({ maintenanceMessage: v })} />
          )}
        </Card>
      </div>
    </div>
  );
}
