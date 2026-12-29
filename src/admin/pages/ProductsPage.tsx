import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Edit3, Archive, CheckCircle2, XCircle } from "lucide-react";
import { adminService } from "../services/adminService";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/AdminToastContext";
import { egpToPiastres, formatEGP, piastresToEgpInput } from "../../lib/money";
import type { AdminProductVariant } from "../../types/storefront";
import {
  Card,
  Field,
  InventoryStatusBadge,
  Modal,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  SetupNotice,
  SkeletonRows,
  ToggleSwitch,
  inputClass,
} from "../components/AdminUI";

export default function ProductsPage() {
  const { configured } = useAdminAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [roastFilter, setRoastFilter] = useState("");
  const [blendFilter, setBlendFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<AdminProductVariant | null>(null);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [sku, setSku] = useState("");
  const [priceEgp, setPriceEgp] = useState("");
  const [discountEgp, setDiscountEgp] = useState("");
  const [costEgp, setCostEgp] = useState("");
  const [lowThreshold, setLowThreshold] = useState("5");
  const [packaging, setPackaging] = useState("zip_pouch");
  const [featured, setFeatured] = useState(false);
  const [visible, setVisible] = useState(true);

  const variantsQ = useQuery({ queryKey: ["admin", "variants"], queryFn: adminService.listVariants });

  const openEdit = (v: AdminProductVariant) => {
    setEditing(v);
    setSku(v.sku);
    setPriceEgp(piastresToEgpInput(v.pricePiastres));
    setDiscountEgp(piastresToEgpInput(v.discountPricePiastres));
    setCostEgp(piastresToEgpInput(v.costPiastres));
    setLowThreshold(String(v.lowStockThreshold));
    setPackaging(v.packagingType);
    setFeatured(v.featured);
    setVisible(v.visible);
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (!configured) {
      push("warning", "وصّل Supabase أولاً لتعديل المنتجات وحفظ الأسعار.");
      return;
    }
    setSaving(true);
    try {
      await adminService.updateVariant(editing.id, {
        sku: sku.trim().toUpperCase(),
        price_piastres: egpToPiastres(priceEgp),
        discount_price_piastres: discountEgp ? egpToPiastres(discountEgp) : null,
        cost_piastres: egpToPiastres(costEgp) ?? 0,
        low_stock_threshold: Math.max(0, Number(lowThreshold) || 0),
        packaging_type: packaging,
        featured,
        visible,
      });
      await qc.invalidateQueries({ queryKey: ["admin", "variants"] });
      setEditing(null);
      push("success", "تم تحديث بيانات الصنف بنجاح.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشل تحديث الصنف.");
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (v: AdminProductVariant) => {
    if (!configured) {
      push("warning", "وصّل Supabase أولاً للأرشفة.");
      return;
    }
    try {
      await adminService.updateVariant(v.id, { archived: !v.archived, visible: v.archived });
      await qc.invalidateQueries({ queryKey: ["admin", "variants"] });
      push("success", v.archived ? "تمت استعادة الصنف." : "تمت أرشفة الصنف بأمان دون حذفه من الطلبات التاريخية.");
    } catch (err) {
      push("error", err instanceof Error ? err.message : "فشلت العملية.");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (variantsQ.data ?? []).filter((v) => {
      if (roastFilter && v.roast !== roastFilter) return false;
      if (blendFilter && v.blend !== blendFilter) return false;
      if (statusFilter && v.inventoryStatus !== statusFilter) return false;
      if (q && !`${v.nameAr} ${v.sku} ${v.size} ${v.slug}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [variantsQ.data, search, roastFilter, blendFilter, statusFilter]);

  return (
    <div>
      <PageHeader
        title="إدارة المنتجات والأنواع (SKU)"
        description="الكتالوج الفعلي (30 تركيبة من التحميص × الخلطة × الوزن) — لا يتم حذف الأصناف المرتبطة بطلبات بل تُؤرشف فقط"
      />
      {!configured && <SetupNotice />}

      <Card className="mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#9A887A]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو SKU أو الوزن…"
              className={`${inputClass} ps-9`}
            />
          </div>
          <select value={roastFilter} onChange={(e) => setRoastFilter(e.target.value)} className={inputClass}>
            <option value="">كل درجات التحميص</option>
            <option value="فاتح">فاتح</option>
            <option value="وسط">وسط</option>
            <option value="غامق">غامق</option>
          </select>
          <select value={blendFilter} onChange={(e) => setBlendFilter(e.target.value)} className={inputClass}>
            <option value="">كل الخلطات</option>
            <option value="سادة">سادة</option>
            <option value="محوج">محوج</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
            <option value="">كل حالات التوفر</option>
            <option value="available">متوفر</option>
            <option value="low_stock">كمية منخفضة</option>
            <option value="out_of_stock">غير متوفر حاليًا</option>
            <option value="hidden">مخفي</option>
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {variantsQ.isLoading ? (
          <SkeletonRows rows={8} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D8] bg-[#FAF8F4] text-xs text-[#6B5447]">
                  <th className="px-4 py-3 text-start font-bold">المنتج</th>
                  <th className="px-4 py-3 text-start font-bold">SKU</th>
                  <th className="px-4 py-3 text-start font-bold">الوزن</th>
                  <th className="px-4 py-3 text-start font-bold">سعر البيع</th>
                  <th className="px-4 py-3 text-start font-bold">سعر الخصم</th>
                  <th className="px-4 py-3 text-start font-bold">التكلفة</th>
                  <th className="px-4 py-3 text-start font-bold">المخزون</th>
                  <th className="px-4 py-3 text-start font-bold">الحالة</th>
                  <th className="px-4 py-3 text-start font-bold">الظهور</th>
                  <th className="px-4 py-3 text-end font-bold">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-b border-[#E8E2D8]/60 last:border-0 hover:bg-[#FAF8F4]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={v.image} alt="" className="size-10 rounded-lg border border-[#E8E2D8] bg-[#FFF5E7] object-contain p-0.5" />
                        <div>
                          <p className="font-bold text-[#38251C]">{v.nameAr}</p>
                          <p className="text-[11px] text-[#7B6557]">{v.packagingType === "sealed_bag" ? "كيس محكم الغلق" : "عبوة بسحاب (Zip)"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{v.sku}</td>
                    <td className="px-4 py-3 font-semibold">{v.size}</td>
                    <td className="px-4 py-3 font-bold">
                      {v.pricePiastres === null ? <span className="text-xs text-[#9A572D]">عند الطلب</span> : formatEGP(v.pricePiastres)}
                    </td>
                    <td className="px-4 py-3 text-[#48735A] font-semibold">
                      {v.discountPricePiastres !== null ? formatEGP(v.discountPricePiastres) : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B5447]">{formatEGP(v.costPiastres)}</td>
                    <td className="px-4 py-3 font-bold tabular-nums">{v.stockQty}</td>
                    <td className="px-4 py-3"><InventoryStatusBadge status={v.inventoryStatus} /></td>
                    <td className="px-4 py-3">
                      {v.visible ? (
                        <CheckCircle2 className="size-4 text-[#48735A]" aria-label="ظاهر" />
                      ) : (
                        <XCircle className="size-4 text-[#9A887A]" aria-label="مخفي" />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => openEdit(v)} className="rounded-lg border border-[#E8E2D8] p-2 hover:bg-[#F7F5F0]" aria-label="تعديل">
                          <Edit3 className="size-4 text-[#482819]" />
                        </button>
                        <button type="button" onClick={() => void toggleArchive(v)} className="rounded-lg border border-[#E8E2D8] p-2 hover:bg-[#FEF2F2]" aria-label="أرشفة">
                          <Archive className="size-4 text-[#9A572D]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={Boolean(editing)} title={editing ? `تعديل ${editing.nameAr} · ${editing.size}` : ""} onClose={() => setEditing(null)}>
        <div className="space-y-4">
          <Field label="كود الصنف (SKU)">
            <input dir="ltr" value={sku} onChange={(e) => setSku(e.target.value)} className={inputClass} />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="سعر البيع (ج.م)">
              <input type="number" step="0.5" min="0" dir="ltr" value={priceEgp} onChange={(e) => setPriceEgp(e.target.value)} placeholder="اتركه فارغًا = عند الطلب" className={inputClass} />
            </Field>
            <Field label="سعر بعد الخصم (اختياري)">
              <input type="number" step="0.5" min="0" dir="ltr" value={discountEgp} onChange={(e) => setDiscountEgp(e.target.value)} className={inputClass} />
            </Field>
            <Field label="سعر التكلفة (خاص بالإدارة)">
              <input type="number" step="0.5" min="0" dir="ltr" value={costEgp} onChange={(e) => setCostEgp(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="حد تنبيه انخفاض المخزون">
              <input type="number" min="0" dir="ltr" value={lowThreshold} onChange={(e) => setLowThreshold(e.target.value)} className={inputClass} />
            </Field>
            <Field label="نوع التغليف">
              <select value={packaging} onChange={(e) => setPackaging(e.target.value)} className={inputClass}>
                <option value="zip_pouch">عبوة بسحاب (Zip pouch)</option>
                <option value="sealed_bag">كيس محكم الغلق (Sealed bag)</option>
              </select>
            </Field>
          </div>
          <div className="space-y-3 rounded-xl border border-[#E8E2D8] bg-[#FAF8F4] p-3">
            <ToggleSwitch checked={visible} onChange={setVisible} label="ظاهر في الموقع العام" />
            <ToggleSwitch checked={featured} onChange={setFeatured} label="منتج مميز" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <SecondaryButton onClick={() => setEditing(null)}>إلغاء</SecondaryButton>
            <PrimaryButton disabled={saving} onClick={() => void saveEdit()}>
              {saving ? "جاري الحفظ…" : "حفظ التعديلات"}
            </PrimaryButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
