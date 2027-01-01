/**
 * Cut paper, drawn as SVG strings. Everything here is static artwork written in this folder;
 * no visitor text ever reaches it. Coordinates are the 372 × 826 board of `Stage`.
 */
import cake from "@/assets/yat/cake.webp";
import cakeColor from "@/assets/yat/cake-color.webp";
import desk from "@/assets/yat/desk.webp";
import deskColor from "@/assets/yat/desk-color.webp";
import food from "@/assets/yat/food.webp";
import foodColor from "@/assets/yat/food-color.webp";
import night from "@/assets/yat/night.webp";
import nightColor from "@/assets/yat/night-color.webp";
import posters from "@/assets/yat/posters.webp";
import postersColor from "@/assets/yat/posters-color.webp";
import saudPhoto from "@/assets/yat/saud.webp";

export const PU = "#4F29B7";
export const LA = "#E7DDFF";
export const TU = "#57E2D7";
export const BK = "#262626";
export const WH = "#F5F6FA";
export const OR = "#FF6338";
export const DK = "#35198A";
export const SRC = { cake, desk, food, night, posters, saud: saudPhoto };
/** The same photos in their own colors, for when one is opened. */
export const COLOR = {
  cake: cakeColor,
  desk: deskColor,
  food: foodColor,
  night: nightColor,
  posters: postersColor,
};

export type Point = [number, number];
export type Shape = Point[];

let seed = 7;
/** Same seed, same paper: art is reproducible between renders. */
export const reseed = (value: number) => void (seed = value);
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
let uid = 0;
const nextId = () => `yat${++uid}`;
const at = (p: Shape, i: number) => p[(i + p.length) % p.length] as Point;
const size = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;

export const d = (p: Shape) =>
  `M${p.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join("L")}Z`;
export const path = (p: Shape, fill: string, extra = "") =>
  `<path d="${d(p)}" fill="${fill}" ${extra}/>`;
export const move = (p: Shape, x: number, y: number): Shape => p.map((q) => [q[0] + x, q[1] + y]);

/** A torn outline: small irregular steps along every side. */
export function rip(p: Shape, amount = 2.4, step = 5): Shape {
  const out: Shape = [];
  let wobble = 0;
  p.forEach((a, i) => {
    const b = at(p, i + 1);
    const length = size(a, b);
    const n = Math.max(1, Math.round(length / step));
    for (let k = 0; k < n; k++) {
      wobble = wobble * 0.72 + R() * amount * 1.6;
      out.push([
        a[0] + ((b[0] - a[0]) * k) / n + ((b[1] - a[1]) / length) * wobble,
        a[1] + ((b[1] - a[1]) * k) / n - ((b[0] - a[0]) / length) * wobble,
      ]);
    }
  });
  return out;
}
export function grow(p: Shape, by: number): Shape {
  const c: Point = [
    p.reduce((sum, q) => sum + q[0], 0) / p.length,
    p.reduce((sum, q) => sum + q[1], 0) / p.length,
  ];
  return p.map((q) => {
    const l = size(q, c);
    return [q[0] + ((q[0] - c[0]) / l) * by, q[1] + ((q[1] - c[1]) / l) * by];
  });
}
export const torn = (p: Shape, fill: string, edge = 4) =>
  path(rip(grow(p, edge), 3), fill === WH ? "#fff" : WH) + path(rip(p, 2), fill);
/** A lifted corner. Across the three apps it means «this opens». */
export function ear(p: Shape, i: number, fill: string, s = 22, under = TU) {
  const c = at(p, i);
  const toward = (q: Point): Point => {
    const l = size(q, c);
    return [c[0] + ((q[0] - c[0]) / l) * s, c[1] + ((q[1] - c[1]) / l) * s];
  };
  const a = toward(at(p, i - 1));
  const b = toward(at(p, i + 1));
  const fold = (k: 0 | 1) => c[k] + (a[k] + b[k] - 2 * c[k]) * 1.05;
  const tip: Point = [fold(0), fold(1)];
  return (
    path([...p.slice(0, i), a, b, ...p.slice(i + 1)], fill) +
    path(move([a, b, tip], (tip[0] - c[0]) * 0.1, (tip[1] - c[1]) * 0.1 + 1), "#1a0f3f55") +
    path([a, b, tip], under)
  );
}
export const g = (x: number, y: number, rotate: number, inner: string, shadow = "sh") =>
  `<g transform="translate(${x},${y}) rotate(${rotate})"><g class="${shadow}">${inner}</g></g>`;
