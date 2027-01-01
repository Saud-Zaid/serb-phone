import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Hash, Lock, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import gate from "@/assets/tour/gate.webp";
import barcode from "@/assets/tour/barcode.webp";
import scanner from "@/assets/tour/scanner.webp";
import mentor from "@/assets/tour/mentor.webp";
import kitchen from "@/assets/tour/kitchen.webp";
import coffee from "@/assets/tour/coffee.webp";
import { setStory, useStory } from "@/lib/story";
import { CALLER, MISSED_TEXT, callLamaBack, lamaAwaitsCall } from "@/lib/whatsappSession";

export const TOUR_PHOTOS = [
  { src: gate, caption: "البوابة، الدور الأرضي. لازم تمر عليها، بس ما تنحسب" },
  {
    src: barcode,
    caption: "باركود حضورك في موقع الأكاديمية، من الزر اللي فوق جنب القائمة",
    whole: true,
  },
  { src: scanner, caption: "هنا التبصيم الرسمي، الدور الثالث", whole: true },
  { src: mentor, caption: "مكان المنتور، الدور الثالث" },
  { src: kitchen, caption: "المطبخ، الدور الثالث" },
  { src: coffee, caption: "ركن القهوة، الدور الأرضي" },
] as const;
const SLIDES = TOUR_PHOTOS.length + 2;

export const WEEK = [
  { day: "الأحد", hours: "أوف", kind: "off" },
  { day: "الاثنين", hours: "١٠ إلى ١", kind: "full" },
  { day: "الثلاثاء", hours: "١ إلى ٤", kind: "full" },
  { day: "الأربعاء", hours: "٧ إلى ٩ بالليل", kind: "wrong" },
  { day: "الخميس", hours: "٩ إلى ١٢", kind: "full" },
] as const;
const HIGHLIGHT_AT = 3;

function Action({
  quiet = false,
  ...props
}: React.ComponentProps<typeof Button> & { quiet?: boolean }) {
  return (
    <Button
      variant="ios"
      size="unstyled"
      {...props}
      className={`min-h-[52px] w-full rounded-[14px] px-4 text-[18px] font-semibold ${quiet ? "bg-foreground/10 text-foreground" : "bg-ios-blue text-icon-paper"}`}
    />
  );
}

/* ───────── After the call: open it, or leave it ───────── */
function Choice() {
  const missed = lamaAwaitsCall(useStory());
  const [asked, setAsked] = useState(0);
  useEffect(() => {
    if (asked < 2) return;
    const timer = setTimeout(() => setStory({ step: "photos" }), 2200);
    return () => clearTimeout(timer);
  }, [asked]);
  const open = () => setStory({ step: "photos" });
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-6">
      <div className="my-auto flex flex-col gap-4 py-6">
        <p className="text-[15px] text-muted-foreground">{CALLER}</p>
        <p
          dir="auto"
          className="w-fit max-w-full rounded-[18px] bg-whatsapp-in px-4 py-3 text-[19px] leading-relaxed"
        >
          {missed ? MISSED_TEXT : "لا احد يفتحه. مو سر… بس ما خلص"}
        </p>
      </div>
      <div role="status" className="min-h-12 text-center text-[20px] font-semibold">
        {asked === 1 && "متأكد؟ 👀"}
        {asked === 2 && "طيب، بس هو انفتح خلاص"}
      </div>
      {asked < 2 && (
        <div className="flex shrink-0 flex-col gap-3">
          {missed && <Action onClick={callLamaBack}>اتصل على لمى</Action>}
          <Action quiet={missed} onClick={open}>
            افتح
          </Action>
          <Action quiet onClick={() => setAsked((n) => n + 1)}>
            خله
          </Action>
        </div>
      )}
    </div>
  );
}

