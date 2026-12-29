import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import type { ToastItem } from "../types";

const ToastContext = createContext<{
  push: (kind: ToastItem["kind"], message: string) => void;
}>({ push: () => {} });

export function AdminToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((kind: ToastItem["kind"], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setItems((prev) => [...prev, { id, kind, message }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismiss = (id: string) => setItems((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed start-4 bottom-4 z-[9999] flex max-w-sm flex-col gap-2" aria-live="polite">
        {items.map((toast) => {
          const styles = {
            success: "border-[#48735A]/30 bg-white text-[#2E4E3B]",
            error: "border-[#9A342A]/30 bg-white text-[#7C241B]",
            warning: "border-[#9A572D]/35 bg-white text-[#6D3B1B]",
            info: "border-[#E8E2D8] bg-white text-[#38251C]",
          }[toast.kind];
          const Icon = {
            success: CheckCircle2,
            error: AlertCircle,
            warning: AlertTriangle,
            info: Info,
          }[toast.kind];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${styles}`}
            >
              <Icon className="mt-0.5 size-4 shrink-0" />
              <span className="flex-1">{toast.message}</span>
              <button type="button" onClick={() => dismiss(toast.id)} className="opacity-60 hover:opacity-100" aria-label="إغلاق">
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