export const scaled = (x: number, y: number, s: number, inner: string) =>
  `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`;
/** Fonts: L cut display letters, R handwritten display letters, P plain reading text. */
export const t = (
  x: number,
  y: number,
  text: string,
  fontSize: number,
  fill: string,
  font: "L" | "R" | "P" = "L",
) =>
  `<text x="${x}" y="${y}" font-size="${fontSize}" fill="${fill}" class="${font}">${text}</text>`;
export const box = (w: number, h: number, jitter = 4): Shape =>
  (
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as Shape
  ).map(([x, y]) => [(x * w) / 2 + R() * jitter, (y * h) / 2 + R() * jitter]);
export const chip = (
  x: number,
  y: number,
  rotate: number,
  text: string,
  w: number,
  bg = WH,
  fg = BK,
  fontSize = 15,
) =>
  g(
    x,
    y,
    rotate,
    path(box(w, fontSize + 13, 5), bg) + t(0, fontSize * 0.36, text, fontSize, fg, "P"),
  );
export const circle = (r: number, from = 0, to = 360, n = 40): Shape =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
const image = (src: string, x: number, y: number, w: number, h: number) =>
  `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
export const clipped = (p: Shape, inner: string) => {
  const id = nextId();
  return `<clipPath id="${id}"><path d="${d(p)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
/** A photo cut with scissors, keeping a white edge. */
export const photo = (
  name: keyof typeof SRC,
  p: Shape,
  x: number,
  y: number,
  w: number,
  h: number,
  edge = 5,
) =>
  path(p, WH, `stroke="${WH}" stroke-width="${edge * 2}" stroke-linejoin="round"`) +
  clipped(p, image(SRC[name], x, y, w, h));
export const rawPhoto = (name: keyof typeof SRC, x: number, y: number, w: number, h: number) =>
  image(SRC[name], x, y, w, h);

/* ───────── Motifs the three apps share ───────── */
export const bird = (x: number, y: number, s: number, fill: string) =>
  `<g transform="translate(${x},${y}) rotate(-8) scale(${s})" fill="${fill}"><path d="M-16 2L2-3L16 1L4 5Z"/><path d="M-3 0L-9-19L7-2Z"/><path d="M0 1L12-13L7 2Z" opacity=".62"/></g>`;
const SAUD: Shape = (
  "97,172 113,158 143,153 172,162 189,169 192,200 203,250 240,252 300,256 378,247 400,237 416,227 441,221 445,228 421,234 433,240 437,254 430,269 412,266 398,265 392,285 382,297 300,309 249,320 253,468 237,470 250,555 150,580 60,600 74,550 78,526 68,530 58,546 42,553 29,535 38,508 34,503 42,440 55,370 78,305 88,284 105,235 96,212"
    .split(" ")
    .map((pair) => pair.split(",").map(Number)) as Shape
).map(([x, y]) => [(x - 20) * 0.8, (y - 140) * 0.8]);
export const saud = (edge = 6) => photo("saud", SAUD, 0, 0, 352, 400, edge);
export const gamepad = (s = 1) => {
  const body =
    "-78,-22 -56,-46 -20,-42 20,-42 56,-46 78,-22 92,38 76,56 54,44 34,18 -34,18 -54,44 -76,56 -92,38"
      .split(" ")
      .map((pair) => pair.split(",").map(Number)) as Shape;
  const dot = (x: number, y: number, fill: string) => path(move(circle(8), x, y), fill);
  return `<g transform="scale(${s})">${path(grow(body, 7), WH)}${path(body, OR)}<path d="M-58-22h12v12h12v12h-12v12h-12v-12h-12v-12h12Z" fill="${BK}"/>${dot(42, -18, WH)}${dot(60, -2, TU)}${dot(42, 10, BK)}</g>`;
};
/* ───────── «الصومعة»: tables pushed together, people facing each other ───────── */
const SKIN = ["#F0B08C", "#C98660", "#E39A72"] as const;
const NECK = "#b9734f";
const sit = (x: number, y: number, inner: string, rotate = 0) =>
  `<g transform="translate(${x},${y}) rotate(${rotate})"><g class="ly">${inner}</g></g>`;
