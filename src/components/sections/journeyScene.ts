import light from "../../assets/packs/light-plain-250.webp";
import medium from "../../assets/packs/medium-plain-250.webp";
import dark from "../../assets/packs/dark-spiced-250.webp";

export const sceneSources = [
  "/assets/bean-green.webp", "/assets/bean-roasted.webp",
  light, medium, dark,
];

type Context = CanvasRenderingContext2D;
const tau = Math.PI * 2;

function oval(c: Context, y: number, w: number, h: number, color: string | CanvasGradient) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(0, y, w, h, 0, 0, tau);
  c.fill();
}

const black = "#271811";

function copperFinish(c: Context, radius: number) {
  const copper = c.createLinearGradient(-radius, 0, radius, 0);
  ["#391808", "#ae5829", "#f3b676", "#ffdfb1", "#bd6835", "#833b19", "#50200d", "#cb7842"]
    .forEach((color, i) => copper.addColorStop(i / 7, color));
  return copper;
}

function housing(c: Context, width: number, top: number, height: number) {
  const shell = new Path2D();
  shell.roundRect(-width, top, width * 2, height, 32);
  c.fillStyle = copperFinish(c, width);
  c.fill(shell);
  const finish = c.createLinearGradient(0, top, 0, top + height);
  finish.addColorStop(0, "#421900ac");
  finish.addColorStop(.05, "#ffdf9c66");
  finish.addColorStop(.22, "#ffdf9c00");
  finish.addColorStop(.85, "#48160020");
  finish.addColorStop(1, "#291007c9");
  c.fillStyle = finish;
  c.fill(shell);
  c.lineWidth = 2;
  c.strokeStyle = "#6f371d";
  c.stroke(shell);
  for (const x of [20 - width, width - 20]) {
    c.save();
    c.translate(x, 0);
    for (const y of [top + 22, top + height - 22]) {
      oval(c, y, 5, 5, "#57250e");
      oval(c, y - 1, 3.5, 3.5, "#eeb782");
      c.fillStyle = "#603117";
      c.fillRect(-2, y - 2, 4, 1.5);
    }
    c.restore();
  }
}

function hopper(c: Context) {
  const copper = copperFinish(c, 122);
  c.fillStyle = black;
  c.fillRect(-50, -80, 100, 60);
  c.fillStyle = copper;
  c.fill(new Path2D("M-122 -166 L122 -166 L55 -65 Q0 -55 -55 -65Z"));
  oval(c, -64, 56, 7, "#492212");
  oval(c, -68, 57, 6, copper);
  oval(c, -161, 124, 17, "#51270e");
  oval(c, -166, 123, 16, copper);
  oval(c, -166, 116, 12, black);
}

function roaster(c: Context, turn: number) {
  const copper = copperFinish(c, 151);
  c.save();
  c.translate(0, -87);
  c.scale(.78, .78);
  hopper(c);
  c.restore();

  c.fillStyle = black;
  c.beginPath();
  c.roundRect(-142, 92, 284, 95, 14);
  c.roundRect(-166, 184, 332, 22, 8);
  c.fill();
  c.fillStyle = copper;
  c.fillRect(-158, 188, 316, 6);
  for (let i = -3; i <= 3; i++) {
    c.save();
    c.translate(i * 32, 180);
    c.scale(1, .92 + .16 * Math.sin(turn * 5 + i * 2));
    c.fillStyle = "#e9671e";
    c.fill(new Path2D("M0 0 Q-21 -3 0 -35 Q-2 -23 9 -16 Q16 -4 0 0"));
    oval(c, -7, 5, 7, "#ffda83");
    c.restore();
  }

  housing(c, 151, -120, 254);
  oval(c, 5, 118, 116, "#30130080");
  oval(c, 0, 116, 116, black);
  oval(c, 0, 109, 109, copper);
  const glow = c.createRadialGradient(0, 0, 24, 0, 0, 94);
  glow.addColorStop(0, "#a55224");
  glow.addColorStop(1, "#32180e");
  oval(c, 0, 94, 94, glow);
  c.save();
  c.rotate(turn);
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12);
    oval(c, -101, 3, 3, black);
    if (i % 3 === 0) {
      c.fillStyle = copper;
      c.fill(new Path2D("M-6 -94 L7 -94 Q8 -70 33 -55 Q-1 -63 -6 -94"));
    }
  }
  c.restore();
}