/* ───────── Photos ───────── */
function HelpScreenshot() {
  return (
    <div
      dir="ltr"
      className="flex h-full w-full flex-col justify-center gap-4 bg-discord-chat p-5 text-left text-icon-paper"
    >
      <p className="flex items-center gap-2 text-[20px] font-bold">
        <Hash className="h-5 w-5" />
        Need_help
      </p>
      <p
        dir="rtl"
        className="flex items-start gap-2 rounded-[12px] bg-discord-input p-4 text-right text-[20px] leading-relaxed"
      >
        <Pin className="mt-1.5 h-5 w-5 shrink-0" />
        نسيت تبصم؟ الفورم هنا
      </p>
    </div>
  );
}
function MembersOnly() {
  const [tapped, setTapped] = useState(false);
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        setTapped(true);
      }}
      className="flex h-full w-full flex-col items-center justify-center gap-4 bg-discord-chat p-6 text-center text-icon-paper"
    >
      <Lock className="h-12 w-12" />
      <bdi dir="ltr" className="text-[22px] font-bold">
        # serb-ai
      </bdi>
      <span className="text-[18px] leading-relaxed">
        مجتمع سرب، نقاش الذكاء الاصطناعي. ما تطلع إلا للأعضاء
      </span>
      <span role="status" className="min-h-8 text-[18px] font-semibold">
        {tapped && "للأعضاء بس 🔒"}
      </span>
    </button>
  );
}
function Photos({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const go = (step: number) => {
    if (index + step >= SLIDES) onDone();
    else setIndex(Math.max(0, index + step));
  };
  const photo = TOUR_PHOTOS[index];
  const caption = photo
    ? photo.caption
    : index === TOUR_PHOTOS.length
      ? "بديسكورد هولبيرتون"
      : "مجتمع تحت مظلة النادي";
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 px-5 pb-6">
      <div
        data-testid="story-photo"
        className="relative min-h-0 flex-1 touch-pan-y overflow-hidden rounded-[20px] bg-hardware"
        onPointerDown={(event) => {
          start.current = event.clientX;
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(event) => {
          const dx = start.current === null ? 0 : event.clientX - start.current;
          start.current = null;
          // Right to left: the next photo sits on the left, so it is pulled in to the right.
          if (Math.abs(dx) > 40) go(dx > 0 ? 1 : -1);
        }}
      >
        {photo ? (
          <img
            key={index}
            src={photo.src}
            alt={photo.caption}
            draggable={false}
            className={`file-reveal-line h-full w-full ${"whole" in photo ? "object-contain" : "object-cover"}`}
          />
        ) : index === TOUR_PHOTOS.length ? (
          <HelpScreenshot />
        ) : (
          <MembersOnly />
        )}
      </div>
      <p dir="auto" className="min-h-14 shrink-0 text-center text-[18px] leading-relaxed">
        {caption}
      </p>
      <div className="flex shrink-0 items-center gap-3">
        <Button
          variant="ios"
          size="unstyled"
          aria-label="الصورة السابقة"
          disabled={index === 0}
          onClick={() => go(-1)}
          className="h-[52px] w-[52px] shrink-0 rounded-[14px] bg-foreground/10 disabled:opacity-30"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
        <Action onClick={() => go(1)}>
          {index === SLIDES - 1 ? "كمّل" : "التالي"}
          <ChevronLeft className="h-5 w-5" />
        </Action>
      </div>
    </div>
  );
}

/* ───────── The week with one wrong day ───────── */
function Week() {
  const { wrongDays } = useStory();
  const [message, setMessage] = useState("");
  const [solved, setSolved] = useState(false);
  const pick = (kind: (typeof WEEK)[number]["kind"]) => {
    if (kind === "wrong") {
      setSolved(true);
      setMessage(
        "ساعتين بس، والتبصيم يقفل ٩. أقل من ثلاث ساعات ينحسب غياب. يبقى ثلاثة أيام، والمطلوب أربعة.",
      );
      return;
    }
    const wrong = wrongDays + 1;
    setStory({ wrongDays: wrong });
    setMessage(
      wrong === 2
        ? "عد الساعات، مو الأيام"
        : kind === "off"
          ? "الأوف مسموح، واحد بس، واليوم على كيفك. شف غيره"
          : "هذا كامل، ثلاث ساعات",
    );
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-6">
      <p className="py-4 text-[20px] font-semibold leading-relaxed">
        خطة أسبوع عادي، مو أسبوعك الأول. فيها يوم خربان. المسه.
      </p>
      <div className="flex flex-col gap-2.5">
        {WEEK.map(({ day, hours, kind }) => {
          const wrong = kind === "wrong";
          return (
            <Button
              key={day}
              variant="ios"
              size="unstyled"
              disabled={solved}
              onClick={() => pick(kind)}
              className={`flex min-h-[54px] w-full justify-between rounded-[14px] px-4 text-[18px] disabled:opacity-100 ${wrong && solved ? "bg-ios-red text-icon-paper" : "bg-ios-surface-elevated"} ${wrong && !solved && wrongDays >= HIGHLIGHT_AT ? "story-glow" : ""}`}
            >
              <span className="font-semibold">{day}</span>
              <span>{hours}</span>
            </Button>
          );
        })}
      </div>
      <p role="status" className="min-h-[92px] py-4 text-[17px] leading-relaxed">
        {message}
      </p>
      {solved && <Action onClick={() => setStory({ step: "line" })}>كمّل</Action>}
    </div>
  );
}

/* ───────── The last line ───────── */
function LastLine() {
  const [name, setName] = useState("");
  const [left, setLeft] = useState<"name" | "empty" | null>(null);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!left) return;
    const quiet = setTimeout(() => setClosed(true), 2000);
    const next = setTimeout(() => setStory({ step: "card" }), 5000);
    return () => {
      clearTimeout(quiet);
      clearTimeout(next);
    };
  }, [left]);
  const finish = (value: string) => {
    setStory({ name: value });
    setLeft(value ? "name" : "empty");
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 pt-8 pb-6 text-[22px] leading-relaxed">
      <p>عدّينا الكراسي أكثر من مرة.</p>
      {left ? (
        <>
          <p
            dir="auto"
            data-testid="story-welcome"
            className="break-words text-[28px] font-bold [overflow-wrap:anywhere]"
          >
            {left === "name" ? `هلا بـ ${name.trim()}` : "خله فاضي، نعبيه إذا شفناك."}
          </p>
          <p role="status" className="min-h-10 text-muted-foreground">
            {closed && "كذا خلص الملف."}
          </p>
        </>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            finish(name.trim());
          }}
        >
          <p>وباقي سطر ما عرفت أكمله:</p>
          <label className="flex items-baseline gap-2 text-[26px] font-bold">
            <span className="shrink-0">هلا بـ</span>
            <input
              dir="auto"
              aria-label="كمّل السطر"
              value={name}
              maxLength={40}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(event) => setName(event.target.value)}
              className="min-w-0 flex-1 rounded-none border-b-2 border-foreground/40 bg-transparent text-right outline-none focus:border-ios-blue"
            />
          </label>
          <p className="text-[16px] text-muted-foreground">اللي تكتبه يبقى في جوالك بس.</p>
          <Action type="submit" disabled={!name.trim()}>
            كمّل السطر
          </Action>
          <Action type="button" quiet onClick={() => finish("")}>
            خله فاضي
          </Action>
        </form>
      )}
    </div>
  );
}

/** What is inside the locked file, one screen per step. */
export function FileStory({ title, onClose }: { title: string; onClose: () => void }) {
  const { step } = useStory();
  return (
    <div data-testid="file-story" data-step={step} className="flex min-h-0 flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4 py-3">
        <Button
          variant="ios"
          size="unstyled"
          onClick={onClose}
          className="justify-self-start text-[17px] font-semibold text-ios-blue"
        >
          إغلاق
        </Button>
        <p dir="auto" className="truncate text-[17px] font-semibold">
          {title}
        </p>
      </div>
      {step === "call" && (
        <div aria-hidden="true" data-testid="file-glitch" className="file-glitch min-h-0 flex-1">
          <img src={gate} alt="" className="h-full w-full object-cover" />
        </div>
      )}
      {step === "choice" && <Choice />}
      {step === "photos" && <Photos onDone={() => setStory({ step: "week" })} />}
      {step === "week" && <Week />}
      {step === "line" && <LastLine />}
      {(step === "card" || step === "done") && <Photos onDone={onClose} />}
    </div>
  );
}
