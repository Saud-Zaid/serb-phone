import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/phoneSettings";
import {
  Art,
  Hit,
  SECTION,
  Sheet,
  YatScreen,
  boardScale,
  photoTarget,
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
  move,
  path,
  photo,
  rawPhoto,
  reseed,
  saud,
  scaled,
  t,
  tables,
  torn,
  type Shape,
} from "./paper";

/** Thick card: a darker edge below the piece, and a lifted corner when it opens. */
const slab = (p: Shape, fill: string, edge: string, corner?: number, size = 12, under = OR) =>
  path(move(p, 3, 4), edge) +
  (corner === undefined ? path(p, fill) : ear(p, corner, fill, size, under));
const strut = (x: number, top: number, bottom: number) =>
  `<path d="M${x - 5} ${top}h10V${bottom}h-10Z" fill="${LA}"/><path d="M${x} ${top}h5V${bottom}h-5Z" fill="#a996da"/>`;
/** A cut-open paper room: back wall, folded sides, floor. */
function room(wall: string, side: string, floor: string, w: number, h: number) {
  const a = w / 2;
  const b = a - 34;
  const top = -h / 2;
  const low = h / 2;
  return (
    path(
      [
        [-b, top],
        [b, top],
        [a, top + 34],
        [a, low],
        [-a, low],
        [-a, top + 34],
      ],
      WH,
      `stroke="${WH}" stroke-width="11" stroke-linejoin="round"`,
    ) +
    path(
      [
        [-b, top],
        [b, top],
        [b, -8],
        [-b, -8],
      ],
      wall,
    ) +
    path(
      [
        [-b, top],
        [-a, top + 34],
        [-a, low],
        [-b, -8],
      ],
      side,
    ) +
    path(
      [
        [b, top],
        [a, top + 34],
        [a, low],
        [b, -8],
      ],
      side,
    ) +
    path(
      [
        [-b, -8],
        [b, -8],
        [a, low],
        [-a, low],
      ],
      floor,
    )
  );
}