function mill(c: Context, turn: number) {
  const copper = copperFinish(c, 122);
  c.fillStyle = black;
  c.fillRect(-34, 162, 68, 38);
  hopper(c);
  housing(c, 120, -46, 224);
  for (const y of [-51, 162, 192]) {
    const width = y === 192 ? 39 : 118;
    c.fillStyle = black;
    c.beginPath();
    c.roundRect(-width, y, width * 2, 14, 6);
    c.fill();
    c.fillStyle = "#f5bc80";
    c.fillRect(-width + 4, y + 2, width * 2 - 8, 1);
  }
  c.save();
  c.translate(0, 60);
  oval(c, 6, 93, 91, "#30130080");
  oval(c, 0, 91, 91, black);
  oval(c, 0, 85, 85, copper);
  oval(c, 0, 78, 78, "#381f15");
  c.rotate(turn);
  for (let i = 0; i < 36; i++) {
    c.rotate(tau / 36);
    c.fillStyle = i % 3 ? "#b37348" : "#ffdbab";
    c.fillRect(-1, -74, 2, i % 3 ? 7 : 13);
  }
  oval(c, 0, 53, 53, copper);
  oval(c, 0, 45, 45, black);
  c.fillStyle = copper;
  c.fillRect(-6, -42, 12, 84);
  oval(c, 0, 12, 12, copper);
  oval(c, -31, 5, 5, "#ffe3b5");
  c.restore();
}

// Cache the weave and the pile together. Only the selected bean moves independently.
const sacks = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

function coffeeSack(green: HTMLImageElement) {
  const cached = sacks.get(green);
  if (cached) return cached;
  const layer = document.createElement("canvas");
  layer.width = layer.height = 1200;
  const c = layer.getContext("2d")!;
  c.setTransform(2, 0, 0, 2, 600, 0);

  const cloth = c.createLinearGradient(-175, 0, 175, 0);
  ["#674121", "#c4935c", "#a6713e", "#deb47e", "#f1d09a", "#e6bb83",
    "#d8a76c", "#b57a42", "#cea16c", "#875328", "#58341b"]
    .forEach((color, i) => cloth.addColorStop(i / 10, color));

  function burlap(shape: Path2D) {
    c.save();
    c.fillStyle = cloth;
    c.fill(shape);
    c.clip(shape);
    // Follow the folds with slightly irregular threads, fixed across frames.
    for (let i = 0; i < 220; i++) {
      const x = i * 1.8 - 198;
      const y = i * 2 + 100;
      c.lineWidth = .9 + .25 * Math.sin(i * 7);
      c.strokeStyle = i % 2 ? "#fff0bc40" : "#52270944";
      c.beginPath();
      c.moveTo(x, 100);
      c.bezierCurveTo(x * .81, 285, x * 1.18, 420, x, 550);
      c.moveTo(-195, y);
      c.quadraticCurveTo(0, y + 25 + 2 * Math.sin(i), 195, y);
      c.stroke();
    }
    for (let i = 0; i < 12500; i++) {
      c.fillStyle = i % 2 ? "#fff0bc44" : "#46220b40";
      c.fillRect(177 * Math.sin(i * 3.73), 330 + 215 * Math.sin(i * 7.41), 1.6, 1);
    }
    c.restore();
  }

  const body = new Path2D("M-143 201 Q-124 257 -156 331 Q-189 413 -165 477 Q-190 542 -136 527 Q-20 554 130 530 Q184 546 164 487 Q184 405 153 327 Q129 249 143 201Z");
  burlap(body);
  c.save();
  c.clip(body);
  const shade = c.createLinearGradient(0, 252, 0, 540);
  shade.addColorStop(0, "#48200caa");
  shade.addColorStop(.28, "#57240900");
  shade.addColorStop(.77, "#57240900");
  shade.addColorStop(1, "#421c0bb0");
  c.fillStyle = shade;
  c.fillRect(-190, 240, 380, 310);
  c.fillStyle = "#65361960";
  c.fill(new Path2D("M-170 501 Q-130 449 -64 460 Q-114 463 -170 519 M169 514 Q103 465 65 474 Q133 477 155 532 M-138 267 Q-120 306 -127 365 Q-98 301 -107 262 M113 256 Q95 295 123 355 Q113 307 141 267"));
  c.strokeStyle = "#f3c7919c";
  c.lineWidth = 2;
  c.stroke(new Path2D("M-159 501 Q-131 458 -70 460 M151 505 Q107 468 70 474 M-135 276 Q-115 324 -127 359"));
  c.strokeStyle = "#7a381e9c";
  for (const y of [302, 311, 459, 468]) {
    c.lineWidth = y === 311 || y === 459 ? 3 : 8;
    c.beginPath();
    c.moveTo(-180, y - 16);
    c.quadraticCurveTo(0, y + 26, 180, y - 16);
    c.stroke();
  }
  // A small coffee sprig printed on the front.
  c.translate(0, 389);
  c.strokeStyle = c.fillStyle = "#593419d9";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 55, 0, tau);
  c.stroke();
  c.stroke(new Path2D("M-18 39 Q10 12 6 -28"));
  c.fill(new Path2D("M4 -4 Q-31 -8 -28 -34 Q5 -32 4 -4 M2 17 Q7 -15 38 -15 Q36 11 2 17 M6 -16 Q2 -40 23 -42 Q25 -25 6 -16"));
  for (const [x, y] of [[-10, 4], [-22, 14], [-9, 18]]) {
    c.beginPath();
    c.arc(x, y, 6, 0, tau);
    c.fill();
  }
  c.restore();

  oval(c, 189, 170, 74, cloth);
  oval(c, 189, 155, 62, "#573317");
  for (let row = 0; row < 6; row++) {
    const count = [6, 9, 11, 10, 9, 7][row];
    for (let j = 0; j < count; j++) {
      const phase = row * 19 + j * 4.3;
      const x = (j - (count - 1) / 2) * 27;
      const y = 130 + row * 20 + x * x * .001 + 5 * Math.sin(phase);
      const side = 85 + 14 * Math.cos(phase);
      c.save();
      c.translate(x, y);
      c.rotate(phase);
      c.shadowColor = "#251703cc";
      c.shadowBlur = 8;
      c.shadowOffsetY = 5;
      c.drawImage(green, -side / 2, -side / 2, side, side);
      c.restore();
    }
  }
  const cuff = new Path2D("M-165 173 C-147 250 134 250 165 173 Q190 200 165 243 C115 300 -124 294 -166 242 Q-187 214 -165 173Z");
  burlap(cuff);
  c.save();
  c.clip(cuff);
  const roll = c.createLinearGradient(0, 227, 0, 285);
  roll.addColorStop(0, "#ffe9bb66");
  roll.addColorStop(.5, "#ffe9bb00");
  roll.addColorStop(1, "#54280aa8");
  c.fillStyle = roll;
  c.fillRect(-180, 165, 360, 130);
  c.restore();
  c.strokeStyle = "#ffe2ad";
  c.lineWidth = 5;
  c.stroke(new Path2D("M-165 173 C-147 250 134 250 165 173"));
  c.setLineDash([6, 4]);
  c.strokeStyle = "#7d4926";
  c.lineWidth = 2;
  c.stroke(new Path2D("M-165 230 C-120 283 111 290 165 231"));
  sacks.set(green, layer);
  return layer;
}

