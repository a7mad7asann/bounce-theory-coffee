import { useState } from "react";

const backgroundImages = import.meta.glob("../../assets/backgrounds/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;

interface SectionBackgroundProps {
  sectionId: string;
  variant: "dark" | "panel";
  eager?: boolean;
}

export default function SectionBackground({
  sectionId,
  variant,
  eager = false,
}: SectionBackgroundProps) {
  const [failed, setFailed] = useState(false);

  const desktopSrc = backgroundImages[`../../assets/backgrounds/${sectionId}.webp`];
  const mobileSrc = backgroundImages[`../../assets/backgrounds/${sectionId}-mobile.webp`];

  if (!desktopSrc || failed) {
    return null;
  }

  return (
    <div className="section-bg-wrap" aria-hidden="true">
      <picture className="section-bg-picture">
        {mobileSrc && (
          <source media="(max-width: 767px)" srcSet={mobileSrc} type="image/webp" />
        )}
        <img
          src={desktopSrc}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : "auto"}
          className="section-bg-img"
          onError={() => setFailed(true)}
        />
      </picture>
      {variant === "dark" && <div className="section-bg-overlay" />}
    </div>
  );
}
