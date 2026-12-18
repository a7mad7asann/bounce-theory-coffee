import { labelBounds, logoUrl } from "../../packLabel";

export default function PackImage({ src, alt, className, variant }: {
  src: string;
  variant?: string;
  alt: string;
  className: string;
}) {
  const { x, y, w, h } = labelBounds(src.includes("pillow") ? "pillow" : "front");
  return (
    <div className={`relative w-fit ${className}`}>
      <img src={src} alt={alt} draggable={false} className="h-full w-auto" />
      <img
        src={logoUrl}
        alt=""
        draggable={false}
        className="absolute border border-[#AC5725] bg-[#FFF5E7] object-contain p-[1%]"
        style={{ left: x + "%", top: y + "%", width: w + "%", height: h + "%" }}
      />
      {variant && (
        <div aria-hidden="true" className="absolute top-[59%] left-[26%] flex h-[9%] w-[51%] items-center justify-center rounded-sm bg-[#43200E] text-[10px] ltr:text-[9px] whitespace-nowrap font-bold text-[#FFF5E7]">
          {variant}
        </div>
      )}
    </div>
  );
}