// Composite each machine as one object so hidden parts never show through a fade.
const layers = new WeakMap<Context, Context>();

function machine(c: Context, draw: (ctx: Context, turn: number) => void,
  y: number, scale: number, opacity: number, turn: number) {
  if (opacity <= 0) return;
  let layer = layers.get(c);
  if (!layer) {
    layer = document.createElement("canvas").getContext("2d")!;
    layers.set(c, layer);
  }
  const size = c.canvas.width;
  if (layer.canvas.width !== size) layer.canvas.width = layer.canvas.height = size;
  layer.resetTransform();
  layer.clearRect(0, 0, size, size);
  layer.setTransform(c.getTransform());
  layer.translate(0, y);
  layer.scale(scale, scale);
  draw(layer, turn);
  c.save();
  c.resetTransform();
  c.globalAlpha = opacity;
  c.drawImage(layer.canvas, 0, 0);
  c.restore();
}

// A single scroll position determines the entire frame, including each falling grain.
export function drawScene(c: Context, images: HTMLImageElement[], p: number) {
  const [green, brown, pale, pack, deep] = images;
  function ease(start: number, end: number) {
    const x = Math.max(0, Math.min(1, (p - start) / (end - start)));
    return x * x * (3 - 2 * x);
  }
  function photo(img: HTMLImageElement, x: number, y: number, height: number, opacity = 1, angle = 0) {
    if (!img.complete || !img.naturalWidth || opacity <= 0) return;
    const width = height * img.naturalWidth / img.naturalHeight;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.globalAlpha = opacity;
    c.drawImage(img, -width / 2, -height / 2, width, height);
    c.restore();
  }

  const scale = c.canvas.width / 600;
  c.setTransform(scale, 0, 0, scale, 300 * scale, 0);
  c.clearRect(-300, 0, 600, 600);
  c.save();
  c.translate(0, 529);
  c.scale(1, .12);
  const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 240);
  shadow.addColorStop(0, "#54250d55");
  shadow.addColorStop(1, "#74340f00");
  oval(c, 0, 240, 240, shadow);
  c.restore();

  const focus = ease(0, .23);
  const leave = ease(.23, .4);
  if (leave < 1 && green.complete && green.naturalWidth) {
    c.save();
    c.translate(0, 164 + 45 * focus + 220 * leave);
    const zoom = .95 + .28 * focus;
    c.scale(zoom, zoom);
    c.globalAlpha = 1 - leave;
    c.drawImage(coffeeSack(green), -300, -164, 600, 600);
    c.restore();
  }

  // Soften the bottom of the close-up where the sack leaves the canvas.
  if (focus > 0 && leave < 1) {
    c.save();
    const fade = c.createLinearGradient(0, 555 - 105 * focus, 0, 600);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(1, "black");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = fade;
    c.fillRect(-300, 450, 600, 150);
    c.restore();
  }

  const enter = ease(.36, .62);
  const exit = ease(1.16, 1.56);
  const drop = ease(1.56, 1.82);
  const lift = ease(2.12, 2.85);
  const seal = ease(3.1, 3.46);
  const spread = ease(3.48, 4);
  const drumVisible = enter - exit;
  const drumY = 322 + 64 * (1 - drumVisible);
  const drumScale = .68 + .26 * drumVisible;
  const millScale = 1.04 - .58 * lift - .26 * seal;
  const millY = 330 + 41 * (1 - drop) - 188 * lift - 32 * seal;
  machine(c, roaster, drumY, drumScale, drumVisible, p * 8);
  machine(c, mill, millY, millScale, drop * (1 - seal), p * 12);

  if (p < 2) {
    const shrink = ease(.35, .6);
    const descend = ease(.62, .88);
    const transfer = ease(1.28, 1.68);
    const fall = ease(1.82, 2);
    const y = 164 + 45 * focus - 30 * ease(.14, .32) - 97 * shrink + 240 * descend
      - 224 * transfer + 119 * fall;
    const size = 106 + 31 * focus + 275 * ease(.13, .31) - 267 * shrink
      + 285 * exit - 275 * drop;
    const angle = -.64 + p * 1.4;
    const roast = ease(.88, 1.12);
    c.save();
    // The bean passes behind each rim before entering the machine.
    if (p >= .62 && p < .88) {
      const lip = drumY - (87 + .78 * 160) * drumScale;
      c.beginPath();
      c.rect(-300, 0, 600, lip);
      c.moveTo(92, drumY);
      c.arc(0, drumY, 92 * drumScale, 0, tau);
      c.clip();
    } else if (p >= 1.82) {
      c.beginPath();
      c.rect(-300, 0, 600, millY - 158 * millScale);
      c.clip();
    }
    photo(green, 0, y, size, 1 - roast, angle);
    photo(brown, 0, y, size * .94, roast, angle + .42);
    c.restore();
  }

  if (p <= 2.12) return;
  const height = 70 + 212 * lift + 220 * seal - 54 * spread;
  const center = 559 - 130 * lift - 113 * seal + 14 * spread;
  const opening = center - height * .41;
  if (spread > 0) {
    photo(pale, -131 * spread, 337, 337, spread, -.13 * spread);
    photo(deep, 131 * spread, 337, 337, spread, .13 * spread);
  }
  if (seal < 1) {
    c.globalAlpha = lift;
    oval(c, opening, height * .27, 16 * (1 - seal), "#a55426");
    oval(c, opening, height * .26, 13 * (1 - seal), "#351b10");
    c.globalAlpha = 1;
    const start = millY + 205 * millScale;
    for (let i = 0; i < 560; i++) {
      const time = (p - 2.48) * 6 - i / 560;
      const t = time % 1;
      if (time < 0 || p - t / 6 > 2.96) continue;
      const x = Math.sin(i * 394) * (10 + t * 18) * Math.cos(i);
      c.fillStyle = ["#381905", "#894320", "#582913"][i % 3];
      c.fillRect(x, start + (opening - start) * t * t, 2 + i % 3, 3);
    }
  }
  photo(pack, 0, center, height, lift);
}
