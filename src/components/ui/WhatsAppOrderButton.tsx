import { useLanguage } from "../../LanguageProvider";
import { useContext } from "react";
import type { ProductItem } from "../../data/products";
import { OrderContext } from "./OrderProvider";
import MagneticButton from "./MagneticButton";

interface Props {
  product?: ProductItem;
  label?: string;
  beforeOpen?: () => void;
  className?: string;
}

export default function WhatsAppOrderButton({ product, label, className, beforeOpen }: Props) {
  const { t, coffeeName } = useLanguage();
  const buttonLabel = label ?? t("اطلب الآن");
  const openOrder = useContext(OrderContext);
  return (
    <MagneticButton
      aria-haspopup="dialog"
      aria-label={product ? [buttonLabel, coffeeName(product.roast, product.blend), t(product.size)].join(" · ") : buttonLabel}
      onClick={() => {
        beforeOpen?.();
        openOrder(product);
      }}
      className={className}
    >
      {buttonLabel}
    </MagneticButton>
  );
}
