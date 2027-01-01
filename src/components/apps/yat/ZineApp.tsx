import { useRef, useState, type ReactNode } from "react";
import { WORDS } from "@/data/holbertonyat";
import {
  Art,
  Hit,
  SECTION,
  SerbLines,
  Sheet,
  YatScreen,
  boardScale,
  cardTarget,
  photoTarget,
  tween,
  wordTarget,
  type Spot,
  type Target,
} from "./shared";
import {
  BK,
  DK,
  LA,
  OR,
  PU,
  TU,
  WH,
  bird,
  box,
  chip,
  circle,
  clipped,
  ear,
  g,
  gamepad,
  path,
  photo,
  reseed,
  rip,
  saud,
  scaled,
  t,
  tables,
  torn,
  type Shape,
} from "./paper";

/** The paper: tabs stick out on the left, the spine and its staples are on the right. */
const LEFT = 34;
const WIDTH = 372 - LEFT;
const SHEET: Shape = [
  [34, 58],
  [380, 56],
  [380, 814],
  [35, 811],
];
const STAPLES = [196, 628]
  .map(
    (y) =>
      `<g transform="translate(364,${y}) rotate(1)"><rect x="-1.500" y="1" width="5" height="40" rx="2" fill="#0008"/><rect x="-3" width="4.500" height="40" rx="2" fill="#d5d3de"/></g>`,
  )
  .join("");
const SPINE = `<defs><linearGradient id="yat-spine"><stop stop-color="#12063a" stop-opacity="0"/><stop offset=".75" stop-color="#12063a" stop-opacity=".2"/><stop offset="1" stop-color="#12063a" stop-opacity=".55"/></linearGradient></defs><rect x="326" y="50" width="54" height="770" fill="url(#yat-spine)"/>${STAPLES}`;
function page(bg: string, draw: () => string, seed: number) {
  reseed(seed);
  const inner = draw();
  const toner = path(
    [
      ...rip(
        [
          [34, 58],
          [378, 58],
          [378, 66],
          [200, 64],
          [40, 67],
          [39, 400],
          [42, 805],
          [200, 806],
          [378, 803],
          [378, 812],
          [34, 812],
        ],
        1.7,
        4,
      ),
    ],
    "#150b33",
    'opacity=".8"',
  );
  return clipped(SHEET, path(SHEET, bg) + inner + toner + SPINE);
}

