import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Gift, PlusCircle, Save, Search } from "lucide-react";
import { adminService } from "../services/adminService";
import { storefrontApi } from "../../lib/api/storefrontApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { createDefaultSiteDocument } from "../../lib/defaultStorefront";
import { formatEGP } from "../../lib/money";
import { formatCairoDateTime } from "../../lib/cairoTime";
import type { SiteDocument } from "../../types/storefront";
import {
  Card,
  EmptyState,
  Field,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  ToggleSwitch,
  inputClass,
} from "../components/AdminUI";

export default function LoyaltyPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [doc, setDoc] = useState<SiteDocument>(() => createDefaultSiteDocument());
  const [cardLookup, setCardLookup] = useState("");
  const [lookupResult, setLookupResult] = useState<{ valid: boolean; balancePoints: number; lifetimeEarned: number; valuePiastres: number } | null>(null);
  const [saving, setSaving] = useState(false);

  const [issueInitialPoints, setIssueInitialPoints] = useState("0");
  const [issueNote, setIssueNote] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [issuedCard, setIssuedCard] = useState<{ cardCode: string; cardHint: string; balancePoints: number; expiresAt: string | null } | null>(null);
  const [copiedIssued, setCopiedIssued] = useState(false);

  const versionsQ = useQuery({ queryKey: ["admin", "site-versions"], queryFn: () => adminService.getSiteVersions(accessToken) });
  const txQ = useQuery({ queryKey: ["admin", "loyalty-tx"], queryFn: adminService.listLoyaltyTransactions });

  useEffect(() => {
    const base = versionsQ.data?.draft?.document ?? versionsQ.data?.published?.document;
    if (base) setDoc(base as SiteDocument);
  }, [versionsQ.data]);

  const s = doc.settings;
  const setS = (patch: Partial<SiteDocument["settings"]>) => setDoc((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const saveConfig = async () => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لحفظ قواعد الولاء.");
      return;
    }
    setSaving(true);
    try {
      await adminService.saveDraft(accessToken, doc, versionsQ.data?.draft?.revision ?? null, "تحديث قواعد الولاء", null);
      await adminService.publishVersion(accessToken, undefined, "publish");
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
      push("success", "تم حفظ ونشر قواعد برنامج الولاء.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  const lookup = async () => {
    if (!cardLookup.trim()) return;
    try {
      const res = await storefrontApi.lookupLoyaltyCard(cardLookup.trim());
      setLookupResult(res);
    } catch {
      push("error", "تعذّر الاستعلام عن الكارت الآن.");
    }
  };

  const issueCard = async () => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لإصدار كارت ولاء جديد.");
      return;
    }
    const pts = Number(issueInitialPoints || 0);
    if (!Number.isInteger(pts) || pts < 0 || pts > 10000) {
      push("error", "الرصيد الافتتاحي يجب أن يكون رقمًا صحيحًا بين 0 و 10000 نقطة.");
      return;
    }
    setIssuing(true);
    setCopiedIssued(false);
    try {
      const res = await adminService.issueLoyaltyCard(accessToken, {
        initialPoints: pts,
        note: issueNote.trim(),
      });
      setIssuedCard({
        cardCode: res.cardCode,
        cardHint: res.cardHint,
        balancePoints: res.balancePoints,
        expiresAt: res.expiresAt,
      });
      setIssueInitialPoints("0");
      setIssueNote("");
      await qc.invalidateQueries({ queryKey: ["admin", "loyalty-tx"] });
      push("success", "تم إصدار كارت الولاء بنجاح. احفظ الكود الآن قبل مغادرة الصفحة.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل إصدار كارت الولاء.");
    } finally {
      setIssuing(false);
    }
  };

  const copyIssuedCode = async () => {
    if (!issuedCard) return;
    try {
      await navigator.clipboard.writeText(issuedCard.cardCode);
      setCopiedIssued(true);
      push("success", "تم نسخ كود الكارت.");
    } catch {
      push("warning", "انسخ الكود يدويًا من المربع.");
    }
  };

  return (
    <div>
      <PageHeader
        title="برنامج نقاط الولاء (بدون حسابات عملاء)"
        description="نظام كارت عشوائي مجهول الهوية تُحفظ بصمته فقط — تُحتسب النقاط بعد التسليم على صافي المنتجات بدون الشحن"
        actions={<PrimaryButton disabled={saving} onClick={() => void saveConfig()}><Save className="size-4" /> حفظ ونشر القواعد</PrimaryButton>}
      />
      {!configured && <SetupNotice />}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="space-y-4 p-5">
          <ToggleSwitch checked={s.loyaltyEnabled} onChange={(v) => setS({ loyaltyEnabled: v })} label="تفعيل برنامج نقاط الولاء" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="الإنفاق المطلوب لنقطة واحدة (ج.م)">
              <input type="number" min="1" dir="ltr" value={s.loyaltySpendPerPointPiastres / 100} onChange={(e) => setS({ loyaltySpendPerPointPiastres: Math.max(100, Math.round(Number(e.target.value || 10) * 100)) })} className={inputClass} />
            </Field>
            <Field label="قيمة النقطة عند الاستبدال (ج.م)">
              <input type="number" step="0.1" min="0" dir="ltr" value={s.loyaltyPointValuePiastres / 100} onChange={(e) => setS({ loyaltyPointValuePiastres: Math.max(0, Math.round(Number(e.target.value || 0) * 100)) })} className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="أقل عدد نقاط للاستبدال">
              <input type="number" min="0" dir="ltr" value={s.loyaltyMinRedeemPoints} onChange={(e) => setS({ loyaltyMinRedeemPoints: Math.max(0, Number(e.target.value) || 0) })} className={inputClass} />
            </Field>
            <Field label="أقصى عدد نقاط للطلب الواحد">
              <input type="number" min="1" dir="ltr" value={s.loyaltyMaxRedeemPoints} onChange={(e) => setS({ loyaltyMaxRedeemPoints: Math.max(1, Number(e.target.value) || 100) })} className={inputClass} />
            </Field>
          </div>
          <Field label="مدة صلاحية النقاط بالأيام (فارغ = بلا انتهاء)">
            <input type="number" min="1" dir="ltr" value={s.loyaltyExpiryDays ?? ""} onChange={(e) => setS({ loyaltyExpiryDays: e.target.value ? Number(e.target.value) : null })} className={inputClass} />
          </Field>
          <div className="rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] p-3 text-xs leading-6 text-[#6B5447]">
            <strong>استرداد الكارت المفقود:</strong> لعدم وجود ملف عميل أو رقم هاتف مرتبط بالكارت، يتم إصدار كود سري واحد يحفظه المشتري (أو QR).
            عند فقدان الكارت لا يمكن استعادته تلقائيًا إلا إذا قدّم العميل آخر 4 حروف من الكود مع رقم آخر طلب موثّق لدى المالك لإصدار كارت بديل يدويًا.
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <div className="space-y-3 border-b border-[#E8E2D8] pb-5">
            <h2 className="flex items-center gap-2 text-base font-bold"><PlusCircle className="size-4 text-[#9A572D]" /> إصدار كارت ولاء جديد</h2>
            <p className="text-xs leading-5 text-[#6B5447]">
              يولّد النظام كودًا عشوائيًا فريدًا ويحفظ بصمته المشفّرة فقط في قاعدة البيانات. يُعرض الكود الكامل مرة واحدة فقط بعد الإصدار.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="رصيد افتتاحي (اختياري)">
                <input
                  type="number"
                  min="0"
                  max="10000"
                  step="1"
                  dir="ltr"
                  value={issueInitialPoints}
                  onChange={(e) => setIssueInitialPoints(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="ملاحظة داخلية (مثال: رقم طلب / بديل مفقود)">
                  <input
                    value={issueNote}
                    onChange={(e) => setIssueNote(e.target.value)}
                    placeholder="كارت مع طلب #SK-..."
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
            <PrimaryButton disabled={issuing} onClick={() => void issueCard()}>
              <PlusCircle className="size-4" /> {issuing ? "جاري الإصدار…" : "إصدار كارت جديد"}
            </PrimaryButton>
            {issuedCard && (
              <div className="space-y-2 rounded-xl border border-[#48735A]/40 bg-[#F2F7F4] p-4 text-sm">
                <p className="text-xs font-bold text-[#48735A]">تم إصدار الكارت — احفظه الآن (لن يظهر مرة أخرى)</p>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E8E2D8] bg-white px-3 py-2">
                  <code dir="ltr" className="select-all text-base font-bold tracking-wider text-[#482819]">
                    {issuedCard.cardCode}
                  </code>
                  <SecondaryButton onClick={() => void copyIssuedCode()}>
                    {copiedIssued ? <Check className="size-4 text-[#48735A]" /> : <Copy className="size-4" />}
                    {copiedIssued ? "تم النسخ" : "نسخ الكود"}
                  </SecondaryButton>
                </div>
                <p className="text-xs text-[#6B5447]">
                  الرصيد: <strong>{issuedCard.balancePoints} نقطة</strong>
                  {" • "}آخر 4 حروف: <span dir="ltr" className="font-mono font-bold">{issuedCard.cardHint}</span>
                  {issuedCard.expiresAt ? ` • ينتهي: ${formatCairoDateTime(issuedCard.expiresAt)}` : " • بلا تاريخ انتهاء"}
                </p>
              </div>
            )}
          </div>

          <h2 className="flex items-center gap-2 text-base font-bold"><Search className="size-4 text-[#9A572D]" /> الاستعلام عن رصيد كارت</h2>
          <div className="flex gap-2">
            <input dir="ltr" value={cardLookup} onChange={(e) => setCardLookup(e.target.value)} placeholder="أدخل كود الكارت…" className={inputClass} />
            <SecondaryButton onClick={() => void lookup()}>فحص</SecondaryButton>
          </div>
          {lookupResult && (
            <div className="rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] p-4 text-sm">
              {lookupResult.valid ? (
                <div className="space-y-1">
                  <p className="font-bold text-[#48735A]">كارت فعال</p>
                  <p>الرصيد الحالي: <strong>{lookupResult.balancePoints} نقطة</strong></p>
                  <p>القيمة التقديرية: <strong>{formatEGP(lookupResult.valuePiastres)}</strong></p>
                </div>
              ) : (
                <p className="font-bold text-[#9A342A]">الكارت غير موجود أو منتهي الصلاحية.</p>
              )}
            </div>
          )}

          <div className="border-t border-[#E8E2D8] pt-4">
            <h3 className="mb-3 text-sm font-bold">أحدث حركات النقاط</h3>
            {(txQ.data ?? []).length === 0 ? (
              <EmptyState icon={<Gift className="size-5" />} title="لا توجد حركات نقاط بعد" description="تُسجّل النقاط تلقائيًا عند تسليم الطلب وتُعكس تلقائيًا في حالة المرتجع." />
            ) : (
              <div className="space-y-2">
                {(txQ.data ?? []).slice(0, 10).map((t) => (
                  <div key={t.id} className="flex items-center justify-between rounded-xl border border-[#E8E2D8] p-2.5 text-xs">
                    <div>
                      <p className="font-bold">{t.note || t.reason}</p>
                      <p className="text-[#7B6557]">{formatCairoDateTime(t.createdAt)}</p>
                    </div>
                    <span className={`font-bold ${t.deltaPoints > 0 ? "text-[#48735A]" : "text-[#9A342A]"}`} dir="ltr">
                      {t.deltaPoints > 0 ? `+${t.deltaPoints}` : t.deltaPoints}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
