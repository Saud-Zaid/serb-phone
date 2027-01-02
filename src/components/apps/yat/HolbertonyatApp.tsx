import { useRef, useState } from "react";
import {
  Art,
  Hit,
  Sheet,
  YatScreen,
  SECTION,
  boardScale,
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
  chip,
  clipped,
  colorPhoto,
  d,
  g,
  gamepad,
  grow,
  move,
  path,
  rawPhoto,
  reseed,
  rip,
  saud,
  scaled,
  t,
  tables,
  type Shape,
} from "./paper";

const turn = (x: number, y: number, rotate: number, inner: string) =>
  `<g transform="translate(${x},${y}) rotate(${rotate})">${inner}</g>`;
/** A poster with ragged edges where it was torn. */
function poster(p: Shape, fill: string, inner = "", shadow = "sh") {
  const edge = rip(p, 1.5, 4);
  return `<g class="${shadow}">${path(rip(grow(p, 4), 2.6, 4), "#fff")}${clipped(edge, path(edge, fill) + inner)}</g>`;
}
/** A hole ripped through the top sheet: white core, then the layer below, sunk in shadow. */
function hole(p: Shape, fill: string, inner: string) {
  const edge = rip(p, 2.6, 4);
  return (
    path(rip(grow(p, 7), 3.4, 4), "#fff") +
    clipped(
      edge,
      `${path(grow(p, 9), fill)}${inner}<path d="${d(edge)}" fill="none" stroke="#12083a" stroke-width="9" opacity=".16"/>`,
    )
  );
}
const ROLL = `<defs><linearGradient id="yat-roll" x2="0" y2="1"><stop stop-color="#8f86ad"/><stop offset=".05" stop-color="#cfc8e2"/><stop offset=".13" stop-color="#fff"/><stop offset=".2" stop-color="#fff"/><stop offset=".36" stop-color="#cdc6e0"/><stop offset=".5" stop-color="#e6e1f2"/><stop offset=".8" stop-color="#d9d3ea"/><stop offset=".93" stop-color="#f8f7fc"/><stop offset="1" stop-color="#aaa2c4"/></linearGradient></defs>`;
/** The torn strip folded back over its tear. The tear runs along y = 0, pulled towards +y. */
function flap(w0: number, w1: number, length: number, shift = 0) {
  const p: Shape = [
    [-w0 / 2, 0],
    [w0 / 2, 0],
    [w0 / 2 - 4, length * 0.3],
    [shift + w1 / 2, length],
    [shift - w1 / 2, length + 5],
    [-w0 / 2 + 6, length * 0.34],
  ];
  return (
    path(move(grow(p, 3), 4, 9), "#12083a", 'opacity=".35"') +
    path(rip(grow(p, 4), 3, 4), "#fff") +
    path(rip(p, 2.4, 4), "url(#yat-roll)")
  );
}