interface ZinePage {
  tab: string;
  /** Tab height and colours. */
  size: number;
  colors: [string, string];
  art: string;
  spots: (Spot & { target: Target | "next" })[];
  body?: ReactNode;
}
/** Centre, size and look of each word on its page. */
const WORD_SPOTS: [string, number, number, number, number, number, number, string, string][] = [
  ["التشيكر", 250, 218, 212, 88, -4, 66, BK, WH],
  ["المنتور", 286, 308, 150, 72, 4, 46, OR, BK],
  ["التاسك", 142, 308, 124, 68, -5, 42, WH, PU],
  ["الديدلاين", 262, 393, 172, 72, -3, 43, TU, BK],
  ["بوش", 110, 390, 100, 66, 5, 38, WH, PU],
  ["قيت هب", 280, 474, 140, 66, -3, 42, BK, TU],
  ["الريدمي", 128, 474, 134, 66, 3, 40, OR, BK],
  ["الترمنال", 282, 553, 144, 66, -4, 40, WH, PU],
  ["السيشن", 128, 555, 134, 66, 3, 40, BK, WH],
  ["الأوف", 302, 634, 112, 66, 4, 40, TU, BK],
  ["بير تو بير", 146, 640, 174, 70, -3, 40, OR, BK],
];
const spotAt = (
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  target: Target | "next",
) => ({
  x: x - w / 2,
  y: y - h / 2,
  w,
  h,
  label,
  target,
});
const PAGES: ZinePage[] = [
  {
    tab: "الغلاف",
    size: 86,
    colors: [LA, BK],
    art: page(
      PU,
      () =>
        g(
          0,
          0,
          0,
          torn(
            [
              [34, 250],
              [150, 205],
              [372, 300],
              [390, 560],
              [200, 600],
              [20, 520],
            ],
            TU,
          ),
        ) +
        g(
          0,
          0,
          0,
          photo(
            "night",
            [
              [28, 584],
              [120, 560],
              [245, 520],
              [390, 530],
              [390, 830],
              [28, 830],
            ],
            26,
            524,
            356,
            217,
          ),
        ) +
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 716],
              [130, 702],
              [260, 712],
              [390, 696],
              [390, 830],
              [20, 830],
            ],
            BK,
          ),
        ) +
        g(390, 196, 0, `<g transform="scale(-.8,.8)">${saud()}</g>`) +
        g(
          314,
          122,
          4,
          path(
            [
              [-46, -44],
              [46, -48],
              [50, 46],
              [-42, 50],
            ],
            OR,
          ) + t(0, 22, "هو", 74, WH, "R"),
        ) +
        g(
          160,
          124,
          -2,
          path(
            [
              [-112, -52],
              [110, -46],
              [106, 48],
              [-116, 54],
            ],
            WH,
          ) + t(0, 12, "لبيرتو", 98, PU),
        ) +
        g(
          142,
          213,
          2,
          path(
            [
              [-94, -46],
              [88, -42],
              [96, 46],
              [-88, 50],
            ],
            BK,
          ) + t(-2, 14, "نيات", 110, TU, "R"),
        ) +
        g(
          146,
          384,
          -5,
          ear(
            [
              [-98, -40],
              [102, -46],
              [96, 42],
              [-102, 46],
            ],
            0,
            OR,
            26,
            WH,
          ) + t(7, 17, "التشيكر", 62, BK),
        ) +
        chip(192, 337, -5, SECTION.words, 108, BK, TU, 16) +
        g(
          122,
          488,
          -8,
          `<g transform="translate(6,-3)">${path(circle(64, 180, 360), TU)}${t(0, -22, "عادي", 45, BK)}</g><g transform="translate(-6,3)">${path(circle(64, 0, 180), WH)}${t(0, 29, "ولا مو عادي؟", 25, PU)}</g>`,
        ) +
        g(
          284,
          500,
          4,
          ear(
            [
              [-76, -40],
              [74, -44],
              [78, 36],
              [-72, 40],
            ],
            1,
            WH,
            20,
            OR,
          ) +
            t(2, 23, SECTION.serb, 26, BK) +
            [0, 1, 2, 3].map((i) => bird(-46 + i * 26, -14 + (i % 2) * -9, 0.78, PU)).join(""),
        ) +
        g(
          270,
          728,
          -2,
          ear(
            [
              [-86, -74],
              [86, -70],
              [88, 74],
              [-84, 78],
            ],
            0,
            LA,
            22,
            OR,
          ) + scaled(3, -21, 0.41, tables()),
        ) +
        g(304, 654, -3, path(box(108, 36, 4), PU) + t(0, 10, "الصومعة", 31, WH)) +
        g(106, 708, -6, gamepad(0.56)) +
        g(106, 742, 2, ear(box(124, 40, 4), 1, TU, 16, WH) + t(-6, 10, "الاستراحة", 28, BK)) +
        chip(112, 650, -3, "طلعت 2 ونص بالليل", 142) +
        g(
          108,
          782,
          -1,
          path(
            [
              [-62, -14],
              [44, -14],
              [62, 0],
              [44, 14],
              [-62, 14],
            ],
            WH,
          ) + t(-6, 5, "اسحب الصفحة", 15, BK, "P"),
        ),
      11,
    ),
    spots: [
      spotAt(150, 375, 204, 100, "التشيكر", wordTarget("التشيكر")),
      spotAt(122, 488, 130, 130, SECTION.cards, { kind: "card", index: 0 }),
      spotAt(286, 500, 156, 88, SECTION.serb, { kind: "serb" }),
      spotAt(272, 722, 176, 166, "الصومعة", { kind: "place", id: "silo" }),
      spotAt(106, 720, 130, 84, "الاستراحة", { kind: "place", id: "rest" }),
      spotAt(112, 650, 146, 36, "طلعت 2 ونص بالليل", photoTarget("night")),
      spotAt(108, 784, 130, 32, "اسحب الصفحة", "next"),
    ],
  },
  {
    tab: SECTION.words,
    size: 116,
    colors: [WH, PU],
    art: page(
      PU,
      () =>
        g(
          0,
          0,
          0,
          torn(
            [
              [120, 40],
              [390, 40],
              [390, 300],
              [250, 330],
              [90, 210],
            ],
            DK,
          ),
        ) +
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 560],
              [200, 520],
              [390, 600],
              [390, 830],
              [20, 830],
            ],
            LA,
          ),
        ) +
        g(
          218,
          122,
          -3,
          path(
            [
              [-132, -42],
              [136, -50],
              [130, 46],
              [-136, 50],
            ],
            TU,
          ) + t(4, 16, SECTION.words, 53, BK),
        ) +
        WORD_SPOTS.map(([word, x, y, w, h, r, size, bg, fg], i) =>
          g(
            x,
            y,
            r,
            ear(box(w, h, 9), 0, bg, 20, i % 2 ? WH : OR === bg ? TU : OR) +
              t(3, size * 0.3, word, size, fg),
          ),
        ).join("") +
        scaled(204, 742, 0.3, tables()),
      23,
    ),
    spots: WORD_SPOTS.map(([word, x, y, w, h]) => spotAt(x, y, w, h, word, wordTarget(word))),
  },
  {
    tab: SECTION.cards,
    size: 150,
    colors: [TU, BK],
    art: page(
      TU,
      () =>
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 40],
              [390, 40],
              [390, 300],
              [200, 340],
              [20, 290],
            ],
            PU,
          ),
        ) +
        g(
          0,
          0,
          0,
          photo(
            "desk",
            [
              [40, 540],
              [200, 520],
              [380, 548],
              [380, 830],
              [30, 830],
            ],
            30,
            520,
            350,
            317,
          ),
        ) +
        g(204, 128, -3, path(box(284, 80, 6), WH) + t(0, 16, SECTION.cards, 40, PU)) +
        g(
          206,
          246,
          2,
          ear(box(270, 104, 8), 0, BK, 28, OR) +
            t(0, -8, "سألت نفس السؤال", 34, WH) +
            t(0, 32, "ثلاث مرات", 34, WH),
        ) +
        g(
          204,
          362,
          -3,
          ear(box(276, 84, 8), 0, WH, 26, OR) + t(4, 12, "تكلم شاشتك بصوت عالي", 29, BK),
        ) +
        g(
          212,
          466,
          2,
          ear(box(270, 84, 8), 0, LA, 26, PU) + t(4, 12, "زميلك سابقك بتاسكين", 30, BK),
        ) +
        g(282, 600, 4, path(box(146, 80, 8), PU) + t(0, 18, "عادي", 60, WH)) +
        g(140, 680, -4, path(box(176, 84, 8), OR) + t(0, 16, "مو عادي", 52, BK)) +
        chip(278, 772, -2, "الشغل الساعة 2 بالليل", 168, WH, BK, 15),
      41,
    ),
    spots: [
      spotAt(
        206,
        246,
        270,
        104,
        "سألت نفس السؤال ثلاث مرات",
        cardTarget("سألت نفس السؤال ثلاث مرات"),
      ),
      spotAt(204, 362, 276, 84, "تكلم شاشتك بصوت عالي", cardTarget("تكلم شاشتك بصوت عالي")),
      spotAt(212, 466, 270, 84, "زميلك سابقك بتاسكين", cardTarget("زميلك سابقك بتاسكين")),
      spotAt(278, 772, 170, 40, "الشغل الساعة 2 بالليل", photoTarget("desk")),
    ],
  },
  {
    tab: SECTION.serb,
    size: 122,
    colors: [OR, BK],
    art: page(
      PU,
      () =>
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 40],
              [390, 40],
              [390, 250],
              [180, 210],
              [20, 260],
            ],
            OR,
          ),
        ) +
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 690],
              [200, 720],
              [390, 680],
              [390, 830],
              [20, 830],
            ],
            TU,
          ),
        ) +
        g(206, 136, -3, path(box(284, 96, 7), BK) + t(0, 18, SECTION.serb, 52, WH)) +
        [0, 1, 2, 3, 4, 5, 6]
          .map((i) => bird(78 + i * 42, 762 + ((i * 13) % 26) - 14, 1.3, i % 3 ? PU : WH))
          .join(""),
      57,
    ),
    spots: [],
    body: (
      <div className="absolute" style={{ left: LEFT + 12, top: 212, width: WIDTH - 40 }}>
        <SerbLines />
      </div>
    ),
  },
  {
    tab: "الأماكن",
    size: 92,
    colors: [LA, BK],
    art: page(
      PU,
      () =>
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 40],
              [390, 40],
              [390, 200],
              [200, 170],
              [20, 230],
            ],
            OR,
          ),
        ) +
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 570],
              [180, 600],
              [390, 560],
              [390, 830],
              [20, 830],
            ],
            TU,
          ),
        ) +
        g(204, 330, 1, ear(box(300, 400, 6), 0, WH, 34, OR) + scaled(0, -20, 0.76, tables())) +
        g(206, 150, -3, path(box(250, 84, 7), DK) + t(0, 22, "الصومعة", 68, WH)) +
        g(150, 648, -7, gamepad(0.95)) +
        g(
          230,
          738,
          2,
          ear(box(226, 84, 7), 1, BK, 26, OR) +
            t(-4, 4, "الاستراحة", 50, WH) +
            t(-4, 30, "للعب والسوالف.", 17, WH, "P"),
        ),
      83,
    ),
    spots: [
      spotAt(204, 320, 300, 420, "الصومعة", { kind: "place", id: "silo" }),
      spotAt(206, 690, 300, 190, "الاستراحة", { kind: "place", id: "rest" }),
    ],
  },
  {
    tab: "الصور",
    size: 92,
    colors: [TU, BK],
    art: page(
      BK,
      () =>
        g(
          0,
          0,
          0,
          torn(
            [
              [20, 300],
              [200, 250],
              [390, 320],
              [390, 640],
              [180, 600],
              [20, 660],
            ],
            PU,
          ),
        ) +
        g(
          50,
          84,
          -2,
          photo(
            "posters",
            [
              [0, 6],
              [290, 0],
              [296, 214],
              [6, 222],
            ],
            -10,
            -14,
            320,
            266,
          ),
        ) +
        chip(230, 300, -2, "مشاريع الدفعة 5", 158, OR, BK, 18) +
        g(
          52,
          356,
          2,
          photo(
            "night",
            [
              [0, 0],
              [170, 8],
              [164, 186],
              [4, 180],
            ],
            -60,
            -4,
            320,
            195,
          ),
        ) +
        chip(132, 536, -2, "طلعت 2 ونص بالليل", 150) +
        g(
          236,
          346,
          3,
          photo(
            "food",
            [
              [0, 0],
              [120, 6],
              [116, 190],
              [4, 184],
            ],
            -10,
            -6,
            160,
            206,
          ),
        ) +
        chip(296, 542, 2, "يوم الأكل العالمي", 132, TU) +
        g(
          50,
          608,
          -2,
          photo(
            "cake",
            [
              [0, 4],
              [300, 0],
              [304, 92],
              [4, 96],
            ],
            -4,
            -2,
            314,
            100,
          ),
        ) +
        chip(256, 706, -2, "تخرج الدفعة 5", 126, WH),
      91,
    ),
    spots: [
      spotAt(200, 196, 296, 224, "مشاريع الدفعة 5", photoTarget("posters")),
      spotAt(134, 448, 172, 190, "طلعت 2 ونص بالليل", photoTarget("night")),
      spotAt(294, 448, 124, 190, "يوم الأكل العالمي", photoTarget("food")),
      spotAt(202, 656, 300, 110, "تخرج الدفعة 5", photoTarget("cake")),
    ],
  },
];
const TAB_TOP = PAGES.reduce<number[]>(
  (tops, _, i) => [...tops, i ? (tops[i - 1] ?? 0) + (PAGES[i - 1]?.size ?? 0) + 3 : 66],
  [],
);
const tab = (i: number, active: boolean) => {
  const { tab: name, size, colors } = PAGES[i]!;
  reseed(50 + i * 13);
  const x = active ? 1 : 7;
  return g(
    0,
    TAB_TOP[i] ?? 0,
    0,
    torn(
      [
        [x, 4],
        [46, 0],
        [46, size],
        [x + 1, size - 5],
      ],
      active ? BK : colors[0],
      2,
    ) +
      `<text transform="translate(${active ? 17 : 19},${size / 2}) rotate(-90)" y="6" font-size="17" fill="${active ? TU : colors[1]}" class="P">${name}</text>`,
  );
};
const TABS = PAGES.map((_, active) => PAGES.map((__, i) => tab(i, i === active)).join(""));
const BLOCK = `${path(
  [
    [28, 64],
    [372, 62],
    [372, 818],
    [29, 817],
  ],
  "#b9a9ea",
)}${path(
  [
    [31, 61],
    [372, 60],
    [372, 815],
    [32, 814],
  ],
  "#fff",
)}`;