interface Layer {
  /** Distance from the eye. Nearer layers move more. */
  z: number;
  art: string;
  spots?: (Spot & { target: Target })[];
}
const NIGHT: Shape = (
  [
    [0, 446],
    [110, 362],
    [330, 300],
    [500, 246],
    [640, 196],
    [795, 150],
    [870, 156],
    [1000, 118],
    [1300, 28],
    [1300, 794],
    [0, 794],
  ] as Shape
).map(([x, y]) => [x * 0.62, y * 0.62]);
const LAYERS: Layer[] = (() => {
  reseed(7);
  return [
    {
      z: 3200,
      art:
        path(
          [
            [-300, -300],
            [700, -300],
            [700, 1200],
            [-300, 1200],
          ],
          DK,
        ) +
        Array.from(
          { length: 40 },
          (_, i) =>
            `<circle cx="${(i * 97) % 372}" cy="${(i * 53) % 330}" r="${0.7 + (i % 4) * 0.35}" fill="${LA}"/>`,
        ).join(""),
    },
    {
      z: 2700,
      art: torn(
        [
          [-300, -300],
          [700, -300],
          [700, 300],
          [420, 60],
          [372, 90],
          [250, 26],
          [120, 50],
          [30, 30],
          [-16, 170],
          [-300, 300],
        ],
        PU,
      ),
    },
    {
      z: 1560,
      art:
        strut(318, 150, 330) +
        strut(236, 160, 330) +
        strut(120, 160, 352) +
        g(
          184,
          125,
          2,
          slab(
            [
              [-112, -55],
              [106, -60],
              [112, 56],
              [-108, 60],
            ],
            WH,
            "#cfc4ea",
          ) + t(-1, 18, "لبيرتو", 104, PU),
        ) +
        g(
          326,
          122,
          -4,
          slab(
            [
              [-40, -54],
              [40, -58],
              [44, 52],
              [-38, 58],
            ],
            OR,
            "#b93c18",
          ) + t(0, 18, "هو", 76, WH, "R"),
        ),
    },
    {
      z: 1480,
      art:
        strut(50, 300, 392) +
        strut(150, 300, 356) +
        g(
          100,
          245,
          -7,
          slab(
            [
              [-92, -54],
              [84, -60],
              [92, 54],
              [-86, 60],
            ],
            TU,
            "#1f9f94",
          ) + t(-2, 18, "نيات", 116, BK, "R"),
        ),
    },
    { z: 1400, art: g(-272, 196, 0, photo("night", NIGHT, 0, 0, 806, 492)) },
    {
      z: 1365,
      art:
        g(
          306,
          543,
          2,
          path(
            [
              [-58, -76],
              [60, -80],
              [58, 82],
              [-60, 78],
            ],
            WH,
            `stroke="${WH}" stroke-width="9"`,
          ) +
            clipped(
              [
                [-58, -76],
                [60, -80],
                [58, 82],
                [-60, 78],
              ],
              rawPhoto("posters", -136, -112, 300, 250),
            ),
        ) +
        g(
          311,
          597,
          -2,
          slab(box(118, 28, 3), OR, "#b93c18", 3, 11, TU) +
            t(5, 5, "مشاريع الدفعة 5", 14.5, BK, "P"),
        ) +
        chip(72, 376, -12, "طلعت 2 ونص بالليل", 136, WH, BK, 14),
      spots: [
        {
          x: 246,
          y: 466,
          w: 126,
          h: 148,
          label: "مشاريع الدفعة 5",
          target: photoTarget("posters"),
        },
        { x: 2, y: 352, w: 140, h: 46, label: "طلعت 2 ونص بالليل", target: photoTarget("night") },
      ],
    },
    {
      z: 1290,
      art:
        g(
          270,
          436,
          -4,
          slab(
            [
              [-94, -42],
              [97, -48],
              [95, 42],
              [-98, 46],
            ],
            BK,
            "#6B47CF",
            0,
            24,
          ) + t(6, 18, "التشيكر", 66, WH),
        ) + chip(308, 392, -4, SECTION.words, 104, TU, BK, 16),
      spots: [{ x: 174, y: 376, w: 196, h: 108, label: "التشيكر", target: wordTarget("التشيكر") }],
    },
    {
      z: 1180,
      art:
        path(
          [
            [190, 512],
            [199, 512],
            [200, 668],
            [189, 668],
          ],
          WH,
        ) +
        g(
          184,
          583,
          3,
          slab(
            [
              [-62, -20],
              [62, -22],
              [60, 22],
              [-60, 22],
              [-82, 1],
            ],
            OR,
            "#b93c18",
            2,
            12,
            TU,
          ) + t(-7, 9, "ولا مو عادي؟", 24, BK),
        ) +
        g(
          206,
          527,
          -4,
          slab(
            [
              [-50, -22],
              [40, -24],
              [62, -2],
              [42, 22],
              [-48, 22],
            ],
            TU,
            "#1f9f94",
            4,
            13,
          ) + t(0, 3, "عادي", 31, BK),
        ) +
        [
          [222, 268, TU],
          [258, 240, LA],
          [296, 262, OR],
          [306, 216, WH],
          [345, 238, TU],
        ]
          .map(([x, y, fill]) => bird(Number(x), Number(y), 1.15, String(fill)))
          .join("") +
        g(284, 313, -9, slab(box(164, 40, 4), WH, "#cfc4ea", 3) + t(7, 9, SECTION.serb, 27, PU)),
      spots: [
        {
          x: 104,
          y: 500,
          w: 166,
          h: 108,
          label: SECTION.cards,
          target: { kind: "card", index: 0 },
        },
        { x: 200, y: 206, w: 172, h: 134, label: SECTION.serb, target: { kind: "serb" } },
      ],
    },
    { z: 1120, art: g(-29, 408, 0, `<g transform="scale(.6)">${saud(7)}</g>`) },
    {
      z: 1060,
      art: torn(
        [
          [-200, 640],
          [-40, 628],
          [60, 612],
          [190, 634],
          [300, 618],
          [420, 630],
          [600, 610],
          [600, 1100],
          [-200, 1100],
        ],
        TU,
      ),
    },
    {
      z: 900,
      art:
        g(
          88,
          698,
          -1,
          `<g transform="scale(.5)">${room("#39CFC2", "#1fa79b", "#F6D9CC", 310, 250)}${g(0, 20, -10, gamepad(1.25))}</g>`,
        ) +
        g(86, 781, -2, slab(box(132, 38, 4), BK, "#6B47CF", 3, 15) + t(4, 12, "الاستراحة", 33, WH)),
      spots: [
        { x: 8, y: 632, w: 158, h: 170, label: "الاستراحة", target: { kind: "place", id: "rest" } },
      ],
    },
    {
      z: 880,
      art:
        g(
          270,
          691,
          1,
          `<g transform="scale(.53)">${room("#6B47CF", DK, LA, 348, 262)}${scaled(0, -16, 0.76, tables())}</g>`,
        ) +
        g(272, 781, 2, slab(box(150, 38, 4), PU, "#25115f", 3, 15) + t(4, 12, "الصومعة", 36, WH)),
      spots: [
        { x: 176, y: 620, w: 190, h: 184, label: "الصومعة", target: { kind: "place", id: "silo" } },
      ],
    },
  ];
})();

