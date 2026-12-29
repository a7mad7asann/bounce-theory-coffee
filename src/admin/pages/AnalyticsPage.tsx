import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Plus, BarChart3 } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { egpToPiastres, formatEGP } from "../../lib/money";
import { allocateDiscount } from "../../lib/allocateDiscount";
import {
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  StatCard,
  inputClass,
} from "../components/AdminUI";

export default function AnalyticsPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [expOpen, setExpOpen] = useState(false);
  const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expCat, setExpCat] = useState("تغليف");
  const [expAmount, setExpAmount] = useState("");
  const [expNote, setExpNote] = useState("");

  const ordersQ = useQuery({ queryKey: ["admin", "orders"], queryFn: adminService.listOrders });
  const campaignsQ = useQuery({ queryKey: ["admin", "campaigns"], queryFn: adminService.listCampaigns });
  const opExpQ = useQuery({ queryKey: ["admin", "op-expenses"], queryFn: adminService.listOperatingExpenses });

  const report = useMemo(() => {
    const delivered = (ordersQ.data ?? []).filter((o) => o.status === "delivered");
    // A return changes the order status, so it is already excluded from delivered sales.
    const netProductRevenue = delivered.reduce(
      (s, o) => s + Math.max(0, o.subtotalPiastres - o.discountPiastres - o.loyaltyDiscountPiastres), 0
    );
    const cogs = delivered.reduce((s, o) => s + o.items.reduce((is, i) => is + i.unitCostPiastres * i.quantity, 0), 0);
    const grossProfit = netProductRevenue - cogs;
    const shippingCollected = delivered.reduce((s, o) => s + o.shippingFeePiastres, 0);
    const actualShippingCost = delivered.reduce((s, o) => s + o.actualShippingCostPiastres, 0);
    const contributionAfterShipping = grossProfit + shippingCollected - actualShippingCost;
    const adSpend = (campaignsQ.data ?? []).reduce((s, c) => s + c.actualSpendPiastres, 0);
    const contributionAfterMarketing = contributionAfterShipping - adSpend;
    const opExpenses = (opExpQ.data ?? []).reduce((s, e) => s + e.amountPiastres, 0);

    // Product profitability
    const prodMap = new Map<string, { sku: string; name: string; qty: number; rev: number; cost: number }>();
    for (const o of delivered) {
      const discount = o.discountPiastres + o.loyaltyDiscountPiastres;
      const saved = o.items.map(i => i.lineDiscountPiastres);
      // Older orders only stored the combined order discount.
      const shares = saved.reduce((a, b) => a + b, 0) === discount
        ? saved
        : allocateDiscount(o.items.map(i => i.lineTotalPiastres), discount);
      for (const [index, i] of o.items.entries()) {
        const cur = prodMap.get(i.sku) ?? { sku: i.sku, name: `${i.nameAr} ${i.size}`, qty: 0, rev: 0, cost: 0 };
        cur.qty += i.quantity;
        cur.rev += i.lineTotalPiastres - shares[index];
        cur.cost += i.unitCostPiastres * i.quantity;
        prodMap.set(i.sku, cur);
      }
    }

    return {
      deliveredCount: delivered.length,
      netProductRevenue,
      cogs,
      grossProfit,
      shippingCollected,
      actualShippingCost,
      contributionAfterShipping,
      adSpend,
      contributionAfterMarketing,
      opExpenses,
      hasOpExpenses: (opExpQ.data ?? []).length > 0,
      netProfit: contributionAfterMarketing - opExpenses,
      productRows: Array.from(prodMap.values()).sort((a, b) => (b.rev - b.cost) - (a.rev - a.cost)),
    };
  }, [ordersQ.data, campaignsQ.data, opExpQ.data]);

  const exportCsv = () => {
    const header = ["sku", "product", "qty", "revenue_egp", "cogs_egp", "gross_profit_egp"];
    const rows = report.productRows.map((p) => [
      p.sku, p.name, p.qty, (p.rev / 100).toFixed(2), (p.cost / 100).toFixed(2), ((p.rev - p.cost) / 100).toFixed(2),
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sokoon-profitability-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addExpense = async () => {
    const piastres = egpToPiastres(expAmount);
    if (!piastres || piastres <= 0) {
      push("error", "أدخل مبلغًا صحيحًا.");
      return;
    }
    try {
      await adminService.addOperatingExpense(expDate, expCat, piastres, expNote);
      await qc.invalidateQueries({ queryKey: ["admin", "op-expenses"] });
      setExpOpen(false);
      setExpAmount("");
      setExpNote("");
      push("success", "تم تسجيل المصروف التشغيلي.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل الحفظ.");
    }
  };

  return (
    <div>
      <PageHeader
        title="تقارير المبيعات والأرباح"
        description="محسوبة بالكامل بالقروش من تكاليف وأسعار الطلبات التاريخية المسلّمة فقط — لا يُعرض صافي الربح قبل تسجيل المصروفات التشغيلية"
        actions={
          <>
            <SecondaryButton onClick={() => setExpOpen(true)}><Plus className="size-4" /> تسجيل مصروف تشغيلي</SecondaryButton>
            <SecondaryButton onClick={exportCsv} disabled={report.productRows.length === 0}><Download className="size-4" /> تصدير CSV</SecondaryButton>
          </>
        }
      />
      {!configured && <SetupNotice />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="صافي إيراد المنتجات" value={formatEGP(report.netProductRevenue)} sublabel="بعد الخصومات والمرتجعات" />
        <StatCard label="مجمل الربح (Gross Profit)" value={formatEGP(report.grossProfit)} sublabel={`تكلفة البضاعة: ${formatEGP(report.cogs)}`} tone="success" />
        <StatCard label="المساهمة بعد الشحن" value={formatEGP(report.contributionAfterShipping)} sublabel={`محصّل: ${formatEGP(report.shippingCollected)} · فعلي: ${formatEGP(report.actualShippingCost)}`} tone="copper" />
        <StatCard label="المساهمة بعد التسويق" value={formatEGP(report.contributionAfterMarketing)} sublabel={`إنفاق إعلاني: ${formatEGP(report.adSpend)}`} tone={report.contributionAfterMarketing >= 0 ? "success" : "danger"} />
      </div>

      {report.hasOpExpenses && (
        <Card className="mt-4 flex items-center justify-between border-[#48735A]/30 bg-[#F0F7F3] p-5">
          <div>
            <p className="text-xs font-bold text-[#2E523D]">صافي الربح بعد المصروفات التشغيلية المسجّلة ({formatEGP(report.opExpenses)})</p>
            <p className="mt-1 text-3xl font-bold text-[#2E523D]">{formatEGP(report.netProfit)}</p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#2E523D]">مبني على المصروفات المسجّلة</span>
        </Card>
      )}

      <Card className="mt-6 p-5">
        <h2 className="mb-4 text-base font-bold">ربحية الأصناف (SKU)</h2>
        {report.productRows.length === 0 ? (
          <EmptyState icon={<BarChart3 className="size-5" />} title="لا توجد طلبات مسلّمة بعد" description="تُحسب الأرباح فقط من الطلبات التي وصلت لحالة «تم التسليم» باستخدام تكلفة الوحدة المسجّلة وقت الطلب." />
        ) : (
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.productRows.slice(0, 8).map((r) => ({ name: r.sku, profit: (r.rev - r.cost) / 100 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D8" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="profit" name="الربح (ج.م)" fill="#482819" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Modal open={expOpen} title="تسجيل مصروف تشغيلي" onClose={() => setExpOpen(false)}>
        <div className="space-y-3">
          <Field label="التاريخ"><input type="date" dir="ltr" value={expDate} onChange={(e) => setExpDate(e.target.value)} className={inputClass} /></Field>
          <Field label="التصنيف"><input value={expCat} onChange={(e) => setExpCat(e.target.value)} placeholder="تغليف / إيجار / شحن إضافي" className={inputClass} /></Field>
          <Field label="المبلغ (ج.م)"><input type="number" min="0" dir="ltr" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className={inputClass} /></Field>
          <Field label="ملاحظة"><input value={expNote} onChange={(e) => setExpNote(e.target.value)} className={inputClass} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setExpOpen(false)}>إلغاء</SecondaryButton>
            <PrimaryButton onClick={() => void addExpense()}>حفظ المصروف</PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
