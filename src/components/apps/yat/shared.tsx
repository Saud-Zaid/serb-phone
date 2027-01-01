import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import {
  CARDS,
  CARDS_END,
  LINKS,
  PHOTOS,
  PLACES,
  SERB_END,
  SERB_STORY,
  WORDS,
  type PlaceId,
  type YatPhotoId,
} from "@/data/holbertonyat";
import { usePhoneBack } from "@/lib/phoneBack";
import { haptic, prefersReducedMotion } from "@/lib/phoneSettings";
import { BK, COLOR, LA, OR, PU, TU, WH, gamepad, reseed, tables, torn } from "./paper";
import "./yat.css";

/** Everything a board can open. All three apps open the same sheets. */
export type Target =
  | { kind: "word"; index: number }
  | { kind: "card"; index: number }
  | { kind: "serb" }
  | { kind: "place"; id: PlaceId }
  | { kind: "photo"; index: number };
export const wordTarget = (word: string): Target => ({
  kind: "word",
  index: WORDS.findIndex((item) => item.word === word),
});
export const photoTarget = (id: YatPhotoId): Target => ({
  kind: "photo",
  index: PHOTOS.findIndex((item) => item.id === id),
});
export const cardTarget = (text: string): Target => ({
  kind: "card",
  index: CARDS.findIndex((item) => item.text === text),
});
/** The name of a piece in `LINKS`. */
const keyOf = (target: Target): string => {
  switch (target.kind) {
    case "word":
      return `word:${WORDS[target.index]?.word}`;
    case "card":
      return `card:${CARDS[target.index]?.text}`;
    case "photo":
      return `photo:${PHOTOS[target.index]?.id}`;
    case "place":
      return `place:${target.id}`;
    default:
      return "serb";
  }
};
export const fromKey = (key: string): Target => {
  const name = key.slice(key.indexOf(":") + 1);
  if (key.startsWith("word:")) return wordTarget(name);
  if (key.startsWith("card:")) return cardTarget(name);
  if (key.startsWith("photo:")) return photoTarget(name as YatPhotoId);
  if (key.startsWith("place:")) return { kind: "place", id: name as PlaceId };
  return { kind: "serb" };
};
export const SECTION = { words: "وش يقولون؟", cards: "عادي ولا مو عادي؟", serb: "كيف طلع سرب؟" };

/** Static artwork from `paper.ts`, placed on the board. */
export function Art({
  html,
  viewBox = "0 0 372 826",
  className = "yat-art",
  style,
}: {
  html: string;
  viewBox?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      style={style}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
/** A torn black strip, so the clock and battery stay readable over any paper. */
const STATUS_STRIP = (() => {
  reseed(99);
  return torn(
    [
      [-20, -20],
      [392, -20],
      [392, 45],
      [200, 48],
      [-20, 44],
    ],
    BK,
    3,
  );
})();
export function YatScreen({
  testId,
  children,
  sheet,
  stageRef,
}: {
  testId: string;
  children: ReactNode;
  sheet?: ReactNode;
  stageRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div dir="rtl" data-testid={testId} className="yat-app">
      <h1 className="sr-only">هولبيرتونيات</h1>
      <div className="yat-stage" ref={stageRef}>
        {children}
      </div>
      <Art html={STATUS_STRIP} viewBox="0 0 372 56" className="yat-status" />
      {sheet}
      <div className="yat-grain" />
    </div>
  );
}
export interface Spot {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}
/** The tappable area over a drawn piece. */
export function Hit({ spot, onClick }: { spot: Spot; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={spot.label}
      className="yat-hit"
      style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h }}
      onClick={() => {
        haptic(6);
        onClick();
      }}
    />
  );
}
/** Screen pixels to board units: the phone itself is scaled to the visitor's screen. */
export const boardScale = (stage: HTMLElement | null) =>
  372 / (stage?.getBoundingClientRect().width || 372);

/** Runs `step` from one value to another; jumps when motion is reduced. Returns a cancel. */
export function tween(
  from: number,
  to: number,
  ms: number,
  step: (v: number) => void,
  done?: () => void,
) {
  if (prefersReducedMotion()) {
    step(to);
    done?.();
    return () => {};
  }
  let start = 0;
  let frame = requestAnimationFrame(function tick(now) {
    start ||= now;
    const k = Math.min(1, (now - start) / ms);
    step(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1) frame = requestAnimationFrame(tick);
    else done?.();
  });
  return () => cancelAnimationFrame(frame);
}

