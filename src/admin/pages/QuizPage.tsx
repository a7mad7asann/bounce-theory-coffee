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
  LocalizedInput,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  ToggleSwitch,
} from "../components/AdminUI";

export default function QuizPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();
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

  const updateQuiz = (fn: (q: SiteDocument["quiz"]) => SiteDocument["quiz"]) => {
    setDoc((prev) => ({ ...prev, quiz: fn(prev.quiz) }));
    setDirty(true);
  };

  const save = async (publishAfter = false) => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لحفظ إعدادات الاختبار.");
      return;
    }
    setSaving(true);
    try {
      await adminService.saveDraft(accessToken, doc, versionsQ.data?.draft?.revision ?? null, "تحديث اختبار القهوة", doc.scheduledPublishAt);
      if (publishAfter) await adminService.publishVersion(accessToken, undefined, "publish");
      setDirty(false);
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
      push("success", publishAfter ? "تم حفظ ونشر إعدادات الاختبار!" : "تم حفظ المسودة.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="إدارة اختبار «اكتشف قهوتك»"
        description="عند إيقاف الاختبار بالكامل تختفي جميع مداخله تلقائيًا. عند نفاد مخزون ترشيح معين يقترح الاختبار بديلًا متوفرًا"
        actions={
          <>
            <SecondaryButton disabled={saving} onClick={() => void save(false)}><Save className="size-4" /> حفظ مسودة</SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void save(true)}><Rocket className="size-4" /> حفظ ونشر</PrimaryButton>
          </>
        }
      />
      {!configured && <SetupNotice />}

      <div className="space-y-4">
        <Card className="space-y-4 p-5">
          <ToggleSwitch
            checked={doc.quiz.enabled}
            onChange={(v) => updateQuiz((q) => ({ ...q, enabled: v }))}
            label="تفعيل اختبار «اكتشف قهوتك» بالكامل"
            description="إيقافه يخفي شريط الاختبار وأزراره من كامل الموقع"
          />
          <LocalizedInput label="عنوان الاختبار" value={doc.quiz.title} onChange={(v) => updateQuiz((q) => ({ ...q, title: v }))} />
          <LocalizedInput label="عنوان النتيجة" value={doc.quiz.resultHeading} onChange={(v) => updateQuiz((q) => ({ ...q, resultHeading: v }))} />
          <LocalizedInput label="رسالة نفاد المخزون واقتراح البديل" multiline value={doc.quiz.outOfStockNote} onChange={(v) => updateQuiz((q) => ({ ...q, outOfStockNote: v }))} />
          <LocalizedInput label="نص زر الإضافة للسلة" value={doc.quiz.ctaLabel} onChange={(v) => updateQuiz((q) => ({ ...q, ctaLabel: v }))} />
        </Card>

        {doc.quiz.questions.map((question, qIdx) => (
          <Card key={question.id} className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#482819]">السؤال {qIdx + 1}</h3>
              <ToggleSwitch
                checked={question.enabled}
                onChange={(v) => updateQuiz((q) => ({ ...q, questions: q.questions.map((it, i) => (i === qIdx ? { ...it, enabled: v } : it)) }))}
                label="مفعّل"
              />
            </div>
            <LocalizedInput
              label="نص السؤال"
              value={question.title}
              onChange={(v) => updateQuiz((q) => ({ ...q, questions: q.questions.map((it, i) => (i === qIdx ? { ...it, title: v } : it)) }))}
            />
            <div className="space-y-2 border-t border-[#E8E2D8] pt-3">
              {question.options.map((opt, oIdx) => (
                <div key={opt.id} className="rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#9A572D]">قيمة الربط: {opt.value}</span>
                    <ToggleSwitch
                      checked={opt.enabled}
                      onChange={(v) => updateQuiz((q) => ({
                        ...q,
                        questions: q.questions.map((qq, i) =>
                          i === qIdx ? { ...qq, options: qq.options.map((oo, j) => (j === oIdx ? { ...oo, enabled: v } : oo)) } : qq
                        ),
                      }))}
                      label="مفعّل"
                    />
                  </div>
                  <LocalizedInput
                    label="نص الاختيار"
                    value={opt.label}
                    onChange={(v) => updateQuiz((q) => ({
                      ...q,
                      questions: q.questions.map((qq, i) =>
                        i === qIdx ? { ...qq, options: qq.options.map((oo, j) => (j === oIdx ? { ...oo, label: v } : oo)) } : qq
                      ),
                    }))}
                  />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
