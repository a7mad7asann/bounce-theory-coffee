import { useState } from "react";
import { getWhatsAppOrderUrl } from "../../data/products";
import MagneticButton from "./MagneticButton";

interface WhatsAppOrderButtonProps {
  productName?: string;
  size?: string;
  label?: string;
  className?: string;
  onAction?: () => void;
}

export default function WhatsAppOrderButton({
  productName,
  size,
  label = "اطلب الآن",
  className = "",
  onAction,
}: WhatsAppOrderButtonProps) {
  const [showNotice, setShowNotice] = useState(false);
  const url = getWhatsAppOrderUrl(productName, size);

  if (url) {
    return (
      <MagneticButton
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onAction}
        className={className}
      >
        {label}
      </MagneticButton>
    );
  }

  return (
    <div className="flex flex-col items-stretch gap-2">
      <MagneticButton
        onClick={() => {
          setShowNotice((prev) => !prev);
          onAction?.();
        }}
        className={className}
      >
        {label}
      </MagneticButton>
      {showNotice && (
        <p
          role="status"
          className="rounded-sm border border-[#B87333]/40 bg-[#FFF9F1] px-3 py-2 text-center text-xs font-medium text-[#2B140B]"
        >
          الطلب عبر واتساب متاح فور ضبط <code className="font-mono">VITE_WHATSAPP_NUMBER</code> في إعدادات النشر.
        </p>
      )}
    </div>
  );
}
