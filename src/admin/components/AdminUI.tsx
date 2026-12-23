import { useEffect, type ReactNode } from "react";
import { X, AlertTriangle } from "lucide-react";
import type { LocalizedText, OrderStatus, InventoryStatus } from "../../types/storefront";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-[#38251C]">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-[#6B5447]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-[#E8E2D8] bg-white shadow-[0_1px_4px_rgba(56,37,28,0.04)] ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "copper" | "danger";
}) {
  const iconTone = {
    default: "bg-[#F7F5F0] text-[#482819]",
    success: "bg-[#48735A]/12 text-[#48735A]",
    copper: "bg-[#9A572D]/12 text-[#9A572D]",
    danger: "bg-[#9A342A]/12 text-[#9A342A]",
  }[tone];
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#6B5447]">{label}</p>
          <p className="mt-1.5 truncate text-2xl font-bold tabular-nums text-[#38251C]">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-[#7B6557]">{sublabel}</p>}
        </div>
        {icon && <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconTone}`}>{icon}</div>}
      </div>
    </Card>
  );
}

export function PrimaryButton({
  children,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#482819] px-4 py-2 text-sm font-bold text-white hover:bg-[#5E3522] disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#E8E2D8] bg-white px-4 py-2 text-sm font-semibold text-[#38251C] hover:border-[#9A572D]/50 hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-bold text-[#38251C]">{label}</span>
      {children}
      {hint && <span className="block text-xs text-[#7B6557]">{hint}</span>}
      {error && <span className="block text-xs font-semibold text-[#9A342A]">{error}</span>}
    </label>
  );
}

export const inputClass =
  "w-full min-h-10 rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-sm text-[#38251C] placeholder:text-[#A39386] focus:border-[#9A572D] focus:outline-none";

export function LocalizedInput({
  label,
  value,
  onChange,
  multiline = false,
  placeholderAr,
  placeholderEn,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  placeholderAr?: string;
  placeholderEn?: string;
}) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className="space-y-2 rounded-xl border border-[#E8E2D8]/80 bg-[#FAF8F4] p-3">
      <span className="block text-xs font-bold text-[#482819]">{label}</span>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-[#7B6557]">العربية</span>
          <Tag
            value={value.ar}
            rows={multiline ? 2 : undefined}
            placeholder={placeholderAr}
            onChange={(e) => onChange({ ...value, ar: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-[#7B6557]">English</span>
          <Tag
            dir="ltr"
            value={value.en}
            rows={multiline ? 2 : undefined}
            placeholder={placeholderEn}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <span className="block text-sm font-bold text-[#38251C]">{label}</span>
        {description && <span className="block text-xs text-[#7B6557]">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 ${
          checked ? "bg-[#48735A]" : "bg-[#D2C7B9]"
        }`}
      >
        <span
          className={`size-5 rounded-full bg-white shadow-sm ${
            checked ? "translate-x-[-20px]" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export function InventoryStatusBadge({ status }: { status: InventoryStatus }) {
  const map: Record<InventoryStatus, { label: string; cls: string }> = {
    available: { label: "متوفر", cls: "bg-[#48735A]/12 text-[#2E523D] border-[#48735A]/25" },
    low_stock: { label: "كمية منخفضة", cls: "bg-[#9A572D]/12 text-[#7A3F1A] border-[#9A572D]/25" },
    out_of_stock: { label: "غير متوفر حاليًا", cls: "bg-[#9A342A]/12 text-[#7D261D] border-[#9A342A]/25" },
    hidden: { label: "مخفي", cls: "bg-[#6B5447]/12 text-[#4A382E] border-[#6B5447]/25" },
  };
  const info = map[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${info.cls}`}>
      {info.label}
    </span>
  );
}

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: "قيد الانتظار", cls: "bg-[#9A572D]/12 text-[#7A3F1A] border-[#9A572D]/25" },
  confirmed: { label: "مؤكد", cls: "bg-[#3B6491]/12 text-[#27486B] border-[#3B6491]/25" },
  preparing: { label: "جاري التجهيز", cls: "bg-[#7A5491]/12 text-[#553669] border-[#7A5491]/25" },
  shipped: { label: "تم الشحن", cls: "bg-[#2C6F8A]/12 text-[#1D5065] border-[#2C6F8A]/25" },
  delivered: { label: "تم التسليم", cls: "bg-[#48735A]/15 text-[#2E523D] border-[#48735A]/30" },
  cancelled: { label: "ملغي", cls: "bg-[#9A342A]/12 text-[#7D261D] border-[#9A342A]/25" },
  returned: { label: "مرتجع", cls: "bg-[#6B5447]/15 text-[#4A382E] border-[#6B5447]/30" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8E2D8] bg-[#FAF8F4] px-6 py-12 text-center">
      {icon && <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-white text-[#9A572D] shadow-sm">{icon}</div>}
      <p className="text-base font-bold text-[#38251C]">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-[#7B6557]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SetupNotice() {
  return (
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#9A572D]/30 bg-[#FFF7ED] p-4 text-sm text-[#6D3B1B]">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#9A572D]" />
      <div>
        <p className="font-bold">وضع الإعداد الأولي (Supabase غير متصل بعد)</p>
        <p className="mt-0.5 text-xs leading-6">
          البيانات المعروضة حاليًا هي الإعدادات الأساسية المعتمدة من المستودع فقط. لحفظ التعديلات ونشرها وإدارة الطلبات والمخزون فعليًا،
          أضف متغيرات <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">VITE_SUPABASE_URL</code> و{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">VITE_SUPABASE_ANON_KEY</code> حسب ملف{" "}
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">SUPABASE_SETUP.md</code>.
        </p>
      </div>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A170E]/45 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className={`admin-scroll max-h-[90dvh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-[#E8E2D8] bg-white shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E2D8] bg-white px-5 py-4">
          <h2 className="text-lg font-bold text-[#38251C]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="grid size-9 place-items-center rounded-xl border border-[#E8E2D8] text-[#6B5447] hover:bg-[#F7F5F0]"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "تأكيد",
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <p className="text-sm leading-7 text-[#6B5447]">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <SecondaryButton onClick={onCancel}>إلغاء</SecondaryButton>
        <PrimaryButton
          onClick={onConfirm}
          className={danger ? "!bg-[#9A342A] hover:!bg-[#7D261D]" : ""}
        >
          {confirmLabel}
        </PrimaryButton>
      </div>
    </Modal>
  );
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-xl bg-[#EFEBE3]" />
      ))}
    </div>
  );
}