const ellipse = (rx: number, ry: number, y: number, fill: string) =>
  `<ellipse cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const facing = (x: number, y: number, shirt: string, skin: string, hair: string) =>
  sit(
    x,
    y,
    `<path d="M-31 62L-29 22L-15 8H15L29 22L31 62Z" fill="${shirt}"/><path d="M-7-2H7L9 12L0 19L-9 12Z" fill="${NECK}"/><path d="M-14-24L-6-33H7L14-24L13-7L5 3H-5L-13-7Z" fill="${skin}"/>${hair}`,
  );
const behind = (x: number, y: number, shirt: string, hair: string, rotate = 0) =>
  sit(
    x,
    y,
    `<path d="M-38 92L-37 30L-20 12H20L37 30L38 92Z" fill="${shirt}"/><path d="M0 14L20 12L37 30L38 92H12Z" fill="#0000001c"/><path d="M-8 0H8L10 16H-10Z" fill="${NECK}"/>${hair}`,
    rotate,
  );
const backHair = (fill: string) =>
  `<path d="M-17-16L-12-33L2-38L14-31L18-14L13 4H-12Z" fill="${fill}"/>`;
const laptopBack = (x: number, fill: string) =>
  sit(
    x,
    24,
    `<path d="M-23-28H23L25 2H-25Z" fill="${fill}"/>${ellipse(3.6, 3.6, -13, WH)}<path d="M-27 2H27L29 8H-29Z" fill="${BK}"/>`,
  );
const laptop = (x: number, stuck: boolean) =>
  sit(
    x,
    82,
    `<path d="M-27-32H27L25 0H-25Z" fill="${BK}"/><path d="M-23-28H23L21.5-3H-21.5Z" fill="${stuck ? WH : PU}"/>${
      stuck
        ? `<path d="M-9-24L9-7M9-24L-9-7" stroke="${OR}" stroke-width="5"/>`
        : `<path d="M-17-23h15M-13-12h16" stroke="${TU}" stroke-width="3"/><path d="M-13-17.600h24" stroke="${LA}" stroke-width="3"/>`
    }<path d="M-25 0H25L33 20H-33Z" fill="#d9d5ea"/><path d="M-22 3H22L26 12H-26Z" fill="#8d87a8"/>`,
  );
/** About 370 × 330, centred on x = 0. One student leans over to help whoever is stuck. */
export const tables = () =>
  facing(
    -100,
    -34,
    PU,
    SKIN[1],
    `<path d="M-16-20L-15-33L-4-41L9-39L17-30L16-19L9-27L-8-26Z" fill="${BK}"/>`,
  ) +
  facing(
    2,
    -38,
    WH,
    SKIN[0],
    `<path d="M-15-22L-8-30H8L15-22L17 4L26 16L21-26L8-41H-8L-21-26L-26 16L-17 4Z" fill="${WH}"/><path d="M-19-32H19L18-26H-18Z" fill="${BK}"/>`,
  ) +
  facing(
    103,
    -34,
    OR,
    SKIN[2],
    `<path d="M-15-25L-13-38L0-43L13-38L15-25Z" fill="${PU}"/><path d="M-15-25H15L19-20H-19Z" fill="${BK}"/>`,
  ) +
  (
    [
      [-152, -54, -182, -61, TU],
      [-53, 51, -60, 60, "#8EEDE5"],
      [52, 152, 61, 182, TU],
    ] as const
  )
    .map(([a, b, c, e, fill]) =>
      sit(
        0,
        0,
        `<path d="M${c} 150H${e}V163H${c}Z" fill="#1f8f88"/><path d="M${a} 0H${b}L${e} 150H${c}Z" fill="${fill}"/>`,
      ),
    )
    .join("") +
  [-165, -75, 75, 165].map((x) => `<path d="M${x - 5} 163h10l-1 69h-8Z" fill="${BK}"/>`).join("") +
  laptopBack(-96, BK) +
  laptopBack(2, PU) +
  laptopBack(98, BK) +
  laptop(-118, false) +
  laptop(36, true) +
  laptop(132, false) +
  behind(-118, 152, OR, backHair(BK)) +
  behind(132, 152, LA, backHair("#5b2f1d")) +
  behind(50, 156, PU, backHair(BK)) +
  behind(
    -34,
    150,
    WH,
    `<path d="M-17-18L-9-36H9L17-18L25 22L0 32L-25 22Z" fill="${WH}"/><path d="M-17-25H17L18-18H-18Z" fill="${BK}"/><path d="M2-16H18L25 22L6 30Z" fill="#d5cdea"/>`,
    9,
  ) +
  sit(
    0,
    0,
    `<path d="M-20 172L-12 156L10 122L19 126L6 162L-4 184Z" fill="${WH}"/><path d="M9 124L14 111L22 101L25 104L22 113L19 127Z" fill="${SKIN[0]}"/>`,
  );
