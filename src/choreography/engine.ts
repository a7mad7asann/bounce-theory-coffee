import type { MutableRefObject } from "react";
import logoWordSrc from "../assets/brand/logo-word.png";
import standupPackSrc from "../assets/products/standup-250g.webp";
import type { ScrollChoreoState } from "../components/three/BeanField";

export interface BagDrawOptions {
  bagColor?: string;
  labelColor?: string;
  code?: string;
  openTop?: number;
  fillLevel?: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerpColor(c1: number[], c2: number[], t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

interface RealisticAssets {
  coffeeTree: HTMLImageElement;
  beanGreen: HTMLImageElement;
  beanRoasted: HTMLImageElement;
  drumRoaster: HTMLImageElement;
  bagOpen: HTMLImageElement;
  bagSealed: HTMLImageElement;
  kanaka: HTMLImageElement;
  kanakaFull: HTMLImageElement;
  scoop: HTMLImageElement;
  ceramicCup: HTMLImageElement;
  ceramicCupFull: HTMLImageElement;
  logoWord: HTMLImageElement;
  standupPack: HTMLImageElement;
}

let cachedAssets: RealisticAssets | null = null;

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function getRealisticAssets(): RealisticAssets {
  if (!cachedAssets) {
    cachedAssets = {
      coffeeTree: loadImage("/assets/coffee-tree.png"),
      beanGreen: loadImage("/assets/bean-green.png"),
      beanRoasted: loadImage("/assets/bean-roasted.png"),
      drumRoaster: loadImage("/assets/drum-roaster.png"),
      bagOpen: loadImage("/assets/bag-open.png"),
      bagSealed: loadImage("/assets/bag-sealed.png"),
      kanaka: loadImage("/assets/kanaka.png"),
      kanakaFull: loadImage("/assets/kanaka-full.png"),
      scoop: loadImage("/assets/scoop.png"),
      ceramicCup: loadImage("/assets/ceramic-cup.png"),
      ceramicCupFull: loadImage("/assets/ceramic-cup-full.png"),
      logoWord: loadImage(logoWordSrc),
      standupPack: loadImage(standupPackSrc),
    };
  }
  return cachedAssets;
}

function isImageReady(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

function resolveCssColor(color: string, fallback: string): string {
  const trimmed = color.trim();
  if (trimmed.startsWith("var(") && trimmed.endsWith(")")) {
    const varName = trimmed.slice(4, -1).split(",")[0].trim();
    if (typeof document !== "undefined") {
      const resolved = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      if (resolved) return resolved;
    }
    return fallback;
  }
  return trimmed || fallback;
}

export function drawCoffeeBag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tilt: number,
  _opts: BagDrawOptions = {}
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  const { standupPack } = getRealisticAssets();
  if (isImageReady(standupPack)) {
    const imgW = standupPack.naturalWidth;
    const imgH = standupPack.naturalHeight;
    // Crop the 250g stand-up pouch from standup.jpg
    const sx = imgW * 0.675;
    const sy = imgH * 0.15;
    const sw = imgW * 0.295;
    const sh = imgH * 0.72;
    const drawW = 136;
    const drawH = drawW * (sh / sw);
    // 3D foreshortening & metallic sheen sweep as the pouch tilts
    const foreshortenX = Math.max(0.76, Math.cos(tilt * 0.85));
    ctx.save();
    ctx.scale(foreshortenX, 1);
    ctx.drawImage(standupPack, sx, sy, sw, sh, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    const sheenAlpha = Math.min(0.18, Math.abs(tilt) * 0.35);
    if (sheenAlpha > 0.01) {
      const sheenGrad = ctx.createLinearGradient(-drawW * 0.5, 0, drawW * 0.5, 0);
      sheenGrad.addColorStop(0, "rgba(255, 250, 243, 0)");
      sheenGrad.addColorStop(0.5, `rgba(255, 250, 243, ${sheenAlpha})`);
      sheenGrad.addColorStop(1, "rgba(255, 250, 243, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(-drawW * 0.5, -drawH * 0.5, drawW, drawH);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawCoffeeBagLegacyUnused(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tilt: number,
  opts: BagDrawOptions = {}
) {
  const bagColor = resolveCssColor(opts.bagColor || "var(--color-blush)", "#E3BC9C");
  const copperColor = resolveCssColor("var(--color-accent)", "#B9794F");
  const textColor = resolveCssColor("var(--color-text)", "#3B1D0E");
  const goldColor = resolveCssColor("var(--color-gold)", "#E8B86A");
  const code = opts.code || "100g";
  const openTop = opts.openTop || 0;
  const fillLevel = opts.fillLevel || 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  ctx.fillStyle = "rgba(59, 29, 14, 0.16)";
  ctx.beginPath();
  ctx.ellipse(0, 96, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const { logoWord } = getRealisticAssets();

  if (openTop > 0.05) {
    const mouthRx = 48 + openTop * 12;
    const mouthRy = 7 + openTop * 12;
    ctx.fillStyle = "#150F0C";
    ctx.beginPath();
    ctx.ellipse(0, -86, mouthRx, mouthRy, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fillLevel > 0.03) {
      const levelOffset = lerp(8, -4, fillLevel);
      const moundRx = mouthRx * Math.min(0.94, 0.45 + fillLevel * 0.5);
      const moundRy = mouthRy * Math.min(0.95, 0.38 + fillLevel * 0.62);

      const moundGrad = ctx.createRadialGradient(
        -6,
        -86 + levelOffset - 2,
        3,
        0,
        -86 + levelOffset,
        moundRx
      );
      moundGrad.addColorStop(0, "#6B3F24");
      moundGrad.addColorStop(0.6, "#472816");
      moundGrad.addColorStop(1, "#26140A");

      ctx.fillStyle = moundGrad;
      ctx.beginPath();
      ctx.ellipse(0, -86 + levelOffset, moundRx, moundRy, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let g = 0; g < 26; g++) {
        const ga = (g / 26) * Math.PI * 2;
        const gr = ((g * 7) % 10) / 10;
        const gx = Math.cos(ga) * moundRx * 0.78 * gr;
        const gy = -86 + levelOffset + Math.sin(ga) * moundRy * 0.72 * gr;
        ctx.fillStyle = g % 2 === 0 ? "#7A492B" : "#2E180C";
        ctx.beginPath();
        ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const bodyGrad = ctx.createLinearGradient(-58, -88, 58, 92);
  bodyGrad.addColorStop(0, bagColor);
  bodyGrad.addColorStop(0.62, "#D5A784");
  bodyGrad.addColorStop(1, copperColor);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-48 - openTop * 6, -86);
  ctx.lineTo(48 + openTop * 6, -86);
  ctx.lineTo(58, 84);
  ctx.quadraticCurveTo(0, 96, -58, 84);
  ctx.closePath();
  ctx.fill();

  // Copper foil right-side arch panel matching RAWNQ pack art
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(185, 121, 79, 0.38)";
  ctx.fillRect(24, -86, 40, 184);
  ctx.strokeStyle = "rgba(59, 29, 14, 0.16)";
  ctx.lineWidth = 1;
  for (let row = -76; row <= 84; row += 16) {
    ctx.beginPath();
    ctx.arc(42, row, 12, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();

  if (openTop < 0.35) {
    ctx.strokeStyle = "rgba(59, 29, 14, 0.25)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-49, -70);
    ctx.lineTo(49, -70);
    ctx.stroke();
  }

  // Supplied wordmark (logo-word.png) — lotus emblem omitted as pending asset
  if (isImageReady(logoWord)) {
    const lw = 54;
    const lh = (logoWord.naturalHeight / Math.max(1, logoWord.naturalWidth)) * lw;
    ctx.drawImage(logoWord, -lw * 0.5, -48, lw, lh);
  } else {
    ctx.fillStyle = textColor;
    ctx.font = '700 16px "Amiri", serif';
    ctx.textAlign = "center";
    ctx.fillText("رُونَق", 0, -28);
  }

  ctx.fillStyle = textColor;
  ctx.font = '600 8.5px "IBM Plex Sans Arabic", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("قهوة تركية فاخرة", 0, -2);

  // Gold notched label: فاتح سادة • بن أصيل
  const bw = 72;
  const bh = 16;
  const bx = -bw * 0.5;
  const by = 8;
  ctx.fillStyle = goldColor;
  ctx.beginPath();
  ctx.moveTo(bx + 5, by);
  ctx.lineTo(bx + bw - 5, by);
  ctx.lineTo(bx + bw, by + bh * 0.5);
  ctx.lineTo(bx + bw - 5, by + bh);
  ctx.lineTo(bx + 5, by + bh);
  ctx.lineTo(bx, by + bh * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = '600 6.5px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText("فاتح سادة • بن أصيل", 0, by + 10.5);

  ctx.fillStyle = textColor;
  ctx.font = '600 8px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(code, 0, 56);

  ctx.restore();
}

interface TreeTransform {
  treeX: number;
  treeY: number;
  treeScale: number;
  treeSize: number;
  treeOffsetY: number;
  pivotX: number;
  pivotY: number;
  treeSway: number;
  treeAlpha: number;
  haloAlpha: number;
  branchX: number;
  branchY: number;
  soilY: number;
}

function getTreeTransform(
  width: number,
  height: number,
  _smoothScrollY: number,
  choreo: ScrollChoreoState,
  timeSec: number,
  parallaxX = 0,
  parallaxY = 0
): TreeTransform {
  const originEl = document.getElementById("anchor-origin");
  const heroEl = document.getElementById("hero");
  const r = originEl?.getBoundingClientRect();
  const originX = r && r.width > 0 ? r.left + r.width * 0.5 : width * 0.18;
  const originY = r && r.height > 0 ? r.top + r.height * 0.5 : height * 0.48;

  const heroRect = heroEl?.getBoundingClientRect();
  const scrolledPx = heroRect ? Math.max(0, -heroRect.top) : 0;
  const heroHeight = heroRect && heroRect.height > 0 ? heroRect.height : height;
  const parallaxHold = Math.min(scrolledPx, heroHeight) * 0.72;
  const treeDrift = smoothstep(0.02, 0.14, choreo.progress) * (height * 0.14);

  const treeScale = Math.max(0.68, Math.min(1.05, Math.min(width / 1360, height / 780)));
  const treeSize = 315 * treeScale;
  const treeSway = Math.sin(timeSec * 1.15) * 0.018 + Math.sin(timeSec * 2.35) * 0.004;
  const treeOffsetY = 24 * treeScale;
  const pivotX = 8 * treeScale;
  const pivotY = 122 * treeScale;

  const treeX = originX + parallaxX * 0.25;
  const treeY = originY + parallaxHold - treeDrift + parallaxY * 0.18;
  const treeAlpha = 1 - smoothstep(0.06, 0.15, choreo.progress);
  const haloAlpha = smoothstep(0.25, 0.85, choreo.heroScroll) * treeAlpha;

  // Exact position of the hanging stem tip on the upper-left branch of coffee-tree.png
  const localX = (358 / 1024 - 0.5) * treeSize;
  const localY = (326 / 1024 - 0.52) * treeSize;
  const dx = localX - pivotX;
  const dy = localY - pivotY;
  const branchX = treeX + pivotX + dx * Math.cos(treeSway) - dy * Math.sin(treeSway);
  const branchY =
    treeY + treeOffsetY + pivotY + dx * Math.sin(treeSway) + dy * Math.cos(treeSway) + 5 * treeScale;
  const soilY = treeY + treeOffsetY + pivotY + 2 * treeScale;

  return {
    treeX,
    treeY,
    treeScale,
    treeSize,
    treeOffsetY,
    pivotX,
    pivotY,
    treeSway,
    treeAlpha,
    haloAlpha,
    branchX,
    branchY,
    soilY,
  };
}

function drawCoffeeBranch(
  ctx: CanvasRenderingContext2D,
  tree: TreeTransform,
  timeSec: number
) {
  const { coffeeTree } = getRealisticAssets();
  if (tree.treeAlpha <= 0.01) return;

  if (isImageReady(coffeeTree)) {
    const {
      treeX,
      treeY,
      treeScale,
      treeSize,
      treeOffsetY,
      pivotX,
      pivotY,
      treeSway,
      treeAlpha,
      haloAlpha,
    } = tree;

    ctx.save();
    ctx.globalAlpha *= treeAlpha;
    ctx.translate(treeX, treeY + treeOffsetY);

    // Subtle warm backlit glow when transitioning into dark story stage
    if (haloAlpha > 0.01) {
      const halo = ctx.createRadialGradient(0, -10 * treeScale, 20, 0, -10 * treeScale, treeSize * 0.65);
      halo.addColorStop(0, `rgba(242, 198, 109, ${0.18 * haloAlpha})`);
      halo.addColorStop(1, "rgba(242, 198, 109, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -10 * treeScale, treeSize * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft ground shadow touching the exact base of the trunk
    ctx.fillStyle = "rgba(43, 20, 11, 0.16)";
    ctx.beginPath();
    ctx.ellipse(pivotX, pivotY + 2 * treeScale, 82 * treeScale, 9 * treeScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gentle wind sway anchored at the trunk base
    ctx.translate(pivotX, pivotY);
    ctx.rotate(treeSway);
    ctx.translate(-pivotX, -pivotY);

    ctx.drawImage(coffeeTree, -treeSize * 0.5, -treeSize * 0.52, treeSize, treeSize);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalAlpha *= tree.treeAlpha;
  ctx.translate(tree.treeX, tree.treeY);
  ctx.scale(tree.treeScale, tree.treeScale);

  ctx.fillStyle = "rgba(48, 37, 31, 0.14)";
  ctx.beginPath();
  ctx.ellipse(38, 172, 118, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const soilGrad = ctx.createRadialGradient(38, 170, 10, 38, 170, 105);
  soilGrad.addColorStop(0, "#594230");
  soilGrad.addColorStop(1, "rgba(89, 66, 48, 0)");
  ctx.fillStyle = soilGrad;
  ctx.beginPath();
  ctx.ellipse(38, 170, 105, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  const trunkGrad = ctx.createLinearGradient(22, -110, 56, 172);
  trunkGrad.addColorStop(0, "#5E4430");
  trunkGrad.addColorStop(0.5, "#4A3423");
  trunkGrad.addColorStop(1, "#362417");
  ctx.fillStyle = trunkGrad;
  ctx.beginPath();
  ctx.moveTo(12, 172);
  ctx.quadraticCurveTo(28, 148, 30, 60);
  ctx.quadraticCurveTo(32, -25, 35, -105);
  ctx.lineTo(46, -105);
  ctx.quadraticCurveTo(48, -25, 50, 60);
  ctx.quadraticCurveTo(52, 148, 68, 172);
  ctx.closePath();
  ctx.fill();

  const sway = Math.sin(timeSec * 1.3) * 0.02;
  ctx.save();
  ctx.translate(40, 20);
  ctx.rotate(sway);
  ctx.translate(-40, -20);

  ctx.strokeStyle = "#58412C";
  ctx.lineCap = "round";

  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(34, 42);
  ctx.quadraticCurveTo(-28, 22, -96, 36);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(46, 26);
  ctx.quadraticCurveTo(108, 6, 168, 22);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(35, -24);
  ctx.quadraticCurveTo(-36, -48, -112, -32);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(45, -42);
  ctx.quadraticCurveTo(112, -66, 172, -48);
  ctx.stroke();

  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(38, -86);
  ctx.quadraticCurveTo(-22, -122, -95, -94);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, -96);
  ctx.quadraticCurveTo(75, -142, 128, -124);
  ctx.stroke();

  function drawLeaf(lx: number, ly: number, angle: number, scale: number) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    const leafGrad = ctx.createLinearGradient(-44, -14, 44, 14);
    leafGrad.addColorStop(0, "#36522C");
    leafGrad.addColorStop(0.5, "#527743");
    leafGrad.addColorStop(1, "#294021");

    ctx.fillStyle = leafGrad;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.bezierCurveTo(-20, -22, 20, -20, 48, 0);
    ctx.bezierCurveTo(20, 20, -20, 22, -46, 0);
    ctx.fill();

    ctx.strokeStyle = "rgba(186, 214, 156, 0.42)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(44, 0);
    for (let v = -20; v <= 20; v += 14) {
      ctx.moveTo(v, 0);
      ctx.lineTo(v + 9, -9);
      ctx.moveTo(v, 0);
      ctx.lineTo(v + 9, 9);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawLeaf(40, -145, -1.55, 0.95);
  drawLeaf(102, -138, -0.35, 0.92);
  drawLeaf(145, -112, 0.25, 0.85);
  drawLeaf(-18, -135, -0.55, 0.95);
  drawLeaf(-78, -118, -0.35, 0.9);
  drawLeaf(-125, -88, -2.85, 0.85);
  drawLeaf(125, -62, -0.25, 0.96);
  drawLeaf(182, -42, 0.2, 0.88);
  drawLeaf(-65, -48, -0.4, 0.94);
  drawLeaf(-128, -24, 2.9, 0.86);
  drawLeaf(118, 12, -0.2, 0.92);
  drawLeaf(178, 28, 0.3, 0.82);
  drawLeaf(-55, 24, -0.35, 0.9);
  drawLeaf(-112, 42, 2.85, 0.84);

  function drawCherry(qx: number, qy: number, colorTop: string, colorBot: string, r: number) {
    ctx.strokeStyle = "#5D7043";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(qx, qy - r);
    ctx.lineTo(qx + 3, qy - r - 9);
    ctx.stroke();

    const cGrad = ctx.createRadialGradient(qx - r * 0.3, qy - r * 0.3, 1, qx, qy, r);
    cGrad.addColorStop(0, colorTop);
    cGrad.addColorStop(1, colorBot);
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(qx, qy, r * 0.92, r * 1.08, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.ellipse(qx - r * 0.32, qy - r * 0.28, r * 0.22, r * 0.38, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCherry(85, -114, "#D95338", "#7A1F12", 9.5);
  drawCherry(118, -40, "#E05A3E", "#842214", 10);
  drawCherry(145, -34, "#9AB576", "#566E3B", 8.5);
  drawCherry(-72, -22, "#D95338", "#7A1F12", 9.5);
  drawCherry(105, 32, "#E05A3E", "#842214", 9.5);
  drawCherry(-62, 44, "#A3BE7E", "#5D7640", 8.5);

  ctx.strokeStyle = "#6B824B";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-42, -104);
  ctx.lineTo(-42, -84);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawRealisticBean(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  roastLevel: number,
  heatGlow: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  if (heatGlow > 0.04) {
    const glow = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 2.2);
    glow.addColorStop(0, `rgba(245, 130, 42, ${heatGlow * 0.55})`);
    glow.addColorStop(1, "rgba(245, 130, 42, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const { beanGreen, beanRoasted } = getRealisticAssets();
  if (isImageReady(beanGreen) && isImageReady(beanRoasted)) {
    const drawSize = radius * 4.7;
    const half = drawSize * 0.5;
    const clampedRoast = Math.max(0, Math.min(1, roastLevel));

    if (clampedRoast < 0.99) {
      ctx.save();
      ctx.globalAlpha *= 1 - clampedRoast;
      ctx.drawImage(beanGreen, -half, -half, drawSize, drawSize);
      ctx.restore();
    }
    if (clampedRoast > 0.01) {
      ctx.save();
      ctx.globalAlpha *= clampedRoast;
      ctx.drawImage(beanRoasted, -half, -half, drawSize, drawSize);
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  const greenBase = [118, 150, 86];
  const greenShadow = [68, 92, 46];
  const roastBase = [78, 43, 24];
  const roastShadow = [32, 16, 8];

  const bodyColor = lerpColor(greenBase, roastBase, roastLevel);
  const edgeColor = lerpColor(greenShadow, roastShadow, roastLevel);

  const grad = ctx.createRadialGradient(
    -radius * 0.3,
    -radius * 0.35,
    radius * 0.1,
    0,
    0,
    radius * 1.15
  );
  grad.addColorStop(0, bodyColor);
  grad.addColorStop(1, edgeColor);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.76, radius * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = lerpColor([84, 112, 58], [22, 10, 5], roastLevel);
  ctx.lineWidth = Math.max(1.4, radius * 0.11);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.85);
  ctx.bezierCurveTo(
    radius * 0.22,
    -radius * 0.25,
    -radius * 0.22,
    radius * 0.25,
    0,
    radius * 0.85
  );
  ctx.stroke();

  ctx.fillStyle = `rgba(255, 244, 228, ${0.14 + roastLevel * 0.16})`;
  ctx.beginPath();
  ctx.ellipse(
    -radius * 0.26,
    -radius * 0.3,
    radius * 0.16,
    radius * 0.42,
    -0.25,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

function drawDrumRoasterMachine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  heatLevel: number,
  timeSec: number,
  scale = 1
) {
  const { drumRoaster } = getRealisticAssets();
  if (isImageReady(drumRoaster)) {
    const size = 340;
    const drumY = 2;
    const drumR = 56;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Subtle ground shadow
    ctx.fillStyle = "rgba(30, 22, 18, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 132, 118, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Realistic roaster body
    ctx.drawImage(drumRoaster, -size * 0.5, -size * 0.5, size, size);

    // Animated radiant heat glow inside the glass drum window
    if (heatLevel > 0.04) {
      const heatGrad = ctx.createRadialGradient(0, drumY, 6, 0, drumY, drumR);
      heatGrad.addColorStop(0, `rgba(255, 145, 48, ${0.42 * heatLevel})`);
      heatGrad.addColorStop(0.65, `rgba(232, 95, 28, ${0.22 * heatLevel})`);
      heatGrad.addColorStop(1, "rgba(232, 95, 28, 0)");
      ctx.fillStyle = heatGrad;
      ctx.beginPath();
      ctx.arc(0, drumY, drumR, 0, Math.PI * 2);
      ctx.fill();

      // Animated gas flame flicker along the bottom burner row
      for (let f = -3; f <= 3; f++) {
        const fx = f * 15;
        const flicker = 0.75 + Math.sin(timeSec * 16 + f * 1.9) * 0.25;
        const flameGrad = ctx.createRadialGradient(fx, 62, 1, fx, 60, 12 * flicker);
        flameGrad.addColorStop(0, `rgba(255, 210, 110, ${0.75 * heatLevel})`);
        flameGrad.addColorStop(0.5, `rgba(255, 130, 35, ${0.45 * heatLevel})`);
        flameGrad.addColorStop(1, "rgba(255, 130, 35, 0)");
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(fx, 61, 12 * flicker, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Animated rotating agitator paddles inside the glass drum
    ctx.save();
    ctx.translate(0, drumY);
    ctx.rotate(timeSec * (1.2 + heatLevel * 3.6));
    ctx.strokeStyle =
      heatLevel > 0.1
        ? `rgba(232, 175, 115, ${0.32 + heatLevel * 0.28})`
        : "rgba(212, 180, 145, 0.26)";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    for (let p = 0; p < 3; p++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(drumR - 8, 0);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = "#2B221D";
  ctx.beginPath();
  ctx.roundRect(-130, 92, 260, 26, 8);
  ctx.fill();

  const trayGrad = ctx.createLinearGradient(-115, 62, 115, 96);
  trayGrad.addColorStop(0, "#5A4A40");
  trayGrad.addColorStop(0.5, "#3A2E28");
  trayGrad.addColorStop(1, "#231B17");
  ctx.fillStyle = trayGrad;
  ctx.beginPath();
  ctx.roundRect(-118, 62, 236, 32, 12);
  ctx.fill();

  const hopperGrad = ctx.createLinearGradient(-46, -165, 46, -90);
  hopperGrad.addColorStop(0, "#D49B63");
  hopperGrad.addColorStop(0.5, "#A66838");
  hopperGrad.addColorStop(1, "#6E3E1C");
  ctx.fillStyle = hopperGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -165);
  ctx.lineTo(48, -165);
  ctx.lineTo(24, -95);
  ctx.lineTo(-24, -95);
  ctx.closePath();
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(-95, -95, 95, 65);
  bodyGrad.addColorStop(0, "#3D312B");
  bodyGrad.addColorStop(0.5, "#261E1A");
  bodyGrad.addColorStop(1, "#171210");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(-96, -96, 192, 162, 24);
  ctx.fill();

  if (heatLevel > 0.04) {
    for (let f = -3; f <= 3; f++) {
      const fx = f * 20;
      const fh = (14 + Math.sin(timeSec * 14 + f) * 4) * heatLevel;
      const flameGrad = ctx.createLinearGradient(fx, 56, fx, 56 - fh);
      flameGrad.addColorStop(0, "rgba(65, 155, 255, 0.85)");
      flameGrad.addColorStop(0.55, "rgba(255, 165, 50, 0.9)");
      flameGrad.addColorStop(1, "rgba(255, 230, 140, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.ellipse(fx, 54 - fh * 0.4, 7, fh * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const drumGrad = ctx.createRadialGradient(0, -14, 10, 0, -14, 66);
  drumGrad.addColorStop(
    0,
    heatLevel > 0.1
      ? `rgba(235, 118, 38, ${0.22 + heatLevel * 0.35})`
      : "rgba(60, 48, 42, 0.45)"
  );
  drumGrad.addColorStop(1, "#140F0D");
  ctx.fillStyle = drumGrad;
  ctx.beginPath();
  ctx.arc(0, -14, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(timeSec * (1.2 + heatLevel * 3.5));
  ctx.strokeStyle = "rgba(212, 155, 99, 0.42)";
  ctx.lineWidth = 3;
  for (let p = 0; p < 3; p++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(54, 0);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = "#B77B4A";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -14, 64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawBurrGrinderMachine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  activity: number,
  timeSec: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = "#241D19";
  ctx.beginPath();
  ctx.roundRect(-86, 108, 172, 22, 8);
  ctx.fill();

  const motorGrad = ctx.createLinearGradient(-64, -55, 64, 110);
  motorGrad.addColorStop(0, "#3B312B");
  motorGrad.addColorStop(0.5, "#261F1B");
  motorGrad.addColorStop(1, "#181311");
  ctx.fillStyle = motorGrad;
  ctx.beginPath();
  ctx.roundRect(-64, -55, 128, 165, 18);
  ctx.fill();

  const hopperGrad = ctx.createLinearGradient(-56, -168, 56, -55);
  hopperGrad.addColorStop(0, "#4A3E36");
  hopperGrad.addColorStop(0.5, "#332923");
  hopperGrad.addColorStop(1, "#221B17");
  ctx.fillStyle = hopperGrad;
  ctx.beginPath();
  ctx.moveTo(-58, -168);
  ctx.lineTo(58, -168);
  ctx.lineTo(30, -55);
  ctx.lineTo(-30, -55);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#1C1613";
  ctx.beginPath();
  ctx.roundRect(-62, -176, 124, 10, 5);
  ctx.fill();

  ctx.fillStyle = "#14100E";
  ctx.beginPath();
  ctx.arc(0, 12, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, 12);
  ctx.rotate(timeSec * (1.5 + activity * 12));
  ctx.strokeStyle = "#D49B63";
  ctx.lineWidth = 2.6;
  for (let t = 0; t < 12; t++) {
    const ang = (t / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 10, Math.sin(ang) * 10);
    ctx.lineTo(Math.cos(ang + 0.25) * 28, Math.sin(ang + 0.25) * 28);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = "#8C5836";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 12, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#B77B4A";
  ctx.beginPath();
  ctx.moveTo(-16, 62);
  ctx.lineTo(16, 62);
  ctx.lineTo(12, 92);
  ctx.lineTo(-12, 92);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawContinuousGroundStream(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  topWidth: number,
  bottomWidth: number,
  intensity: number,
  timeSec: number
) {
  if (intensity <= 0.01) return;
  ctx.save();

  const totalParticles = 190;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const palette = ["#2B170C", "#3E2213", "#52301C", "#683E24", "#462716"];

  for (let i = 0; i < totalParticles; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const r2 = h2 - Math.floor(h2);
    const h3 = Math.sin(i * 39.425) * 43758.5453;
    const r3 = h3 - Math.floor(h3);

    const speed = 0.72 + r1 * 0.58;
    const rawT = (i / totalParticles + timeSec * speed) % 1;
    if (rawT > intensity) continue;

    const gravT = rawT * (0.45 + 0.55 * rawT);
    const curveX = dx * (rawT * rawT * (3 - 2 * rawT));
    const swirl = Math.sin(rawT * 9 + r2 * 6.28 + timeSec * 3.2) * (4 + rawT * 10);
    const spreadRadius = lerp(topWidth * 0.45, bottomWidth * 0.65, rawT);
    const offsetX = (r3 - 0.5) * 2 * spreadRadius + swirl * 0.45;
    const offsetY = (r2 - 0.5) * 8;

    const px = x1 + curveX + offsetX;
    const py = y1 + dy * gravT + offsetY;
    const grainRadius = 1.2 + r1 * 1.9;

    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.ellipse(
      px,
      py,
      grainRadius,
      grainRadius * (0.7 + r2 * 0.5),
      r3 * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  for (let d = 0; d < 18; d++) {
    const angle = (d / 18) * Math.PI * 2 + timeSec * 1.6;
    const dist = 14 + Math.sin(timeSec * 3 + d * 2.1) * 16;
    const dustX = x2 + Math.cos(angle) * dist;
    const dustY = y2 - 6 + Math.sin(angle * 1.3) * 10 - (d % 4) * 4;
    ctx.fillStyle = "rgba(82, 48, 28, 0.42)";
    ctx.beginPath();
    ctx.arc(dustX, dustY, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawBrewedLiquidStream(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  topW: number,
  botW: number,
  intensity: number,
  timeSec: number
) {
  if (intensity <= 0.01) return;
  ctx.save();

  const endX = lerp(x1, x2, Math.min(1, intensity * 1.4));
  const endY = lerp(y1, y2, Math.min(1, intensity * 1.4));
  const ctrlX = lerp(x1, endX, 0.65) + Math.sin(timeSec * 12) * 1.5;
  const ctrlY = lerp(y1, endY, 0.25);

  const streamGrad = ctx.createLinearGradient(x1, y1, endX, endY);
  streamGrad.addColorStop(0, "#9E5C2E");
  streamGrad.addColorStop(0.5, "#592D14");
  streamGrad.addColorStop(1, "#2D1407");

  ctx.strokeStyle = streamGrad;
  ctx.lineWidth = lerp(topW, botW, 0.5);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
  ctx.stroke();

  ctx.restore();
}

function drawCoffeeScoop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  groundsLoad: number
) {
  const { scoop } = getRealisticAssets();
  if (isImageReady(scoop)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    const w = 188;
    const h = 141;
    // Align the bowl center (0.587, 0.537) directly to (0, 0)
    ctx.drawImage(scoop, -w * 0.587, -h * 0.537, w, h);

    if (groundsLoad > 0.04) {
      const rx = 18.5 * groundsLoad;
      const ry = 7.2 * groundsLoad;

      ctx.save();
      ctx.translate(0, -1);
      ctx.rotate(0.14);

      const moundGrad = ctx.createRadialGradient(-3, -2, 1, 0, 0, rx);
      moundGrad.addColorStop(0, "#754629");
      moundGrad.addColorStop(0.6, "#472816");
      moundGrad.addColorStop(1, "#211108");
      ctx.fillStyle = moundGrad;
      ctx.beginPath();
      ctx.ellipse(0, -1, rx, ry * 1.15, 0, Math.PI, Math.PI * 2);
      ctx.ellipse(0, 0.5, rx, ry * 0.72, 0, 0, Math.PI);
      ctx.fill();

      // Fine coffee ground speckles for realistic texture
      for (let g = 0; g < 18; g++) {
        const ang = (g / 18) * Math.PI * 2;
        const rad = ((g * 7) % 10) / 10;
        const gx = Math.cos(ang) * rx * 0.76 * rad;
        const gy = Math.sin(ang) * ry * 0.68 * rad;
        ctx.fillStyle = g % 2 === 0 ? "#8C5634" : "#2A150A";
        ctx.beginPath();
        ctx.arc(gx, gy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  const handleGrad = ctx.createLinearGradient(-95, -4, -18, 4);
  handleGrad.addColorStop(0, "#4A311E");
  handleGrad.addColorStop(0.55, "#7A5032");
  handleGrad.addColorStop(1, "#C98A52");
  ctx.strokeStyle = handleGrad;
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-95, -6);
  ctx.lineTo(-18, 0);
  ctx.stroke();

  const bowlGrad = ctx.createLinearGradient(-18, -8, 24, 12);
  bowlGrad.addColorStop(0, "#E3A468");
  bowlGrad.addColorStop(0.6, "#B7733E");
  bowlGrad.addColorStop(1, "#7A421C");
  ctx.fillStyle = bowlGrad;
  ctx.beginPath();
  ctx.ellipse(4, 2, 22, 10, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#2B170C";
  ctx.beginPath();
  ctx.ellipse(4, 2, 22, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (groundsLoad > 0.04) {
    const moundGrad = ctx.createRadialGradient(
      2,
      -1,
      2,
      4,
      1,
      20 * groundsLoad
    );
    moundGrad.addColorStop(0, "#5E3820");
    moundGrad.addColorStop(0.65, "#382012");
    moundGrad.addColorStop(1, "#1C0F08");
    ctx.fillStyle = moundGrad;
    ctx.beginPath();
    ctx.ellipse(
      4,
      0,
      20 * groundsLoad,
      8 * groundsLoad,
      0,
      Math.PI,
      Math.PI * 2
    );
    ctx.ellipse(4, 1.5, 20 * groundsLoad, 4.5 * groundsLoad, 0, 0, Math.PI);
    ctx.fill();
  }

  ctx.restore();
}

function drawCopperKanaka(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tilt: number,
  heatLevel: number,
  fillLevel: number,
  timeSec: number
) {
  const { kanaka, kanakaFull } = getRealisticAssets();
  if (isImageReady(kanaka)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (heatLevel > 0.05) {
      const burner = ctx.createRadialGradient(0, 62, 4, 0, 62, 65);
      burner.addColorStop(0, `rgba(255, 185, 80, ${heatLevel * 0.85})`);
      burner.addColorStop(0.55, `rgba(232, 95, 32, ${heatLevel * 0.45})`);
      burner.addColorStop(1, "rgba(232, 95, 32, 0)");
      ctx.fillStyle = burner;
      ctx.beginPath();
      ctx.ellipse(0, 62, 65, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(tilt);

    const w = 248;
    const h = 209;
    const fillBlend = smoothstep(0.04, 0.9, fillLevel);
    ctx.drawImage(kanaka, -w * 0.6, -h * 0.56, w, h);

    if (fillBlend > 0.01 && isImageReady(kanakaFull)) {
      ctx.save();
      ctx.globalAlpha *= fillBlend;
      ctx.drawImage(kanakaFull, -w * 0.6, -h * 0.56, w, h);
      ctx.restore();
    }

    if (heatLevel > 0.1 && fillLevel > 0.2) {
      const foamPulse = 0.14 + Math.sin(timeSec * 6) * 0.06;
      ctx.fillStyle = `rgba(217, 158, 102, ${foamPulse * heatLevel})`;
      ctx.beginPath();
      ctx.ellipse(0, -40, 22 * fillLevel, 5 * fillLevel, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (heatLevel > 0.05) {
    const burner = ctx.createRadialGradient(0, 66, 4, 0, 66, 65);
    burner.addColorStop(0, `rgba(255, 185, 80, ${heatLevel * 0.85})`);
    burner.addColorStop(0.55, `rgba(232, 95, 32, ${heatLevel * 0.45})`);
    burner.addColorStop(1, "rgba(232, 95, 32, 0)");
    ctx.fillStyle = burner;
    ctx.beginPath();
    ctx.ellipse(0, 66, 65, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(tilt);

  const handleGrad = ctx.createLinearGradient(-135, -18, -32, -8);
  handleGrad.addColorStop(0, "#5A3B22");
  handleGrad.addColorStop(0.6, "#C98A52");
  handleGrad.addColorStop(1, "#8C542B");
  ctx.strokeStyle = handleGrad;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-34, -14);
  ctx.quadraticCurveTo(-82, -26, -132, -34);
  ctx.stroke();

  const copperGrad = ctx.createLinearGradient(-44, -45, 46, 55);
  copperGrad.addColorStop(0, "#E39B62");
  copperGrad.addColorStop(0.45, "#B86835");
  copperGrad.addColorStop(0.85, "#7A3D1B");
  copperGrad.addColorStop(1, "#4E240E");

  ctx.fillStyle = copperGrad;
  ctx.beginPath();
  ctx.moveTo(-30, -38);
  ctx.lineTo(36, -34);
  ctx.quadraticCurveTo(24, -4, 44, 48);
  ctx.quadraticCurveTo(0, 58, -44, 48);
  ctx.quadraticCurveTo(-24, -4, -30, -38);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 228, 196, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -30);
  ctx.quadraticCurveTo(-14, 4, -26, 40);
  ctx.stroke();

  ctx.fillStyle = "#2B150A";
  ctx.beginPath();
  ctx.ellipse(3, -36, 33, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fillLevel > 0.05) {
    const foamRise = heatLevel * 6 + Math.sin(timeSec * 6) * heatLevel * 1.5;
    const cremaGrad = ctx.createRadialGradient(
      3,
      -36 - foamRise,
      2,
      3,
      -36 - foamRise,
      31 * fillLevel
    );
    cremaGrad.addColorStop(0, "#D99E66");
    cremaGrad.addColorStop(0.7, "#9C5D30");
    cremaGrad.addColorStop(1, "#4A2612");
    ctx.fillStyle = cremaGrad;
    ctx.beginPath();
    ctx.ellipse(
      3,
      -36 - foamRise * 0.5,
      30 * fillLevel,
      7.5 * fillLevel,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();
}

function drawCeramicCup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fillLevel: number,
  steamIntensity: number,
  timeSec: number
) {
  const { ceramicCup, ceramicCupFull } = getRealisticAssets();
  if (isImageReady(ceramicCup)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const size = 188;
    const fillBlend = smoothstep(0.04, 0.92, fillLevel);
    ctx.drawImage(ceramicCup, -size * 0.5, -size * 0.68, size, size);

    if (fillBlend > 0.01 && isImageReady(ceramicCupFull)) {
      ctx.save();
      ctx.globalAlpha *= fillBlend;
      ctx.drawImage(ceramicCupFull, -size * 0.5, -size * 0.68, size, size);
      ctx.restore();
    }

    if (steamIntensity > 0.05) {
      ctx.strokeStyle = `rgba(243, 239, 230, ${steamIntensity * 0.48})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      for (let s = -1; s <= 1; s++) {
        const sx = s * 12;
        const phase = timeSec * 2.2 + s * 1.4;
        ctx.beginPath();
        ctx.moveTo(sx, -38);
        ctx.bezierCurveTo(
          sx + Math.sin(phase) * 9,
          -56,
          sx - Math.cos(phase) * 9,
          -74,
          sx + Math.sin(phase + 1) * 6,
          -92
        );
        ctx.stroke();
      }
    }

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const saucerGrad = ctx.createLinearGradient(-56, 26, 56, 36);
  saucerGrad.addColorStop(0, "#EFE9DE");
  saucerGrad.addColorStop(0.5, "#D9CFC0");
  saucerGrad.addColorStop(1, "#B8AA96");
  ctx.fillStyle = saucerGrad;
  ctx.beginPath();
  ctx.ellipse(0, 30, 56, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#DFD5C5";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(34, 4, 15, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  const cupGrad = ctx.createLinearGradient(-36, -24, 36, 28);
  cupGrad.addColorStop(0, "#FAF6EE");
  cupGrad.addColorStop(0.55, "#E6DDD0");
  cupGrad.addColorStop(1, "#C7B9A5");
  ctx.fillStyle = cupGrad;
  ctx.beginPath();
  ctx.moveTo(-36, -22);
  ctx.lineTo(36, -22);
  ctx.quadraticCurveTo(33, 24, 0, 28);
  ctx.quadraticCurveTo(-33, 24, -36, -22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#3B2316";
  ctx.beginPath();
  ctx.ellipse(0, -22, 35, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fillLevel > 0.04) {
    const coffeeGrad = ctx.createRadialGradient(-6, -22, 2, 0, -22, 33);
    coffeeGrad.addColorStop(0, "#C7864E");
    coffeeGrad.addColorStop(0.55, "#6B381B");
    coffeeGrad.addColorStop(1, "#261107");
    ctx.fillStyle = coffeeGrad;
    ctx.beginPath();
    ctx.ellipse(
      0,
      -21,
      33 * Math.min(1, 0.35 + fillLevel * 0.65),
      8 * Math.min(1, 0.35 + fillLevel * 0.65),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if (steamIntensity > 0.05) {
    ctx.strokeStyle = `rgba(243, 239, 230, ${steamIntensity * 0.42})`;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let s = -1; s <= 1; s++) {
      const sx = s * 12;
      const phase = timeSec * 2.2 + s * 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, -30);
      ctx.bezierCurveTo(
        sx + Math.sin(phase) * 9,
        -48,
        sx - Math.cos(phase) * 9,
        -66,
        sx + Math.sin(phase + 1) * 6,
        -84
      );
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function startChoreographyLoop(
  canvas: HTMLCanvasElement,
  scrollRef: MutableRefObject<ScrollChoreoState>
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  const getAnchorCenter = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  };

  // Preload realistic PNG assets immediately
  getRealisticAssets();
  const assets = getRealisticAssets();

  let smoothScrollY = window.scrollY;
  let targetPtrX = 0;
  let targetPtrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let rafId = 0;

  const onPointerMove = (e: PointerEvent) => {
    targetPtrX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetPtrY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const renderChoreography = (nowMs: number) => {
    const timeSec = nowMs * 0.001;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const choreo = scrollRef.current;

    smoothScrollY += (window.scrollY - smoothScrollY) * 0.14;
    smoothPtrX += (targetPtrX - smoothPtrX) * 0.08;
    smoothPtrY += (targetPtrY - smoothPtrY) * 0.08;
    const parallaxX = smoothPtrX * 14;
    const parallaxY = smoothPtrY * 10;

    ctx.clearRect(0, 0, width, height);

    const masterAlpha = Math.max(0, Math.min(1, choreo.storyExitFade));
    if (masterAlpha <= 0.01) {
      rafId = requestAnimationFrame(renderChoreography);
      return;
    }

    const tBranchFall = Math.max(0, Math.min(1, choreo.tBranchFall));
    const tRoasting = Math.max(0, Math.min(1, choreo.tRoasting));
    const tToGrinder = Math.max(0, Math.min(1, choreo.tToGrinder));

    const tree = getTreeTransform(
      width,
      height,
      smoothScrollY,
      choreo,
      timeSec,
      parallaxX,
      parallaxY
    );

    const storyRect = document.getElementById("story")?.getBoundingClientRect();
    const roasterAnchor = getAnchorCenter("anchor-roaster");
    const roasterX = (roasterAnchor ? roasterAnchor.x : width * 0.34) + parallaxX * 0.45;
    const rawRoasterY = (roasterAnchor ? roasterAnchor.y : height * 0.52) + parallaxY * 0.45;
    const targetRoasterY =
      (storyRect ? rawRoasterY - Math.max(0, storyRect.top) : rawRoasterY);

    ctx.save();
    ctx.globalAlpha = masterAlpha;

    // 1. Coffee Tree in Hero & early Beat 1
    if (tree.treeAlpha > 0.01) {
      drawCoffeeBranch(ctx, tree, timeSec);
    }

    // 2. Drum Roaster Machine in Beat 1 exit -> Beat 2 -> Beat 3 entry
    const roasterEnter = smoothstep(0.55, 0.95, tBranchFall);
    const roasterExit = 1 - smoothstep(0.35, 0.75, tToGrinder);
    const roasterAlpha = roasterEnter * roasterExit;
    const roasterHeat = tRoasting * (1 - tToGrinder * 0.85);
    if (roasterAlpha > 0.01 && rawRoasterY > -350 && rawRoasterY < height + 350) {
      ctx.save();
      ctx.globalAlpha *= roasterAlpha;
      drawDrumRoasterMachine(
        ctx,
        roasterX,
        rawRoasterY,
        roasterHeat,
        timeSec,
        tree.treeScale
      );
      ctx.restore();
    }

    // 3. Single Traveling Coffee Bean + Ground Beans (Branch -> Roaster -> Grinder Hopper)
    const beanAlpha = 1 - smoothstep(0.62, 0.88, tToGrinder);
    if (beanAlpha > 0.01) {
      const usingRealisticTree = isImageReady(assets.coffeeTree);
      const startX = usingRealisticTree ? tree.branchX : tree.treeX - 42 * tree.treeScale;
      const startY = usingRealisticTree ? tree.branchY : tree.treeY - 76 * tree.treeScale;

      let beanX = startX;
      let beanY = startY;
      let beanRadius = (usingRealisticTree ? 11.5 : 8.5) * tree.treeScale;
      let beanRot = tree.treeSway + 0.12;
      let roastLevel = 0;
      let heatGlow = 0;

      if (tBranchFall > 0) {
        const easedDrop = tBranchFall * tBranchFall * (3 - 2 * tBranchFall);
        const verticalPhase = smoothstep(0, 0.48, easedDrop);
        const arcPhase = smoothstep(0.28, 1.0, easedDrop);
        const refStartY = lerp(
          startY,
          Math.max(height * 0.22, startY),
          smoothstep(0.04, 0.32, tBranchFall)
        );
        const dropMidY = Math.max(refStartY + 125 * tree.treeScale, height * 0.52);
        beanX = lerp(startX, roasterX, arcPhase);
        beanY =
          lerp(refStartY, dropMidY, verticalPhase) +
          (targetRoasterY + 2 * tree.treeScale - dropMidY) * arcPhase;
        beanRadius = lerp(
          (usingRealisticTree ? 11.5 : 8.5) * tree.treeScale,
          16 * tree.treeScale,
          easedDrop
        );
      }

      if (tRoasting > 0) {
        roastLevel = tRoasting;
        heatGlow = Math.sin(tRoasting * Math.PI);
        const tumbleAmp = Math.sin(tRoasting * Math.PI) * (1 - tToGrinder);
        beanRot = tree.treeSway + 0.12 + tRoasting * Math.PI * 6;
        beanX = roasterX + Math.sin(tRoasting * Math.PI * 5) * 20 * tree.treeScale * tumbleAmp;
        beanY =
          targetRoasterY +
          2 * tree.treeScale +
          Math.cos(tRoasting * Math.PI * 5) * 16 * tree.treeScale * tumbleAmp;
      }

      if (tToGrinder > 0) {
        const easedGrind = tToGrinder * tToGrinder * (3 - 2 * tToGrinder);
        const drumX = roasterX;
        const drumY = targetRoasterY + 2 * tree.treeScale;
        const hopperAnchor = choreo.grinderAnchors?.hopperScreen;
        const hopperTopX = hopperAnchor ? hopperAnchor.x * width : roasterX;
        const hopperTopY = hopperAnchor ? hopperAnchor.y * height - 18 : targetRoasterY - 80;
        const burrCoreY = hopperAnchor ? hopperAnchor.y * height + 34 : targetRoasterY;

        if (easedGrind < 0.55) {
          const u = easedGrind / 0.55;
          beanX = lerp(drumX, hopperTopX, u);
          beanY = lerp(drumY, hopperTopY, u) - Math.sin(u * Math.PI) * 75 * tree.treeScale;
        } else {
          const u = (easedGrind - 0.55) / 0.45;
          beanX = hopperTopX;
          beanY = lerp(hopperTopY, burrCoreY, u);
        }
        beanRot += easedGrind * Math.PI * 3;
        heatGlow *= 1 - easedGrind;
      }

      // Organic stem pedicel before detachment
      const stemAlpha = (1 - smoothstep(0.0, 0.04, tBranchFall)) * tree.treeAlpha;
      if (stemAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha *= stemAlpha;
        ctx.strokeStyle = "#5D7043";
        ctx.lineWidth = Math.max(1.4, 1.8 * tree.treeScale);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(startX, startY - 6 * tree.treeScale);
        ctx.lineTo(beanX, beanY - beanRadius * 0.75);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha *= beanAlpha;
      drawRealisticBean(ctx, beanX, beanY, beanRadius, beanRot, roastLevel, heatGlow);
      ctx.restore();

      // Additional green coffee beans resting on the soil under the tree that gather into the journey
      const groundBeans = [
        { ox: -54, oy: 0, rot: -0.65, size: 10.2 },
        { ox: -28, oy: 4, rot: 0.42, size: 11.0 },
        { ox: -6, oy: 6, rot: -0.22, size: 9.8 },
        { ox: 24, oy: 5, rot: 0.78, size: 10.8 },
        { ox: 48, oy: 2, rot: -0.5, size: 9.6 },
        { ox: 66, oy: 0, rot: 0.3, size: 10.0 },
      ];

      const gather = smoothstep(0.28, 0.88, tBranchFall);
      const streamTighten = 1 - smoothstep(0.4, 0.9, tToGrinder) * 0.55;
      const gbAlpha = lerp(tree.treeAlpha, 1, gather) * beanAlpha;

      if (gbAlpha > 0.01) {
        groundBeans.forEach((gb, idx) => {
          const restX = tree.treeX + tree.pivotX + gb.ox * tree.treeScale;
          const restY = tree.soilY + gb.oy * tree.treeScale;

          const phase = idx * 1.15 + timeSec * (1.8 + tRoasting * 3.5);
          const clusterRx = (12 + (idx % 3) * 5) * tree.treeScale * streamTighten;
          const clusterRy = (9 + (idx % 2) * 5) * tree.treeScale * streamTighten;
          const targetX = beanX + Math.cos(phase + tBranchFall * 4) * clusterRx * gather;
          const targetY = beanY + Math.sin(phase + tBranchFall * 4) * clusterRy * gather;

          const gx = lerp(restX, targetX, gather);
          const gy =
            lerp(restY, targetY, gather) -
            Math.sin(gather * Math.PI) * (12 + idx * 2) * tree.treeScale;
          const zDepth = Math.sin(phase) * 0.22;
          const gRadius =
            lerp(gb.size * tree.treeScale, 13.5 * tree.treeScale, gather) * (1 + zDepth * gather);
          const gRot = gb.rot + gather * (beanRot + idx * 0.7);

          ctx.save();
          ctx.globalAlpha *= gbAlpha;
          drawRealisticBean(ctx, gx, gy, gRadius, gRot, roastLevel, heatGlow * 0.85);
          ctx.restore();
        });
      }
    }

    ctx.restore();

    rafId = requestAnimationFrame(renderChoreography);
  };

  rafId = requestAnimationFrame(renderChoreography);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("pointermove", onPointerMove);
  };
}
