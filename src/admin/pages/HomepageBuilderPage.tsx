import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Plus,
  Save,
  Rocket,
  History,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
  ArrowUp,
  ArrowDown,
  Undo2,
  Calendar,
} from "lucide-react";
import StorefrontApp from "../../App";
import LanguageProvider from "../../LanguageProvider";
import { StorefrontProvider } from "../../contexts/StorefrontProvider";
import { createDefaultProducts, createDefaultSiteDocument } from "../../lib/defaultStorefront";
import { cairoInputToUtc, formatCairoDateTime, utcToCairoInput } from "../../lib/cairoTime";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import {
  Card,
  ConfirmDialog,
  Field,
  LocalizedInput,
  Modal,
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
  HeroSectionProps,
  PageSection,
  ProductsSectionProps,
  PromoBannerProps,
  QuizBannerProps,
  SectionType,
  SiteDocument,
  StorefrontPayload,
  WhySokoonProps,
} from "../../types/storefront";

function ScaledPreviewFrame({
  device,
  lang,
  children,
}: {
  device: "desktop" | "tablet" | "mobile";
  lang: "ar" | "en";
  children: ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(640);

  const logicalWidth = device === "desktop" ? 1360 : device === "tablet" ? 768 : 390;

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setContainerWidth(entry.contentRect.width);
    });
    ro.observe(el);
    setContainerWidth(el.clientWidth || 640);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;

    doc.open();
    doc.write(`<!doctype html><html lang="${lang}" dir="${lang === "en" ? "ltr" : "rtl"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;background:#FFF5E7;color:#43200E;overflow-x:hidden"><div id="preview-root"></div></body></html>`);
    doc.close();

    // Clone current page stylesheets & inline style tags so the REAL components render pixel-identically
    const head = doc.head;
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
      head.appendChild(node.cloneNode(true));
    });

    const root = doc.getElementById("preview-root");
    setMountNode(root);
  }, [lang]);

  const scale = Math.min(1, Math.max(0.25, (containerWidth - 16) / logicalWidth));
  const scaledHeight = 680;
  const iframeHeight = Math.round(scaledHeight / scale);

  return (
    <div ref={wrapperRef} className="w-full overflow-hidden rounded-2xl bg-[#E8E2D8]/50 p-2">
      <div
        className="relative mx-auto overflow-hidden rounded-xl border border-[#D8CFC2] bg-[#FFF5E7] shadow-lg"
        style={{ width: Math.round(logicalWidth * scale), height: scaledHeight }}
      >
        <iframe
          ref={iframeRef}
          title="معاينة الصفحة الرئيسية"
          style={{
            width: logicalWidth,
            height: iframeHeight,
            border: 0,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            position: "absolute",
            top: 0,
            left: 0,
            background: "#FFF5E7",
          }}
        />
        {mountNode && createPortal(children, mountNode)}
      </div>
    </div>
  );
}

const SECTION_LABELS: Record<SectionType, string> = {
  hero: "بداية الصفحة (Hero)",
  quiz_banner: "شريط اكتشف قهوتك",
  coffee_story: "رحلة البن التفاعلية",
  products: "مجموعة المنتجات",
  brewing: "طريقة التحضير",
  why_sokoon: "ليه تختار سُكون؟",
  faq: "الأسئلة الشائعة",
  promo_banner: "بانر ترويجي",
};

