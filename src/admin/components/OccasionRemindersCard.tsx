import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Power, Sparkles, TicketPercent, Image as ImageIcon, ChevronDown, ChevronUp } from "lucide-react";
import {
  COUPON_PREFILL_STORAGE_KEY,
  EGYPT_OCCASIONS_2027,
  diffDaysYmd,
  formatCairoDateShort,
  getTodayCairoYmd,
  type CouponPrefill,
  type SokoonOccasion,
} from "../data/egyptOccasions";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import type { CouponRecord } from "../../types/storefront";
import type { AdminRoute } from "../types";
import { Card } from "./AdminUI";

const ACK_STORAGE_KEY = "sokoon-occasion-acked-v1";

function loadAcked(): Set<string> {
  try {
    const raw = localStorage.getItem(ACK_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((x) => typeof x === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function saveAcked(set: Set<string>) {
  try {
    localStorage.setItem(ACK_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage quota/privacy errors
  }
}

interface Props {
  coupons: CouponRecord[];
  navigate: (to: AdminRoute) => void;
}

export default function OccasionRemindersCard({ coupons, navigate }: Props) {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [showAll, setShowAll] = useState(false);
  const [ackedIds, setAckedIds] = useState<Set<string>>(() => loadAcked());
  const [togglingCode, setTogglingCode] = useState<string | null>(null);

  const todayYmd = useMemo(() => getTodayCairoYmd(), []);
  const couponsByCode = useMemo(() => {
    const map = new Map<string, CouponRecord>();
    for (const c of coupons) map.set(c.code.trim().toUpperCase(), c);
    return map;
  }, [coupons]);

  const items = useMemo(() => {
    return EGYPT_OCCASIONS_2027.map((occ) => {
      const daysToEvent = diffDaysYmd(occ.eventDate, todayYmd);
      const daysToPrep = occ.prepStartDate ? diffDaysYmd(occ.prepStartDate, todayYmd) : daysToEvent;
      const daysToPrepEnd = occ.prepEndDate ? diffDaysYmd(occ.prepEndDate, todayYmd) : daysToEvent;
      const linkedCoupon = occ.suggestedCode ? couponsByCode.get(occ.suggestedCode.toUpperCase()) ?? null : null;
      const isCouponActive = Boolean(linkedCoupon?.active);
      const isPrepWindowNow = occ.prepStartDate !== null && daysToPrep <= 0 && daysToPrepEnd >= 0;
      const isSoon = (daysToPrep >= 0 && daysToPrep <= 14) || isPrepWindowNow;
      const isPassed = Math.max(daysToEvent, daysToPrepEnd) < 0;
      const isAcked = ackedIds.has(occ.id);
      return { occ, daysToEvent, daysToPrep, linkedCoupon, isCouponActive, isPrepWindowNow, isSoon, isPassed, isAcked };
    }).filter((x) => showAll || !x.isPassed);
  }, [todayYmd, couponsByCode, ackedIds, showAll]);

  const visible = showAll ? items : items.slice(0, 4);
  const urgentCount = items.filter((x) => x.isSoon && !x.isCouponActive && !x.isAcked && x.occ.category !== "greeting_only").length;

  const toggleAck = (id: string) => {
    setAckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveAcked(next);
      return next;
    });
  };

  const toggleCouponActive = async (coupon: CouponRecord) => {
    if (!configured) {
      push("warning", "أكمل تفعيل متغير المفتاح العام على الاستضافة ثم اعمل Redeploy لتفعيل الخصم.");
      return;
    }
    setTogglingCode(coupon.code);
    try {
      await adminService.upsertCoupon({ ...coupon, active: !coupon.active });
      await qc.invalidateQueries({ queryKey: ["admin", "coupons"] });
      push("success", !coupon.active ? `تم تفعيل خصم ${coupon.code}` : `تم إيقاف خصم ${coupon.code}`);
    } catch (err) {
      push("error", err instanceof Error ? err.message : "تعذّر تغيير حالة الخصم.");
    } finally {
      setTogglingCode(null);
    }
  };

  const openCoupon = (occ: SokoonOccasion) => {
    if (!occ.suggestedCode || !occ.suggestedOfferType) {
      navigate("/admin/coupons");
      return;
    }
    const prefill: CouponPrefill = {
      code: occ.suggestedCode,
      titleAr: occ.suggestedOfferLabelAr,
      discountType: occ.suggestedOfferType,
      discountValue: occ.suggestedOfferValue || "10",
      startsAt: occ.prepStartDate ? `${occ.prepStartDate}T09:00` : "",
      endsAt: occ.prepEndDate ? `${occ.prepEndDate}T23:59` : "",
      notes: occ.tipAr,
    };
    try {
      sessionStorage.setItem(COUPON_PREFILL_STORAGE_KEY, JSON.stringify(prefill));
    } catch {
      // ignore
    }
    navigate("/admin/coupons");
  };

  const getCountdownLabel = (daysToEvent: number, daysToPrep: number, isPrepWindowNow: boolean, isPassed: boolean) => {
    if (isPassed) return "انتهت المناسبة";
    if (isPrepWindowNow) return "وقت العرض شغّال الآن";
    if (daysToEvent === 0) return "اليوم!";
    if (daysToPrep === 0) return "ابدأ العرض اليوم";
    if (daysToPrep > 0 && daysToPrep <= 14) return `التجهيز خلال ${daysToPrep} يوم`;
    if (daysToEvent > 0) return `باقي ${daysToEvent} يوم`;
    return "قريبًا";
  };

  return (
    <Card className="mt-6 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#F5EBE0] text-[#9A572D]">
            <CalendarDays className="size-4" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#38251C]">
              تذكيرات الأعياد والمناسبات والخصومات
              {urgentCount > 0 && (
                <span className="rounded-full bg-[#9A572D] px-2 py-0.5 text-[11px] font-bold text-white">
                  {urgentCount} قريب
                </span>
              )}
            </h2>
            <p className="text-xs text-[#7B6557]">
              كل الكوبونات الموسمية محفوظة وجاهزة وموقوفة افتراضيًا — فعّل أي خصم بضغطة واحدة فقط.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#482819] hover:bg-[#F3EEE6]"
        >
          {showAll ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          {showAll ? "عرض الأقرب فقط" : `عرض كل المناسبات (${EGYPT_OCCASIONS_2027.length})`}
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="py-4 text-center text-sm text-[#7B6557]">لا توجد مناسبات متبقية في هذا العام — اضغط «عرض كل المناسبات» لمراجعة التقويم.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visible.map(({ occ, daysToEvent, daysToPrep, linkedCoupon, isCouponActive, isPrepWindowNow, isSoon, isPassed, isAcked }) => {
            const isGreeting = occ.category === "greeting_only";
            const badgeStyle = isCouponActive
              ? "bg-[#EAF4EE] text-[#48735A]"
              : isPrepWindowNow
                ? "bg-[#9A572D] text-white"
                : isSoon && !isGreeting
                  ? "bg-[#FFF3DB] text-[#8A5300]"
                  : linkedCoupon
                    ? "bg-[#F5EBE0] text-[#7A3F1A]"
                    : "bg-[#F4F1EC] text-[#6B5447]";

            return (
              <div
                key={occ.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 ${
                  isCouponActive
                    ? "border-[#48735A]/40 bg-[#F4F9F6]"
                    : isPrepWindowNow
                      ? "border-[#9A572D]/50 bg-[#FFF9F2]"
                      : isPassed
                        ? "border-[#E8E2D8] bg-[#FAF8F4] opacity-70"
                        : "border-[#E8E2D8] bg-white"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#38251C]">
                      {occ.nameAr}
                      {occ.approximate && (
                        <span className="mr-1.5 text-[10px] font-normal text-[#7B6557]">(تقريبي — يُؤكّد بالرؤية)</span>
                      )}
                    </p>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                      {isCouponActive
                        ? "مفعّل الآن ✓"
                        : linkedCoupon
                          ? "جاهز للتفعيل"
                          : getCountdownLabel(daysToEvent, daysToPrep, isPrepWindowNow, isPassed)}
                    </span>
                  </div>

                  <p className="text-xs text-[#6B5447]">
                    المناسبة: <strong>{formatCairoDateShort(occ.eventDate)}</strong>
                    {occ.prepStartDate && occ.prepEndDate && (
                      <>
                        {" • "}فترة العرض: <strong>{occ.prepStartDate}</strong> إلى <strong>{occ.prepEndDate}</strong>
                      </>
                    )}
                  </p>

                  <p className="flex items-start gap-1.5 text-xs leading-5 text-[#5C473C]">
                    <Sparkles className="mt-0.5 size-3.5 shrink-0 text-[#9A572D]" />
                    <span>
                      <strong>{occ.suggestedOfferLabelAr}:</strong> {occ.tipAr}
                    </span>
                  </p>
                </div>

                {!isPassed && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E8E2D8]/80 pt-3">
                    {!isGreeting && linkedCoupon ? (
                      <>
                        <button
                          type="button"
                          disabled={togglingCode === linkedCoupon.code}
                          onClick={() => void toggleCouponActive(linkedCoupon)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                            isCouponActive
                              ? "border border-[#48735A]/40 bg-white text-[#2E523D] hover:bg-[#EAF4EE]"
                              : "bg-[#48735A] text-white hover:bg-[#3A5E49]"
                          }`}
                        >
                          <Power className="size-3.5" />
                          {togglingCode === linkedCoupon.code
                            ? "جاري التحديث…"
                            : isCouponActive
                              ? `إيقاف (${linkedCoupon.code})`
                              : `تفعيل الآن (${linkedCoupon.code})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => openCoupon(occ)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#482819] hover:bg-[#F3EEE6]"
                        >
                          <TicketPercent className="size-3.5" />
                          تعديل
                        </button>
                      </>
                    ) : !isGreeting && occ.suggestedCode ? (
                      <button
                        type="button"
                        onClick={() => openCoupon(occ)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#482819] px-3 py-1.5 text-xs font-bold text-[#FFF5E7] hover:bg-[#5E3622]"
                      >
                        <TicketPercent className="size-3.5" />
                        تجهيز ({occ.suggestedCode})
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => navigate("/admin/banners")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#482819] hover:bg-[#F3EEE6]"
                    >
                      <ImageIcon className="size-3.5" />
                      {isGreeting ? "بانر تهنئة" : "بانر"}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleAck(occ.id)}
                      className={`mr-auto inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                        isAcked ? "bg-[#EAF4EE] text-[#48735A]" : "text-[#7B6557] hover:bg-[#F4F1EC]"
                      }`}
                    >
                      <CheckCircle2 className="size-3.5" />
                      {isAcked ? "تم التجهيز" : "تعليم كمُجهّز"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