/* ───────── Scraps of text ───────── */
interface StripProps {
  children: ReactNode;
  bg: string;
  fg: string;
  size: number;
  rotate?: number;
  display?: boolean;
  onClick?: () => void;
  pressed?: boolean;
}
export function Strip({
  children,
  bg,
  fg,
  size,
  rotate = 0,
  display,
  onClick,
  pressed,
}: StripProps) {
  const inner = (
    <span
      className={display ? "L" : "P"}
      style={{ background: bg, color: fg, fontSize: size, lineHeight: display ? 1.15 : 1.45 }}
    >
      {children}
    </span>
  );
  const style = { rotate: `${rotate}deg` };
  if (!onClick)
    return (
      <div className="yat-strip" style={style}>
        {inner}
      </div>
    );
  return (
    <button
      type="button"
      className="yat-strip"
      style={style}
      aria-pressed={pressed}
      onClick={() => {
        haptic(6);
        onClick();
      }}
    >
      {inner}
    </button>
  );
}
/** Display letters shrink with the length of the text, so a long word never leaves the paper. */
const fit = (text: string, max: number) =>
  Math.min(max, Math.round(520 / Math.max(5, text.length)));
const Kicker = ({ children }: { children: ReactNode }) => (
  <Strip bg={TU} fg={BK} size={17} rotate={-2}>
    {children}
  </Strip>
);
const Body = ({ children }: { children: ReactNode }) => (
  <p className="P text-[20px] leading-[1.7] text-balance">{children}</p>
);

/* ───────── Sheets ───────── */
interface Linked {
  /** The scrap that leads to another piece. */
  link: ReactNode;
}
function WordSheet({ index, go, link }: Linked & { index: number; go: (index: number) => void }) {
  const item = WORDS[index] ?? WORDS[0]!;
  return (
    <>
      <Kicker>{SECTION.words}</Kicker>
      <Strip bg={BK} fg={WH} size={fit(item.word, 84)} rotate={-3} display>
        {item.word}
      </Strip>
      {item.latin && (
        <p dir="ltr" className="text-[26px] leading-none font-bold text-[var(--yat-purple)]">
          {item.latin}
        </p>
      )}
      <Strip bg={PU} fg={WH} size={25} rotate={-1.5} display>
        «{item.heard}»
      </Strip>
      <Body>{item.meaning}</Body>
      {link}
      <div className="mt-2 flex flex-wrap justify-center gap-x-2 gap-y-2.5">
        {WORDS.map(({ word }, i) => (
          <Strip
            key={word}
            bg={i === index ? OR : "#fff"}
            fg={BK}
            size={20}
            rotate={i % 2 ? 1.5 : -1.5}
            display
            pressed={i === index}
            onClick={() => go(i)}
          >
            {word}
          </Strip>
        ))}
      </div>
    </>
  );
}
function CardSheet({
  index,
  guess,
  onGuess,
  link,
}: Linked & {
  index: number;
  guess: boolean | null;
  onGuess: (normal: boolean) => void;
}) {
  const card = CARDS[index];
  if (!card)
    return (
      <div className="m-auto flex flex-col items-center gap-6">
        <Strip bg={BK} fg={WH} size={40} rotate={-3} display>
          {CARDS_END.title}
        </Strip>
        <Body>{CARDS_END.text}</Body>
      </div>
    );
  return (
    <>
      <Kicker>{SECTION.cards}</Kicker>
      <p className="P text-[16px] text-[var(--yat-purple)]">
        {index + 1} من {CARDS.length}
      </p>
      <div data-testid="yat-card" className="flex flex-1 flex-col items-center justify-center">
        <Strip bg={BK} fg={WH} size={38} rotate={-2} display>
          {card.text}
        </Strip>
      </div>
      {guess === null ? (
        <div className="flex gap-4 pt-4 pb-6">
          <Strip bg={TU} fg={BK} size={40} rotate={-3} display onClick={() => onGuess(true)}>
            عادي
          </Strip>
          <Strip bg={OR} fg={BK} size={40} rotate={2} display onClick={() => onGuess(false)}>
            مو عادي
          </Strip>
        </div>
      ) : (
        <>
          <div role="status" className="yat-answer" style={{ background: card.normal ? TU : OR }}>
            <p className="L text-[76px] leading-[1.25]">{card.normal ? "عادي" : "مو عادي"}</p>
            <p className="P text-[20px] leading-relaxed text-balance">{card.why}</p>
          </div>
          {link}
        </>
      )}
    </>
  );
}
export function SerbLines() {
  return (
    <ol className="flex flex-col items-stretch gap-3 text-start">
      {SERB_STORY.map((line, i) => (
        <li key={line}>
          <Strip bg={i % 2 ? "#E7DDFF" : "#fff"} fg={BK} size={17} rotate={i % 2 ? 1 : -1}>
            <span className="flex items-center gap-3">
              <b className="text-[34px] leading-none text-[var(--yat-purple)]">{i + 1}</b>
              <span>{line}</span>
            </span>
          </Strip>
        </li>
      ))}
    </ol>
  );
}
const PLACE_ART: Record<PlaceId, { html: string; viewBox: string }> = {
  silo: { html: tables(), viewBox: "-190 -85 380 335" },
  rest: { html: gamepad(), viewBox: "-110 -65 220 140" },
};
/** The scene already shows the place above its text, so `plain` leaves the drawing out. */
function PlaceSheet({ id, plain, link }: Linked & { id: PlaceId; plain: boolean }) {
  return (
    <>
      <Strip bg={PU} fg={WH} size={68} rotate={-3} display>
        {PLACES[id].name}
      </Strip>
      {!plain && (
        <Art {...PLACE_ART[id]} className="w-full max-w-[310px] shrink-0 overflow-visible" />
      )}
      <Body>{PLACES[id].text}</Body>
      {link}
    </>
  );
}
function PhotoSheet({ index, link }: Linked & { index: number }) {
  const { id, caption, line } = PHOTOS[index] ?? PHOTOS[0];
  return (
    <div className="m-auto flex flex-col items-center gap-4">
      <img
        src={COLOR[id]}
        alt={caption}
        draggable={false}
        className="max-h-[430px] -rotate-1 border-[7px] border-white object-contain shadow-lg"
      />
      <div className="-mt-8">
        <Strip bg={OR} fg={BK} size={20} rotate={-2}>
          {caption}
        </Strip>
      </div>
      <Body>{line}</Body>
      {link}
    </div>
  );
}
const PAPER_EDGE =
  "M0 2L5 1L11 2.200L18 .8L26 2L35 .6L44 1.800L53 .7L63 2L72 .9L81 2.100L90 .8L100 1.800V100H0Z";

