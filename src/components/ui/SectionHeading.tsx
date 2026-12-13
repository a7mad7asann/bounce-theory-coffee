interface SectionHeadingProps {
  numeral: string;
  eyebrow: string;
  titleStart: string;
  titleEm: string;
  description?: string;
  as?: "h1" | "h2";
  align?: "start" | "center";
  className?: string;
}

export default function SectionHeading({
  numeral,
  eyebrow,
  titleStart,
  titleEm,
  description,
  as = "h2",
  align = "start",
  className = "",
}: SectionHeadingProps) {
  const HeadingTag = as;

  return (
    <div
      className={`section-heading ${align === "center" ? "section-heading--center" : ""} ${className}`.trim()}
    >
      <div className="chapter-marker">
        <span className="chapter-roman">{numeral}</span>
        <span className="chapter-rule" aria-hidden="true" />
        <span className="chapter-label">{eyebrow}</span>
      </div>
      <HeadingTag className="stage-title">
        {titleStart}
        <em>{titleEm}</em>
      </HeadingTag>
      {description && <p className="stage-desc">{description}</p>}
    </div>
  );
}
