export const logoUrl = "/sokoon/Sokoon-Transparent.svg";

// Measurements are fractions of the original packaging artwork.
export function labelBounds(face: "front" | "pillow" | "back") {
  if (face === "back") return { x: 31, y: 20, w: 38, h: 17 };
  if (face === "pillow") return { x: 29, y: 13, w: 40, h: 30 };
  return { x: 32, y: 20, w: 38, h: 29 };
}

export function drawLabel(
  ctx: CanvasRenderingContext2D, logo: HTMLImageElement, width: number, height: number,
  face: "front" | "back" = "front"
) {
  const { x, y, w, h } = labelBounds(face);
  const lw = width * w / 100;
  const lh = height * h / 100;
  ctx.save();
  ctx.translate(width * x / 100, height * y / 100);
  ctx.fillStyle = "#FFF5E7";
  ctx.fillRect(0, 0, lw, lh);
  ctx.strokeStyle = "#AC5725";
  ctx.lineWidth = lw * 0.012;
  ctx.strokeRect(0, 0, lw, lh);
  const scale = Math.min(lw / logo.naturalWidth, lh / logo.naturalHeight) * 0.94;
  const dw = logo.naturalWidth * scale;
  const dh = logo.naturalHeight * scale;
  ctx.drawImage(logo, (lw - dw) / 2, (lh - dh) / 2, dw, dh);
  ctx.restore();
}