/** The whole board fits one screen; depth is the navigation. */
const BOARD = (() => {
  reseed(7);
  return [
    ROLL,
    poster(
      [
        [-20, 40],
        [150, 40],
        [120, 120],
        [60, 170],
        [-20, 150],
      ],
      DK,
      "",
      "",
    ),
    poster(
      [
        [205, 120],
        [300, 150],
        [400, 120],
        [400, 260],
        [190, 260],
      ],
      TU,
      "",
      "",
    ),
    poster(
      [
        [-20, 150],
        [40, 140],
        [150, 185],
        [190, 260],
        [-20, 260],
      ],
      LA,
      "",
      "",
    ),
    g(4, 157, 0, `<g transform="scale(.56)">${saud(7)}</g>`),
    g(
      316,
      108,
      4,
      path(
        [
          [-44, -46],
          [44, -50],
          [50, 46],
          [-40, 50],
        ],
        OR,
      ) + t(0, 21, "هو", 76, WH, "R"),
    ),
    g(
      146,
      112,
      -3,
      path(
        [
          [-130, -50],
          [126, -46],
          [124, 50],
          [-134, 46],
        ],
        WH,
      ) + t(0, 16, "لبيرتو", 112, PU),
    ),
    g(
      290,
      193,
      2,
      path(
        [
          [-70, -40],
          [76, -44],
          [78, 50],
          [-76, 46],
        ],
        BK,
      ) + t(0, 15, "نيات", 94, TU, "R"),
    ),
    // The next word waits beneath the lifted edge of «التشيكر».
    poster(
      [
        [-20, 266],
        [392, 250],
        [392, 362],
        [-20, 380],
      ],
      OR,
    ),
    turn(50, 330, -4, t(0, 8, "المنتور", 33, BK)),
    poster(
      [
        [104, 262],
        [400, 244],
        [400, 360],
        [112, 372],
        [100, 330],
      ],
      BK,
    ),
    g(254, 326, -3, t(0, 8, "التشيكر", 76, WH)),
    turn(106, 318, -93, flap(104, 90, 24, -4)),
    chip(306, 262, -3, SECTION.words, 112, TU, BK, 16),
    poster(
      [
        [176, 640],
        [400, 640],
        [400, 790],
        [170, 790],
      ],
      WH,
      rawPhoto("posters", 160, 612, 270, 225),
    ),
    poster(
      [
        [-20, 640],
        [184, 640],
        [190, 790],
        [-20, 790],
      ],
      DK,
      turn(40, 738, -12, gamepad(0.4)) +
        t(128, 739, "الاستراحة", 28, WH) +
        t(128, 758, "للعب والسوالف.", 14, WH, "P"),
    ),
    poster(
      [
        [-20, 590],
        [186, 590],
        [190, 690],
        [150, 698],
        [60, 702],
        [-20, 708],
      ],
      TU,
      t(122, 632, "عادي", 43, BK) + t(88, 679, "ولا مو عادي؟", 26, PU),
    ),
    turn(22, 700, -4, flap(50, 40, 14)),
    poster(
      [
        [190, 590],
        [400, 590],
        [400, 700],
        [330, 706],
        [262, 694],
        [186, 700],
      ],
      OR,
      t(281, 678, SECTION.serb, 31, BK) +
        [0, 1, 2, 3, 4].map((i) => bird(216 + i * 31, 634 + (i % 2) * -8, 0.7, WH)).join(""),
    ),
    turn(338, 700, 5, flap(60, 42, 20)),
    chip(262, 741, -2, "مشاريع الدفعة 5", 138, WH, BK, 16),
    poster(
      [
        [180, 366],
        [400, 356],
        [400, 480],
        [180, 480],
      ],
      TU,
      "",
      "",
    ),
    turn(292, 398, 4, t(0, 8, "الصومعة", 42, BK)),
    poster(
      [
        [-20, 380],
        [110, 378],
        [200, 374],
        [240, 410],
        [316, 442],
        [400, 462],
        [400, 590],
        [250, 600],
        [120, 590],
        [-20, 602],
      ],
      LA,
      rawPhoto("night", -60, 340, 470, 287),
    ),
    turn(296, 436, 23, flap(186, 120, 62, -10)),
    turn(30, 388, -6, flap(64, 48, 20)),
    chip(92, 575, -2, "طلعت 2 ونص بالليل", 152, WH, BK, 15),
    poster(
      [
        [-20, 768],
        [120, 764],
        [260, 770],
        [400, 765],
        [400, 860],
        [-20, 860],
      ],
      BK,
    ),
    t(186, 796, "شق من الطرف المرفوع", 18, WH, "P"),
  ].join("");
})();

interface Poster extends Spot {
  target: Target;
  /** What shows through while the poster tears. */
  under: string;
}
const rect = (x: number, y: number, w: number, h: number): Shape => [
  [x, y + 4],
  [x + w / 2, y - 3],
  [x + w, y + 3],
  [x + w + 3, y + h / 2],
  [x + w - 2, y + h],
  [x + w / 2, y + h + 4],
  [x + 2, y + h - 2],
  [x - 3, y + h / 2],
];
const POSTERS: Poster[] = [
  {
    x: 104,
    y: 254,
    w: 268,
    h: 112,
    label: "التشيكر",
    target: wordTarget("التشيكر"),
    under: hole(rect(110, 258, 275, 104), PU, t(244, 322, "«التشيكر مو راضي عني»", 30, WH)),
  },
  {
    x: 0,
    y: 268,
    w: 98,
    h: 106,
    label: "المنتور",
    target: wordTarget("المنتور"),
    under: hole(rect(-14, 270, 112, 100), LA, t(46, 328, "Mentor", 24, PU, "P")),
  },
  {
    x: 0,
    y: 376,
    w: 372,
    h: 212,
    label: "طلعت 2 ونص بالليل",
    target: photoTarget("night"),
    // The same night in its own colors, below the strip of «الصومعة».
    under: hole(
      [
        [-14, 382],
        [196, 378],
        [214, 450],
        [300, 490],
        [386, 506],
        [386, 592],
        [200, 598],
        [-14, 594],
      ],
      BK,
      colorPhoto("night", -10, 340, 392, 304),
    ),
  },
  {
    // After the night poster: its corner lies over this one, so it takes the touch there.
    x: 200,
    y: 372,
    w: 172,
    h: 124,
    label: "الصومعة",
    target: { kind: "place", id: "silo" },
    under: hole(
      rect(192, 368, 196, 138),
      TU,
      t(284, 404, "الصومعة", 40, BK) + scaled(284, 438, 0.27, tables()),
    ),
  },
  {
    x: 0,
    y: 592,
    w: 186,
    h: 104,
    label: SECTION.cards,
    target: { kind: "card", index: 0 },
    under: hole(rect(-14, 594, 200, 104), PU, t(92, 660, "مو عادي", 52, OR)),
  },
  {
    x: 190,
    y: 592,
    w: 182,
    h: 104,
    label: SECTION.serb,
    target: { kind: "serb" },
    under: hole(
      rect(192, 594, 196, 104),
      LA,
      [0, 1, 2, 3, 4, 5, 6]
        .map((i) => bird(212 + i * 25, 654 + ((i * 17) % 30) - 15, 0.8, PU))
        .join(""),
    ),
  },
  {
    x: 0,
    y: 704,
    w: 184,
    h: 60,
    label: "الاستراحة",
    target: { kind: "place", id: "rest" },
    under: hole(rect(-14, 700, 200, 68), TU, turn(92, 732, -8, gamepad(0.55))),
  },
  {
    x: 190,
    y: 704,
    w: 182,
    h: 60,
    label: "مشاريع الدفعة 5",
    target: photoTarget("posters"),
    under: hole(rect(190, 700, 198, 68), LA, rawPhoto("cake", 180, 696, 240, 78)),
  },
];
const FLAPS = POSTERS.map(({ w }) => flap(w * 0.96, w * 0.6, 100, w * 0.08));

