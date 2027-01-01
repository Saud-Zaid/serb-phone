import { useRef, useState } from "react";
import { CARDS, WORDS, type HeardWord } from "@/data/holbertonyat";
import { AppScreen, Tap } from "@/components/apps/system/kit";

const TABS = [
  { id: "words", label: "وش يقولون؟" },
  { id: "cards", label: "عادي ولا مو عادي؟" },
] as const;
type Tab = (typeof TABS)[number]["id"];
/** How far a card is dragged before letting go counts as an answer. */
const SWIPE = 80;

function Word({ word, latin, heard, meaning }: HeardWord) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <Tap
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="yat-bubble flex w-full flex-col items-stretch gap-0.5 rounded-[20px] px-4 py-3 text-right whitespace-normal"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-[23px] leading-tight font-extrabold">{word}</span>
          {latin && (
            <span dir="ltr" className="text-[14px] font-semibold text-[var(--yat-soft)]">
              {latin}
            </span>
          )}
        </span>
        <span className="text-[16px] leading-relaxed font-normal text-[var(--yat-soft)]">
          «{heard}»
        </span>
      </Tap>
      {open && (
        <p className="yat-reply mt-1.5 ms-9 rounded-[20px] px-4 py-3 text-[17px] leading-relaxed font-semibold">
          {meaning}
        </p>
      )}
    </li>
  );
}

function Cards() {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<boolean | null>(null);
  const [drag, setDrag] = useState(0);
  const from = useRef<number | null>(null);
  const card = CARDS[index];
  const next = () => {
    setGuess(null);
    setIndex((value) => value + 1);
  };
  if (!card)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[30px] leading-tight font-extrabold">خلصت البطاقات</p>
        <p className="text-[18px] leading-relaxed">صار لك موقف وما تدري هو عادي؟ اسأل اللي جنبك.</p>
        <Tap
          onClick={() => setIndex(0)}
          className="yat-reply mt-2 min-h-[52px] rounded-full px-8 text-[18px] font-bold"
        >
          من أول
        </Tap>
      </div>
    );
  const answered = guess !== null;
  const release = () => {
    if (from.current === null) return;
    from.current = null;
    if (Math.abs(drag) > SWIPE) setGuess(drag > 0);
    setDrag(0);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col px-6 pb-5">
      <p className="pt-1 text-center text-[15px] font-semibold text-[var(--yat-mint)]">
        {index + 1} من {CARDS.length}
      </p>
      <div className="relative mt-4 min-h-0 flex-1">
        {index < CARDS.length - 1 && (
          <div aria-hidden="true" className="yat-under absolute inset-0 rounded-[30px]" />
        )}
        <div
          key={index}
          data-testid="yat-card"
          className={`absolute inset-0 flex flex-col items-center justify-center gap-5 rounded-[30px] px-6 text-center select-none ${answered ? (card.normal ? "yat-normal" : "yat-reply") : "yat-bubble"}`}
          style={{
            touchAction: "pan-y",
            transform: `translateX(${drag}px) rotate(${drag / 22}deg)`,
            transition: drag ? "none" : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          onPointerDown={(event) => {
            if (answered) return;
            from.current = event.clientX;
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (from.current !== null) setDrag(event.clientX - from.current);
          }}
          onPointerUp={release}
          onPointerCancel={() => {
            from.current = null;
            setDrag(0);
          }}
        >
          <p
            className={
              answered
                ? "text-[19px] leading-snug font-semibold"
                : "text-[30px] leading-snug font-extrabold"
            }
          >
            {card.text}
          </p>
          {answered && (
            <div role="status" className="flex flex-col gap-3">
              <p className="text-[46px] leading-tight font-extrabold">
                {card.normal ? "عادي" : "مو عادي"}
              </p>
              <p className="text-[20px] leading-relaxed font-semibold">{card.why}</p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-7 flex gap-3">
        {answered ? (
          <Tap
            onClick={next}
            className="yat-bubble min-h-[56px] flex-1 rounded-full text-[19px] font-bold"
          >
            {index < CARDS.length - 1 ? "اللي بعدها" : "خلصنا"}
          </Tap>
        ) : (
          <>
            <Tap
              onClick={() => setGuess(true)}
              className="yat-normal min-h-[56px] flex-1 rounded-full text-[19px] font-bold"
            >
              عادي
            </Tap>
            <Tap
              onClick={() => setGuess(false)}
              className="yat-reply min-h-[56px] flex-1 rounded-full text-[19px] font-bold"
            >
              مو عادي
            </Tap>
          </>
        )}
      </div>
    </div>
  );
}

/** «هولبيرتونيات»: the words a newcomer hears, answered like a chat, and a deck to swipe. */
export function HolbertonyatApp() {
  const [tab, setTab] = useState<Tab>("words");
  return (
    <AppScreen testId="holbertonyat-app" className="bg-[var(--yat-ground)] text-[var(--yat-paper)]">
      <h1 className="shrink-0 px-5 pt-2 text-[30px] leading-tight font-extrabold">هولبيرتونيات</h1>
      <div role="tablist" className="flex shrink-0 gap-2 px-5 pt-3 pb-3">
        {TABS.map(({ id, label }) => (
          <Tap
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-11 rounded-full px-4 text-[16px] font-bold ${tab === id ? "yat-bubble" : "border-2 border-[var(--yat-line)]"}`}
          >
            {label}
          </Tap>
        ))}
      </div>
      {tab === "words" ? (
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-10">
          <p className="pb-3 text-[16px] text-[var(--yat-mint)]">
            سمعت كلمة وهزيت راسك؟ اضغط عليها.
          </p>
          <ul className="flex flex-col gap-2.5">
            {WORDS.map((word) => (
              <Word key={word.word} {...word} />
            ))}
          </ul>
        </div>
      ) : (
        <Cards />
      )}
    </AppScreen>
  );
}