function SortableSectionItem({
  section,
  selected,
  index,
  total,
  onSelect,
  onToggle,
  onMove,
  onDuplicate,
  onDelete,
}: {
  section: PageSection;
  selected: boolean;
  index: number;
  total: number;
  onSelect: () => void;
  onToggle: () => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const canDeleteOrDup = section.type === "promo_banner";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-1.5 rounded-xl border p-2 ${
        selected ? "border-[#482819] bg-[#FAF6F0]" : "border-[#E8E2D8] bg-white hover:border-[#C5B3A0]"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="سحب لإعادة الترتيب"
        className="cursor-grab touch-none rounded-lg p-1 text-[#9A887A] hover:bg-[#EFEBE3] active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>

      <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-start">
        <p className={`truncate text-xs font-bold ${section.enabled ? "text-[#38251C]" : "text-[#9A887A] line-through"}`}>
          {SECTION_LABELS[section.type]}
        </p>
        {(section.startsAt || section.endsAt) && (
          <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#9A572D]">
            <Calendar className="size-3" /> مجدول
          </p>
        )}
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label="لأعلى" className="rounded p-1 text-[#7B6557] hover:bg-[#EFEBE3] disabled:opacity-30">
          <ArrowUp className="size-3.5" />
        </button>
        <button type="button" disabled={index === total - 1} onClick={() => onMove(1)} aria-label="لأسفل" className="rounded p-1 text-[#7B6557] hover:bg-[#EFEBE3] disabled:opacity-30">
          <ArrowDown className="size-3.5" />
        </button>
        <button type="button" onClick={onToggle} aria-label={section.enabled ? "إخفاء" : "إظهار"} className={`rounded p-1 ${section.enabled ? "text-[#48735A]" : "text-[#9A887A]"} hover:bg-[#EFEBE3]`}>
          {section.enabled ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
        </button>
        {canDeleteOrDup && (
          <>
            <button type="button" onClick={onDuplicate} aria-label="نسخ" className="rounded p-1 text-[#7B6557] hover:bg-[#EFEBE3]">
              <Copy className="size-3.5" />
            </button>
            <button type="button" onClick={onDelete} aria-label="حذف" className="rounded p-1 text-[#9A342A] hover:bg-[#FEF2F2]">
              <Trash2 className="size-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function HomepageBuilderPage() {
  const { accessToken, configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const versionsQ = useQuery({
    queryKey: ["admin", "site-versions"],
    queryFn: () => adminService.getSiteVersions(accessToken),
  });
  const variantsQ = useQuery({
    queryKey: ["admin", "variants"],
    queryFn: adminService.listVariants,
  });

  const [doc, setDoc] = useState<SiteDocument>(() => createDefaultSiteDocument());
  const [selectedId, setSelectedId] = useState<string>("hero");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewLang, setPreviewLang] = useState<"ar" | "en">("ar");
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [dirty, setDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);

  useEffect(() => {
    const base = versionsQ.data?.draft?.document ?? versionsQ.data?.published?.document;
    if (base && !dirty) {
      setDoc(base as SiteDocument);
      setLastSaved(versionsQ.data?.draft?.updated_at ?? versionsQ.data?.published?.published_at ?? null);
    }
  }, [versionsQ.data, dirty]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const selectedSection = doc.sections.find((s) => s.id === selectedId) ?? doc.sections[0];

  const updateDoc = (updater: (prev: SiteDocument) => SiteDocument) => {
    setDoc((prev) => updater(prev));
    setDirty(true);
  };

  const updateSection = (id: string, patch: Partial<PageSection>) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const updateSectionProps = <T extends Record<string, any>>(id: string, patch: Partial<T>) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, props: { ...(s.props as any), ...patch } } : s)),
    }));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    updateDoc((prev) => {
      const oldIdx = prev.sections.findIndex((s) => s.id === active.id);
      const newIdx = prev.sections.findIndex((s) => s.id === over.id);
      const moved = arrayMove(prev.sections, oldIdx, newIdx).map((s, i) => ({ ...s, position: i + 1 }));
      return { ...prev, sections: moved };
    });
  };

  const moveSection = (id: string, dir: -1 | 1) => {
    updateDoc((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === id);
      const target = idx + dir;
      if (target < 0 || target >= prev.sections.length) return prev;
      const moved = arrayMove(prev.sections, idx, target).map((s, i) => ({ ...s, position: i + 1 }));
      return { ...prev, sections: moved };
    });
  };

  const addPromoBanner = () => {
    const newId = `promo-${Date.now()}`;
    const banner: PageSection<"promo_banner"> = {
      id: newId,
      sectionKey: newId,
      type: "promo_banner",
      anchorId: newId,
      position: doc.sections.length + 1,
      enabled: true,
      startsAt: null,
      endsAt: null,
      props: {
        bannerKind: "discount",
        showText: true,
        title: { ar: "عرض خاص لفترة محدودة", en: "Limited-time offer" },
        showDescription: true,
        description: { ar: "استخدم الكود عند إتمام الطلب للحصول على خصم حصري.", en: "Use the code at checkout for an exclusive discount." },
        showImage: false,
        desktopImage: "",
        mobileImage: "",
        imageAlt: { ar: "", en: "" },
        showButton: true,
        button: { enabled: true, label: { ar: "تسوّق الآن", en: "Shop now" }, actionType: "section", target: "#products" },
        couponCode: "",
        showCountdown: false,
        countdownEndsAt: null,
        dismissible: false,
      },
    };
    updateDoc((prev) => ({
      ...prev,
      sections: [banner, ...prev.sections].map((s, i) => ({ ...s, position: i + 1 })),
    }));
    setSelectedId(newId);
    push("success", "تمت إضافة بانر ترويجي جديد — عدّل نصوصه وجدولته من يمين الشاشة.");
  };

  const duplicateSection = (id: string) => {
    const target = doc.sections.find((s) => s.id === id);
    if (!target || target.type !== "promo_banner") return;
    const copyId = `promo-${Date.now()}`;
    const copy: PageSection = {
      ...JSON.parse(JSON.stringify(target)),
      id: copyId,
      sectionKey: copyId,
      anchorId: copyId,
    };
    updateDoc((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === id);
      const next = [...prev.sections];
      next.splice(idx + 1, 0, copy);
      return { ...prev, sections: next.map((s, i) => ({ ...s, position: i + 1 })) };
    });
    setSelectedId(copyId);
  };

  const deleteSection = (id: string) => {
    updateDoc((prev) => {
      const next = prev.sections.filter((s) => s.id !== id).map((s, i) => ({ ...s, position: i + 1 }));
      return { ...prev, sections: next };
    });
    if (selectedId === id) setSelectedId("hero");
  };

  const saveDraft = async () => {
    if (!configured) {
      push("warning", "لا يمكن الحفظ على الخادم قبل توصيل Supabase (راجع SUPABASE_SETUP.md).");
      return;
    }
    setSaving(true);
    try {
      const expectedRevision = versionsQ.data?.draft?.revision ?? null;
      const res = await adminService.saveDraft(accessToken, doc, expectedRevision, doc.label || "مسودة محرّر الصفحة", doc.scheduledPublishAt);
      setDirty(false);
      setLastSaved(res.draft.updated_at);
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
      push("success", `تم حفظ المسودة (مراجعة رقم ${res.draft.revision}).`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل حفظ المسودة.");
    } finally {
      setSaving(false);
    }
  };

  const publishNow = async () => {
    setConfirmPublish(false);
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لنشر التغييرات على الموقع المباشر.");
      return;
    }
    setPublishing(true);
    try {
      if (dirty) {
        const expectedRevision = versionsQ.data?.draft?.revision ?? null;
        await adminService.saveDraft(accessToken, doc, expectedRevision, doc.label || "نشر مباشر", null);
      }
      const res = await adminService.publishVersion(accessToken, undefined, "publish");
      setDirty(false);
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
      push("success", `تم نشر النسخة #${res.version_number} بنجاح على الموقع العام!`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل النشر — لم تتأثر النسخة الحالية على الموقع.");
    } finally {
      setPublishing(false);
    }
  };

  const discardChanges = () => {
    setConfirmDiscard(false);
    const base = versionsQ.data?.draft?.document ?? versionsQ.data?.published?.document ?? createDefaultSiteDocument();
    setDoc(base as SiteDocument);
    setDirty(false);
    push("info", "تم التراجع عن التعديلات غير المحفوظة.");
  };

  const restoreVersion = async (versionId: string) => {
    setRestoreTarget(null);
    try {
      const res = await adminService.publishVersion(accessToken, versionId, "restore");
      setDirty(false);
      await qc.invalidateQueries({ queryKey: ["admin", "site-versions"] });
      push("success", `تم استرجاع النسخة #${res.version_number} بنجاح دون المساس بالطلبات أو المخزون.`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "تعذّر استرجاع النسخة.");
    }
  };

  // Real landing page preview payload powered directly by draft state
  const previewPayload = useMemo<StorefrontPayload>(
    () => ({
      source: "default",
      version: doc.version,
      publishedAt: doc.publishedAt,
      serverTime: new Date().toISOString(),
      settings: doc.settings,
      navbar: doc.navbar,
      footer: doc.footer,
      systemMessages: doc.systemMessages,
      quiz: doc.quiz,
      sections: doc.sections,
      activeBanners: [],
      products: variantsQ.data?.length ? variantsQ.data : createDefaultProducts(),
      shippingZones: [],
    }),
    [doc, variantsQ.data]
  );

  return (
    <div className="pb-20 lg:pb-0">
      {!configured && <SetupNotice />}

      {/* Top editor bar */}
      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${dirty ? "bg-[#9A572D]/15 text-[#7A3F1A]" : "bg-[#48735A]/15 text-[#2E523D]"}`}>
            {dirty ? "تعديلات غير محفوظة (مسودة)" : "متطابق مع آخر حفظ"}
          </span>
          {lastSaved && (
            <span className="text-xs text-[#7B6557]">آخر حفظ: {formatCairoDateTime(lastSaved)}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SecondaryButton onClick={() => setShowHistory(true)}>
            <History className="size-4" /> سجل النسخ
          </SecondaryButton>
          {dirty && (
            <SecondaryButton onClick={() => setConfirmDiscard(true)}>
              <Undo2 className="size-4" /> تراجع
            </SecondaryButton>
          )}
          <SecondaryButton disabled={saving} onClick={() => void saveDraft()}>
            <Save className="size-4" /> {saving ? "جاري الحفظ…" : "حفظ مسودة"}
          </SecondaryButton>
          <PrimaryButton disabled={publishing} onClick={() => setConfirmPublish(true)}>
            <Rocket className="size-4" /> {publishing ? "جاري النشر…" : "نشر الآن"}
          </PrimaryButton>
        </div>
      </Card>

      {/* Mobile Edit/Preview Tabs */}
      <div className="mb-4 grid grid-cols-2 gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={`min-h-11 rounded-xl font-bold ${mobileTab === "edit" ? "bg-[#482819] text-white" : "border border-[#E8E2D8] bg-white"}`}
        >
          تعديل الأقسام
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`min-h-11 rounded-xl font-bold ${mobileTab === "preview" ? "bg-[#482819] text-white" : "border border-[#E8E2D8] bg-white"}`}
        >
          المعاينة المباشرة
        </button>
      </div>

      {/* Split-screen workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[430px_minmax(0,1fr)]">
        {/* RIGHT: Sections list & Conditional Editor */}
        <div className={`space-y-4 ${mobileTab === "preview" ? "hidden lg:block" : ""}`}>
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#38251C]">أقسام الصفحة (اسحب للترتيب)</h2>
              <button
                type="button"
                onClick={addPromoBanner}
                className="inline-flex items-center gap-1 rounded-xl bg-[#9A572D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#7D4420]"
              >
                <Plus className="size-3.5" /> إضافة بانر
              </button>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={doc.sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-1.5">
                  {doc.sections.map((section, idx) => (
                    <SortableSectionItem
                      key={section.id}
                      section={section}
                      index={idx}
                      total={doc.sections.length}
                      selected={selectedSection?.id === section.id}
                      onSelect={() => setSelectedId(section.id)}
                      onToggle={() => updateSection(section.id, { enabled: !section.enabled })}
                      onMove={(d) => moveSection(section.id, d)}
                      onDuplicate={() => duplicateSection(section.id)}
                      onDelete={() => deleteSection(section.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </Card>

          {selectedSection && (
            <Card className="space-y-4 p-4">
              <div className="border-b border-[#E8E2D8] pb-3">
                <h3 className="text-base font-bold text-[#482819]">{SECTION_LABELS[selectedSection.type]}</h3>
                <p className="text-xs text-[#7B6557]">المعرّف الثابت: <code className="font-mono">#{selectedSection.anchorId}</code></p>
              </div>

              <ToggleSwitch
                checked={selectedSection.enabled}
                onChange={(v) => updateSection(selectedSection.id, { enabled: v })}
                label="إظهار هذا القسم في الموقع"
                description="عند الإخفاء تُخفى روابطه تلقائيًا من القائمة والفوتر مع الاحتفاظ بالقيم المحفوظة"
              />

              {/* Cairo Schedule Window */}
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] p-3 sm:grid-cols-2">
                <Field label="بدء الظهور (توقيت القاهرة)">
                  <input
                    type="datetime-local"
                    dir="ltr"
                    value={utcToCairoInput(selectedSection.startsAt)}
                    onChange={(e) => updateSection(selectedSection.id, { startsAt: cairoInputToUtc(e.target.value) })}
                    className={inputClass}
                  />
                </Field>
                <Field label="انتهاء الظهور (توقيت القاهرة)">
                  <input
                    type="datetime-local"
                    dir="ltr"
                    value={utcToCairoInput(selectedSection.endsAt)}
                    onChange={(e) => updateSection(selectedSection.id, { endsAt: cairoInputToUtc(e.target.value) })}
                    className={inputClass}
                  />
                </Field>
              </div>

              {/* Conditional fields per section type */}
              {selectedSection.type === "hero" && (() => {
                const p = selectedSection.props as HeroSectionProps;
                return (
                  <div className="space-y-3">
                    <ToggleSwitch checked={p.showLogo} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showLogo: v })} label="إظهار الشعار" />
                    {p.showLogo && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <Field label="رابط صورة الشعار">
                          <input dir="ltr" value={p.logoUrl} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { logoUrl: e.target.value })} className={inputClass} />
                        </Field>
                        <LocalizedInput label="النص البديل للشعار" value={p.logoAlt} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { logoAlt: v })} />
                      </div>
                    )}

                    <ToggleSwitch checked={p.showBadge} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showBadge: v })} label="إظهار شارة ترويجية" />
                    {p.showBadge && (
                      <div className="border-s-2 border-[#9A572D]/35 ps-3">
                        <LocalizedInput label="نص الشارة" value={p.badgeText} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { badgeText: v })} />
                      </div>
                    )}

                    <ToggleSwitch checked={p.showHeading} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showHeading: v })} label="إظهار العنوان الرئيسي" />
                    {p.showHeading && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <LocalizedInput label="السطر الأول" value={p.headingLine1} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { headingLine1: v })} />
                        <LocalizedInput label="السطر الثاني (النحاسي)" value={p.headingLine2} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { headingLine2: v })} />
                      </div>
                    )}

                    <ToggleSwitch checked={p.showDescription} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showDescription: v })} label="إظهار الوصف" />
                    {p.showDescription && (
                      <div className="border-s-2 border-[#9A572D]/35 ps-3">
                        <LocalizedInput label="الوصف" multiline value={p.description} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { description: v })} />
                      </div>
                    )}

                    <ToggleSwitch checked={p.showPrimaryButton} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showPrimaryButton: v })} label="إظهار الزر الأساسي" />
                    {p.showPrimaryButton && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <LocalizedInput label="نص الزر الأساسي" value={p.primaryButton.label} onChange={(label) => updateSectionProps<HeroSectionProps>(selectedSection.id, { primaryButton: { ...p.primaryButton, label } })} />
                        <div className="grid grid-cols-2 gap-2">
                          <Field label="نوع الإجراء">
                            <select value={p.primaryButton.actionType} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { primaryButton: { ...p.primaryButton, actionType: e.target.value as any } })} className={inputClass}>
                              <option value="section">الانتقال لقسم</option>
                              <option value="quiz">فتح اختبار القهوة</option>
                              <option value="external">رابط خارجي</option>
                            </select>
                          </Field>
                          <Field label="الوجهة">
                            <input dir="ltr" value={p.primaryButton.target} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { primaryButton: { ...p.primaryButton, target: e.target.value } })} className={inputClass} />
                          </Field>
                        </div>
                      </div>
                    )}

                    <ToggleSwitch checked={p.showSecondaryButton} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showSecondaryButton: v })} label="إظهار الزر الثانوي" />
                    {p.showSecondaryButton && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <LocalizedInput label="نص الزر الثانوي" value={p.secondaryButton.label} onChange={(label) => updateSectionProps<HeroSectionProps>(selectedSection.id, { secondaryButton: { ...p.secondaryButton, label } })} />
                        <div className="grid grid-cols-2 gap-2">
                          <Field label="نوع الإجراء">
                            <select value={p.secondaryButton.actionType} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { secondaryButton: { ...p.secondaryButton, actionType: e.target.value as any } })} className={inputClass}>
                              <option value="quiz">فتح اختبار القهوة</option>
                              <option value="section">الانتقال لقسم</option>
                              <option value="external">رابط خارجي</option>
                            </select>
                          </Field>
                          <Field label="الوجهة">
                            <input dir="ltr" value={p.secondaryButton.target} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { secondaryButton: { ...p.secondaryButton, target: e.target.value } })} className={inputClass} />
                          </Field>
                        </div>
                      </div>
                    )}

                    <ToggleSwitch checked={p.showBackgroundImage} onChange={(v) => updateSectionProps<HeroSectionProps>(selectedSection.id, { showBackgroundImage: v })} label="إظهار صورة الخلفية / الشجرة" />
                    {p.showBackgroundImage && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <Field label="صورة الكمبيوتر">
                          <input dir="ltr" value={p.desktopImage} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { desktopImage: e.target.value })} className={inputClass} />
                        </Field>
                        <Field label="صورة الموبايل">
                          <input dir="ltr" value={p.mobileImage} onChange={(e) => updateSectionProps<HeroSectionProps>(selectedSection.id, { mobileImage: e.target.value })} className={inputClass} />
                        </Field>
                      </div>
                    )}
                  </div>
                );
              })()}

              {selectedSection.type === "quiz_banner" && (() => {
                const p = selectedSection.props as QuizBannerProps;
                return (
                  <div className="space-y-3">
                    <ToggleSwitch checked={p.showIcon} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { showIcon: v })} label="إظهار أيقونة الفنجان" />
                    <ToggleSwitch checked={p.showTitle} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { showTitle: v })} label="إظهار العنوان" />
                    {p.showTitle && <LocalizedInput label="العنوان" value={p.title} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { title: v })} />}
                    <ToggleSwitch checked={p.showDescription} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { showDescription: v })} label="إظهار الوصف" />
                    {p.showDescription && <LocalizedInput label="الوصف" value={p.description} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { description: v })} />}
                    <ToggleSwitch checked={p.showButton} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { showButton: v })} label="إظهار زر فتح الاختبار" />
                    {p.showButton && <LocalizedInput label="نص الزر" value={p.buttonLabel} onChange={(v) => updateSectionProps<QuizBannerProps>(selectedSection.id, { buttonLabel: v })} />}
                  </div>
                );
              })()}

              {selectedSection.type === "products" && (() => {
                const p = selectedSection.props as ProductsSectionProps;
                return (
                  <div className="space-y-3">
                    <ToggleSwitch checked={p.showBranchDivider} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showBranchDivider: v })} label="إظهار فاصل الغصن" />
                    <ToggleSwitch checked={p.showHeading} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showHeading: v })} label="إظهار العنوان" />
                    {p.showHeading && <LocalizedInput label="عنوان القسم" value={p.title} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { title: v })} />}
                    <ToggleSwitch checked={p.showDescription} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showDescription: v })} label="إظهار الوصف" />
                    {p.showDescription && <LocalizedInput label="وصف القسم" value={p.description} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { description: v })} />}
                    <ToggleSwitch checked={p.showFilters} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showFilters: v })} label="إظهار شريط الفلاتر" />
                    {p.showFilters && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <ToggleSwitch checked={p.showRoastFilter} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showRoastFilter: v })} label="فلتر التحميص" />
                        <ToggleSwitch checked={p.showBlendFilter} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showBlendFilter: v })} label="فلتر الخلطة" />
                        <ToggleSwitch checked={p.showSizeFilter} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { showSizeFilter: v })} label="فلتر الوزن" />
                      </div>
                    )}
                    <LocalizedInput label="شارة نفاد المخزون" value={p.outOfStockLabel} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { outOfStockLabel: v })} />
                    <LocalizedInput label="نص زر الإضافة للسلة" value={p.addToCartLabel} onChange={(v) => updateSectionProps<ProductsSectionProps>(selectedSection.id, { addToCartLabel: v })} />
                  </div>
                );
              })()}

              {selectedSection.type === "promo_banner" && (() => {
                const p = selectedSection.props as PromoBannerProps;
                return (
                  <div className="space-y-3">
                    <Field label="نوع البانر">
                      <select value={p.bannerKind} onChange={(e) => updateSectionProps<PromoBannerProps>(selectedSection.id, { bannerKind: e.target.value as any })} className={inputClass}>
                        <option value="discount">بانر خصم</option>
                        <option value="announcement">شريط إعلان علوي</option>
                        <option value="cta">دعوة لإجراء (CTA)</option>
                        <option value="image">بانر بصورة</option>
                        <option value="countdown">عدّاد تنازلي</option>
                      </select>
                    </Field>
                    <ToggleSwitch checked={p.showText} onChange={(v) => updateSectionProps<PromoBannerProps>(selectedSection.id, { showText: v })} label="إظهار العنوان" />
                    {p.showText && <LocalizedInput label="عنوان البانر" value={p.title} onChange={(v) => updateSectionProps<PromoBannerProps>(selectedSection.id, { title: v })} />}
                    <ToggleSwitch checked={p.showDescription} onChange={(v) => updateSectionProps<PromoBannerProps>(selectedSection.id, { showDescription: v })} label="إظهار الوصف" />
                    {p.showDescription && <LocalizedInput label="وصف البانر" multiline value={p.description} onChange={(v) => updateSectionProps<PromoBannerProps>(selectedSection.id, { description: v })} />}
                    <Field label="كود الكوبون المرتبط (للعرض الإعلاني فقط)">
                      <input dir="ltr" value={p.couponCode} onChange={(e) => updateSectionProps<PromoBannerProps>(selectedSection.id, { couponCode: e.target.value.toUpperCase() })} placeholder="SOKOON10" className={inputClass} />
                    </Field>
                    <ToggleSwitch checked={p.showCountdown} onChange={(v) => updateSectionProps<PromoBannerProps>(selectedSection.id, { showCountdown: v })} label="إظهار عدّاد تنازلي" />
                    {p.showCountdown && (
                      <Field label="موعد انتهاء العدّاد (توقيت القاهرة)">
                        <input type="datetime-local" dir="ltr" value={utcToCairoInput(p.countdownEndsAt)} onChange={(e) => updateSectionProps<PromoBannerProps>(selectedSection.id, { countdownEndsAt: cairoInputToUtc(e.target.value) })} className={inputClass} />
                      </Field>
                    )}
                    <ToggleSwitch checked={p.showButton} onChange={(v) => updateSectionProps<PromoBannerProps>(selectedSection.id, { showButton: v })} label="إظهار الزر" />
                    {p.showButton && (
                      <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                        <LocalizedInput label="نص الزر" value={p.button.label} onChange={(label) => updateSectionProps<PromoBannerProps>(selectedSection.id, { button: { ...p.button, label } })} />
                        <Field label="الوجهة">
                          <input dir="ltr" value={p.button.target} onChange={(e) => updateSectionProps<PromoBannerProps>(selectedSection.id, { button: { ...p.button, target: e.target.value } })} className={inputClass} />
                        </Field>
                      </div>
                    )}
                  </div>
                );
              })()}

              {(selectedSection.type === "coffee_story" ||
                selectedSection.type === "brewing" ||
                selectedSection.type === "why_sokoon" ||
                selectedSection.type === "faq") && (() => {
                const p = selectedSection.props as CoffeeStoryProps | BrewingSectionProps | WhySokoonProps | FaqSectionProps;
                return (
                  <div className="space-y-3">
                    <ToggleSwitch
                      checked={"showTitle" in p ? p.showTitle : true}
                      onChange={(v) => updateSectionProps<any>(selectedSection.id, { showTitle: v })}
                      label="إظهار عنوان القسم"
                    />
                    {"title" in p && p.showTitle && (
                      <LocalizedInput label="عنوان القسم" value={p.title} onChange={(v) => updateSectionProps<any>(selectedSection.id, { title: v })} />
                    )}
                    {"sectionTitle" in p && p.showTitle && (
                      <LocalizedInput label="عنوان القسم" value={p.sectionTitle} onChange={(v) => updateSectionProps<any>(selectedSection.id, { sectionTitle: v })} />
                    )}
                    {"showDescription" in p && (
                      <>
                        <ToggleSwitch checked={p.showDescription} onChange={(v) => updateSectionProps<any>(selectedSection.id, { showDescription: v })} label="إظهار الوصف" />
                        {p.showDescription && (
                          <LocalizedInput label="الوصف" multiline value={p.description} onChange={(v) => updateSectionProps<any>(selectedSection.id, { description: v })} />
                        )}
                      </>
                    )}
                    {"showImage" in p && (
                      <>
                        <ToggleSwitch checked={p.showImage} onChange={(v) => updateSectionProps<any>(selectedSection.id, { showImage: v })} label="إظهار الصورة" />
                        {p.showImage && (
                          <div className="space-y-2 border-s-2 border-[#9A572D]/35 ps-3">
                            <Field label="رابط صورة بديلة (اتركه فارغًا للصورة الأصلية)">
                              <input dir="ltr" value={p.imageUrl} onChange={(e) => updateSectionProps<any>(selectedSection.id, { imageUrl: e.target.value })} className={inputClass} />
                            </Field>
                            <LocalizedInput label="النص البديل للصورة" value={p.imageAlt} onChange={(v) => updateSectionProps<any>(selectedSection.id, { imageAlt: v })} />
                          </div>
                        )}
                      </>
                    )}
                    <p className="rounded-xl bg-[#FAF8F4] p-3 text-xs text-[#6B5447]">
                      لتعديل كل الخطوات والأسئلة والآراء بتفصيل أكبر افتح صفحة <strong>إدارة كل النصوص</strong>.
                    </p>
                  </div>
                );
              })()}
            </Card>
          )}
        </div>

        {/* LEFT: REAL LIVE LANDING PAGE PREVIEW */}
        <div className={mobileTab === "edit" ? "hidden lg:block" : ""}>
          <Card className="sticky top-20 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E2D8] bg-[#FAF8F4] px-4 py-2.5">
              <div className="flex items-center gap-1 rounded-xl border border-[#E8E2D8] bg-white p-0.5">
                {([
                  ["desktop", Monitor, "كمبيوتر"],
                  ["tablet", Tablet, "تابلت"],
                  ["mobile", Smartphone, "موبايل"],
                ] as const).map(([key, Icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreviewDevice(key)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      previewDevice === key ? "bg-[#482819] text-white" : "text-[#6B5447] hover:bg-[#F7F5F0]"
                    }`}
                  >
                    <Icon className="size-3.5" /> {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewLang((l) => (l === "ar" ? "en" : "ar"))}
                  className="rounded-lg border border-[#E8E2D8] bg-white px-3 py-1 text-xs font-bold text-[#38251C]"
                >
                  {previewLang === "ar" ? "عرض بالإنجليزية" : "عرض بالعربية"}
                </button>
                <span className="rounded-full bg-[#9A572D]/15 px-2.5 py-1 text-[11px] font-bold text-[#7A3F1A]">
                  معاينة المسودة الحقيقية
                </span>
              </div>
            </div>

            <div className="p-2">
              <ScaledPreviewFrame device={previewDevice} lang={previewLang}>
                <LanguageProvider initialLanguage={previewLang}>
                  <StorefrontProvider previewData={previewPayload} language={previewLang}>
                    <StorefrontApp />
                  </StorefrontProvider>
                </LanguageProvider>
              </ScaledPreviewFrame>
            </div>
          </Card>
        </div>
      </div>

      {/* Sticky mobile bottom actions */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-[#E8E2D8] bg-white p-3 lg:hidden">
        <SecondaryButton className="flex-1" onClick={() => setMobileTab(mobileTab === "edit" ? "preview" : "edit")}>
          <Eye className="size-4" /> {mobileTab === "edit" ? "معاينة" : "تعديل"}
        </SecondaryButton>
        <PrimaryButton className="flex-1" disabled={saving} onClick={() => void saveDraft()}>
          <Save className="size-4" /> حفظ مسودة
        </PrimaryButton>
      </div>

      {/* Version history modal */}
      <Modal open={showHistory} title="سجل النسخ والاسترجاع" onClose={() => setShowHistory(false)}>
        <p className="mb-4 text-xs text-[#6B5447]">
          استرجاع أي نسخة سابقة يعيد محتوى الصفحة فقط، ولا يغيّر المخزون أو الطلبات أو الأسعار إطلاقًا.
        </p>
        <div className="space-y-2">
          {(versionsQ.data?.versions ?? []).length === 0 ? (
            <p className="rounded-xl bg-[#FAF8F4] p-4 text-center text-sm text-[#7B6557]">لا توجد نسخ محفوظة في قاعدة البيانات بعد.</p>
          ) : (
            (versionsQ.data?.versions ?? []).map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E2D8] p-3">
                <div>
                  <p className="text-sm font-bold">
                    نسخة #{v.version_number} — {v.label || (v.status === "published" ? "منشورة" : "أرشيف")}
                  </p>
                  <p className="text-xs text-[#7B6557]">
                    {v.status === "published" ? "الحالية على الموقع" : v.status === "draft" ? "مسودة" : "مؤرشفة"} · {formatCairoDateTime(v.published_at || v.updated_at)}
                  </p>
                </div>
                {v.status !== "published" && (
                  <SecondaryButton onClick={() => setRestoreTarget(v.id)}>
                    <RotateCcw className="size-3.5" /> استرجاع
                  </SecondaryButton>
                )}
              </div>
            ))
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmPublish}
        title="تأكيد نشر التغييرات"
        message="سيتم نشر المسودة الحالية لتظهر فورًا لجميع زوار الموقع بدون إعادة نشر على Vercel. هل تريد المتابعة؟"
        confirmLabel="نشر الآن"
        onConfirm={() => void publishNow()}
        onCancel={() => setConfirmPublish(false)}
      />
      <ConfirmDialog
        open={confirmDiscard}
        title="التراجع عن التعديلات"
        message="سيتم تجاهل جميع التعديلات غير المحفوظة والرجوع لآخر نسخة محفوظة. متابعة؟"
        confirmLabel="تراجع"
        danger
        onConfirm={discardChanges}
        onCancel={() => setConfirmDiscard(false)}
      />
      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title="استرجاع نسخة سابقة"
        message="سيتم نشر النسخة المختارة على الموقع العام فورًا. لن تتأثر الطلبات أو المخزون."
        confirmLabel="استرجاع ونشر"
        onConfirm={() => restoreTarget && void restoreVersion(restoreTarget)}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
}