/** «هولبيرتونيات»: posters over posters. Pull one down, or tap it, and it tears open. */
export function HolbertonyatApp() {
  const stage = useRef<HTMLDivElement>(null);
  const [torn, setTorn] = useState<{ i: number; p: number } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const drag = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null);
  const stop = useRef<() => void>(() => {});
  const run = (i: number, from: number, to: number) => {
    stop.current();
    stop.current = tween(
      from,
      to,
      420 * Math.abs(to - from) + 60,
      (p) => setTorn({ i, p }),
      () => {
        if (to === 1) setOpen(i);
        else setTorn(null);
      },
    );
  };
  const active = torn && POSTERS[torn.i];
  const edge = active && torn ? active.y - 8 + torn.p * (active.h + 20) : 0;
  const shown = open === null ? undefined : POSTERS[open];
  const release = () => {
    const held = drag.current;
    if (!held) return;
    if (!held.moved) drag.current = null;
    else if (torn) run(torn.i, torn.p, torn.p > 0.3 ? 1 : 0);
  };
  return (
    <YatScreen
      testId="holbertonyat-app"
      stageRef={stage}
      sheet={
        shown && (
          <Sheet
            target={shown.target}
            from={`${(shown.y / 826) * 100}% ${((372 - shown.x - shown.w) / 372) * 100}% ${((826 - shown.y - shown.h) / 826) * 100}% ${(shown.x / 372) * 100}%`}
            closeLabel="رجّعها مكانها"
            onClose={() => {
              const i = open ?? 0;
              setOpen(null);
              run(i, 1, 0);
            }}
          />
        )
      }
    >
      <Art html={BOARD} />
      {active && torn && (
        <svg viewBox="0 0 372 826" className="yat-art" aria-hidden="true">
          <clipPath id="yat-tear-line">
            <rect x="-20" y="0" width="412" height={edge} />
          </clipPath>
          <g clipPath="url(#yat-tear-line)" dangerouslySetInnerHTML={{ __html: active.under }} />
          <g
            transform={`translate(${active.x + active.w / 2},${edge}) scale(1,${Math.min(1.5, 0.25 + (torn.p * active.h) / 110) * (1 - torn.p * 0.25)})`}
            dangerouslySetInnerHTML={{ __html: FLAPS[torn.i] ?? "" }}
          />
        </svg>
      )}
      <div
        className="absolute inset-0"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          const spot = (event.target as Element).closest<HTMLElement>("[data-poster]");
          drag.current = spot
            ? {
                i: Number(spot.dataset["poster"]),
                x: event.clientX,
                y: event.clientY,
                moved: false,
              }
            : null;
        }}
        onPointerMove={(event) => {
          const held = drag.current;
          if (!held || !event.buttons) return;
          const k = boardScale(stage.current);
          // Any direction tears: people pull a lifted corner whichever way it points.
          const pull = Math.hypot(event.clientX - held.x, event.clientY - held.y) * k;
          if (!held.moved && pull < 8) return;
          if (!held.moved) {
            held.moved = true;
            stop.current();
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
          const height = POSTERS[held.i]?.h ?? 100;
          setTorn({ i: held.i, p: Math.max(0, Math.min(1, pull / Math.max(height, 110))) });
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(event) => {
          // The click that ends a drag is not a tap.
          if (drag.current?.moved) event.stopPropagation();
          drag.current = null;
        }}
      >
        {POSTERS.map((spot, i) => (
          <div key={spot.label} data-poster={i}>
            <Hit spot={spot} onClick={() => run(i, 0, 1)} />
          </div>
        ))}
      </div>
    </YatScreen>
  );
}
