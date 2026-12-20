import { useLanguage } from "../../LanguageProvider";

type Direction = "next" | "prev" | "up" | "down";

export default function ButtonArrow({ direction, className = "size-5" }: {
  direction: Direction;
  className?: string;
}) {
  const { isEnglish } = useLanguage();
  const angle = {
    next: isEnglish ? 0 : 180,
    prev: isEnglish ? 180 : 0,
    down: 90,
    up: -90,
  }[direction];

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`}
      fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path transform={`rotate(${angle} 12 12)`} d="M3 12h18m-7-7 7 7-7 7" />
    </svg>
  );
}