/** One sheet for every kind of content. `motion` is how the app brings it in. */
export function Sheet({
  target: first,
  motion,
  from,
  closeLabel,
  onClose,
}: {
  target: Target;
  motion: "tear" | "fold" | "rise";
  /** CSS inset the tear grows from. */
  from?: string;
  closeLabel: string;
  onClose: () => void;
}) {
  const [target, setTarget] = useState(first);
  const index = "index" in target ? target.index : 0;
  const [guess, setGuess] = useState<boolean | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  usePhoneBack(onClose);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [target]);
  const go = (next: number) => {
    setGuess(null);
    if ("index" in target) setTarget({ ...target, index: next });
  };
  const way = LINKS[keyOf(target)];
  const link = way && (
    <div className="my-1">
      <Strip
        bg={LA}
        fg={BK}
        size={18}
        rotate={1.5}
        onClick={() => {
          const to = fromKey(way.to);
          setTarget(to);
          // A card reached this way is the answer to the scrap, so it opens already answered.
          setGuess(to.kind === "card" ? (CARDS[to.index]?.normal ?? null) : null);
        }}
      >
        {way.label} <span aria-hidden="true">←</span>
      </Strip>
    </div>
  );
  const next = (() => {
    switch (target.kind) {
      case "word":
        return { label: "اللي بعدها", go: () => go((index + 1) % WORDS.length) };
      case "photo":
        return { label: "اللي بعدها", go: () => go((index + 1) % PHOTOS.length) };
      case "card":
        if (index >= CARDS.length) return { label: "من أول", go: () => go(0) };
        if (guess === null) return null;
        return {
          label: index < CARDS.length - 1 ? "اللي بعدها" : "خلصنا",
          go: () => go(index + 1),
        };
      default:
        return null;
    }
  })();
  return (
    <div
      role="dialog"
      data-testid="yat-sheet"
      className={`yat-sheet yat-in-${motion}`}
      style={{ "--yat-from": from ?? "40%" } as CSSProperties}
    >
      <div className="yat-sheet-body">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="yat-sheet-paper"
          aria-hidden="true"
        >
          <path d={PAPER_EDGE} fill={WH} />
        </svg>
        <div className="yat-sheet-scroll" ref={scroll}>
          {target.kind === "word" && <WordSheet index={index} go={go} link={link} />}
          {target.kind === "card" && (
            <CardSheet index={index} guess={guess} onGuess={setGuess} link={link} />
          )}
          {target.kind === "serb" && (
            <>
              <Strip bg={TU} fg={BK} size={42} rotate={-2} display>
                {SECTION.serb}
              </Strip>
              <SerbLines />
              <Body>{SERB_END}</Body>
              {link}
            </>
          )}
          {target.kind === "place" && (
            <PlaceSheet id={target.id} plain={motion === "rise" && target === first} link={link} />
          )}
          {target.kind === "photo" && <PhotoSheet index={index} link={link} />}
        </div>
      </div>
      <div className="yat-sheet-bar">
        {next && (
          <Strip bg={OR} fg={BK} size={19} rotate={-1} onClick={next.go}>
            {next.label}
          </Strip>
        )}
        <Strip bg={BK} fg={WH} size={19} rotate={1} onClick={onClose}>
          {closeLabel}
        </Strip>
      </div>
    </div>
  );
}
