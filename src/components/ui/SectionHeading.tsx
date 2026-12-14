interface SectionHeadingProps {
  titleStart: string;
  titleEm: string;
  description?: string;
  as?: "h1" | "h2";
  align?: "start" | "center";
  className?: string;
}

export default function SectionHeading({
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
      <HeadingTag className="stage-title">
        {titleStart}
        <em>{titleEm}</em>
      </HeadingTag>
      {description && <p className="stage-desc">{description}</p>}
    </div>
  );
}