const CENTRE = { x: 186, y: 413 };
/** Where an opened piece stands: the strip of scene left above its text. */
const STAGE_POINT = { x: 186, y: 158 };
/** How much of the way to a piece the camera travels. */
const CLOSER = 0.36;
const SWAY = 26000;
const FLY_MS = 620;
interface Camera {
  x: number;
  y: number;
  z: number;
}
const REST: Camera = { x: 0, y: 0, z: 0 };
/** The camera that brings a point of one layer to `STAGE_POINT`, partway closer. */
function aim(spot: Spot, depth: number): Camera {
  const z = depth * CLOSER;
  const to = (point: number, centre: number, screen: number) =>
    (point - centre) * depth - (screen - centre) * (depth - z);
  return {
    x: to(spot.x + spot.w / 2, CENTRE.x, STAGE_POINT.x),
    y: to(spot.y + spot.h / 2, CENTRE.y, STAGE_POINT.y),
    z,
  };
}
const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** «مسرح ورق»: one paper scene with depth. It shifts with the hand; a tap flies to a piece. */
export function SceneApp() {
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const [open, setOpen] = useState<Target | null>(null);
  const flying = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const away = useRef(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  /** Written straight to the layers: parallax must not re-render the artwork. */
  const look = useCallback((camera: Camera, ms: number) => {
    LAYERS.forEach(({ z }, i) => {
      const element = layers.current[i];
      if (!element) return;
      const gap = Math.max(60, z - camera.z);
      const k = z / gap;
      const x = CENTRE.x * (1 - k) - camera.x / gap;
      const y = CENTRE.y * (1 - k) - camera.y / gap;
      element.style.transition = ms
        ? `transform ${ms}ms cubic-bezier(0.3, 0.7, 0.2, 1), opacity ${ms / 2}ms`
        : "none";
      // Flying in passes the nearer pieces; they must not stand in front of the one chosen.
      element.style.opacity = camera.z > 0 && z < camera.z / CLOSER - 250 ? "0" : "1";
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${k.toFixed(4)})`;
    });
  }, []);
  useEffect(() => {
    // Opening with a small sway shows at once that the scene has depth.
    look({ ...REST, x: SWAY }, 0);
    const settle = setTimeout(() => look(REST, 1100), 60);
    const tilt = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || away.current || drag.current || prefersReducedMotion()) return;
      look({ ...REST, x: -clamp(event.gamma / 28) * SWAY }, 120);
    };
    window.addEventListener("deviceorientation", tilt);
    return () => {
      clearTimeout(settle);
      clearTimeout(flying.current);
      window.removeEventListener("deviceorientation", tilt);
    };
  }, [look]);
  const visit = (spot: Spot & { target: Target }, depth: number) => {
    if (away.current) return;
    away.current = true;
    look(aim(spot, depth), FLY_MS);
    flying.current = setTimeout(
      () => setOpen(spot.target),
      prefersReducedMotion() ? 0 : FLY_MS - 160,
    );
  };
  const release = () => {
    if (drag.current?.moved) look(REST, 500);
    else drag.current = null;
  };
  return (
    <YatScreen
      testId="yat-scene-app"
      stageRef={stage}
      sheet={
        open && (
          <Sheet
            target={open}
            motion="rise"
            closeLabel="ارجع للمشهد"
            onClose={() => {
              setOpen(null);
              away.current = false;
              look(REST, FLY_MS);
            }}
          />
        )
      }
    >
      <div
        className="absolute inset-0"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          drag.current = away.current ? null : { x: event.clientX, moved: false };
        }}
        onPointerMove={(event) => {
          const held = drag.current;
          if (!held || !event.buttons) return;
          const dx = (event.clientX - held.x) * boardScale(stage.current);
          if (!held.moved && Math.abs(dx) < 8) return;
          if (!held.moved) event.currentTarget.setPointerCapture?.(event.pointerId);
          held.moved = true;
          look({ ...REST, x: -clamp(dx / 150) * SWAY }, 0);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(event) => {
          if (drag.current?.moved) event.stopPropagation();
          drag.current = null;
        }}
      >
        {LAYERS.map(({ z, art, spots }, i) => (
          <div
            key={z}
            ref={(element) => {
              layers.current[i] = element;
            }}
            className="pointer-events-none absolute inset-0 [&>button]:pointer-events-auto"
            style={{ transformOrigin: "0 0" }}
          >
            <Art html={art} />
            {spots?.map((spot) => (
              <Hit key={spot.label} spot={spot} onClick={() => visit(spot, z)} />
            ))}
          </div>
        ))}
      </div>
    </YatScreen>
  );
}