/** Where the paper folds at `p`, and the back of the leaf lying over the page. */
function fold(p: number) {
  const x = LEFT + p * WIDTH;
  const lean = 34 * Math.sin(Math.PI * p);
  const reach = (x - LEFT) * 2;
  const line = { top: x - lean, bottom: x + lean };
  const far = { top: LEFT + reach - lean * 2.2, bottom: LEFT + reach + lean * 2.2 };
  return {
    front: `polygon(${line.top}px 0, 400px 0, 400px 826px, ${line.bottom}px 826px)`,
    back: `polygon(${line.top}px 57px, ${far.top}px ${57 + lean * 0.5}px, ${far.bottom}px ${812 - lean * 0.2}px, ${line.bottom}px 812px)`,
    x,
    width: Math.max(1, reach / 2),
  };
}

/** «زين مدبّس»: a stapled pocket zine. Swipe to turn a page, or jump with a torn tab. */
export function ZineApp() {
  const stage = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  /** The leaf in the air: page `i` is `p` of the way turned, over page `under`. */
  const [leaf, setLeaf] = useState<{ i: number; under: number; p: number } | null>(null);
  const [open, setOpen] = useState<Target | null>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean; forward: boolean } | null>(null);
  const stop = useRef<() => void>(() => {});
  const settle = (i: number, under: number, from: number, to: number) => {
    stop.current();
    stop.current = tween(
      from,
      to,
      460 * Math.abs(to - from) + 80,
      (p) => setLeaf({ i, under, p }),
      () => {
        setCurrent(to === 1 ? under : i);
        setLeaf(null);
      },
    );
  };
  const turnTo = (next: number) => {
    if (leaf || next === current || !PAGES[next]) return;
    if (next > current) settle(current, next, 0, 1);
    else settle(next, current, 1, 0);
  };
  const release = () => {
    const held = drag.current;
    if (!held?.moved) return;
    if (leaf) settle(leaf.i, leaf.under, leaf.p, leaf.p > (held.forward ? 0.2 : 0.8) ? 1 : 0);
  };
  const bottom = leaf ? leaf.under : current;
  const crease = leaf && fold(leaf.p);
  const show = (i: number, clip?: string) => {
    const { art, spots, body } = PAGES[i]!;
    return (
      <div
        key={i}
        className="absolute inset-0"
        style={clip ? { clipPath: clip } : undefined}
        data-page={i}
      >
        <Art html={art} />
        {body}
        {spots.map((spot) => (
          <Hit
            key={spot.label}
            spot={spot}
            onClick={() => (spot.target === "next" ? turnTo(i + 1) : setOpen(spot.target))}
          />
        ))}
      </div>
    );
  };
  return (
    <YatScreen
      testId="yat-zine-app"
      stageRef={stage}
      sheet={
        open && (
          <Sheet
            target={open}
            motion="fold"
            closeLabel="اطوِ الورقة"
            onClose={() => setOpen(null)}
          />
        )
      }
    >
      <div
        className="absolute inset-0 bg-[#1e1046]"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          drag.current = leaf
            ? null
            : { x: event.clientX, y: event.clientY, moved: false, forward: true };
        }}
        onPointerMove={(event) => {
          const held = drag.current;
          if (!held || !event.buttons) return;
          const dx = (event.clientX - held.x) * boardScale(stage.current);
          if (!held.moved) {
            if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(event.clientY - held.y)) return;
            held.forward = dx > 0;
            if (!PAGES[current + (held.forward ? 1 : -1)]) return;
            held.moved = true;
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
          const p = Math.max(0, Math.min(1, Math.abs(dx) / 300));
          if (held.forward) setLeaf({ i: current, under: current + 1, p });
          else setLeaf({ i: current - 1, under: current, p: 1 - p });
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(event) => {
          if (drag.current?.moved) event.stopPropagation();
          drag.current = null;
        }}
      >
        <Art html={BLOCK} />
        {show(bottom)}
        {leaf && crease && (
          <>
            {show(leaf.i, crease.front)}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ left: LEFT - 34, pointerEvents: "none" }}
            >
              <div
                className="absolute inset-0"
                style={{
                  clipPath: crease.back,
                  background: `linear-gradient(90deg, #8f86ad ${crease.x}px, #fff ${crease.x + crease.width * 0.14}px, #cdc6e0 ${crease.x + crease.width * 0.4}px, #ece7f8 ${crease.x + crease.width * 0.75}px, #b6acd2 ${crease.x + crease.width}px)`,
                }}
              />
            </div>
          </>
        )}
        <Art html={TABS[bottom] ?? ""} />
        {PAGES.map(({ tab: label, size }, i) => (
          <Hit
            key={label}
            spot={{ x: 0, y: TAB_TOP[i] ?? 0, w: LEFT, h: size, label: `صفحة: ${label}` }}
            onClick={() => turnTo(i)}
          />
        ))}
      </div>
    </YatScreen>
  );
}
