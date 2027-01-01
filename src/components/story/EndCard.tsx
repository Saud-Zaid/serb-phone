import { useRef, useState } from "react";
import { Check, ChevronLeft, QrCode } from "lucide-react";
import barcode from "@/assets/tour/barcode.webp";
import { IconArtwork } from "@/components/iphone/IconArtwork";
import { Button } from "@/components/ui/button";

export const TOUR_URL = "https://guileless-dusk-93a012.netlify.app/";
/** Where the student finds their own attendance barcode (Saud, 2 January 2027). */
export const BARCODE_URL = "https://profile.tuwaiq.edu.sa";

const FIRST_WEEK = [
  { day: "الثلاثاء", date: "5" },
  { day: "الأربعاء", date: "6" },
  { day: "الخميس", date: "7" },
];
const GROUPS: { title: string; lines: string[]; link?: { label: string; url: string } }[] = [
  {
    title: "نسيت تبصم؟",
    lines: ["عبّ الفورم في ديسكورد هولبيرتون. تلقاه في قناة:", "Need_help"],
  },
  {
    title: "من الأسبوع الثاني",
    lines: [
      "احضر 4 أيام على الأقل، من الأحد للخميس.",
      "اليوم الخامس اختياري، وأنت تختار يوم الأوف.",
    ],
  },
  {
    title: "داخل الأكاديمية",
    lines: [
      "كملت 3 ساعات؟ تقدر تروح البيت.",
      "وتقدر تجلس فيها 24 ساعة، بس التبصيم يقفل 9 بالليل.",
      "الأفضل تجيب لابتوبك. ما عندك؟ فيه أجهزة ماك.",
      "صباحي ولا مسائي؟ اسأل المنتورز.",
      "ضيعت مكان؟ اسأل شهد.",
    ],
    link: { label: "جولة في الأكاديمية", url: TOUR_URL },
  },
  {
    title: "النادي وسرب",
    lines: [
      "النادي يرتب السيشنات والفعاليات.",
      "سرب مجتمع لنقاش الذكاء الاصطناعي، تحت مظلة النادي. لكل الدفعات، بقبول محدود.",
    ],
  },
];

function Fact({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <h2 className="text-[25px] leading-tight font-extrabold">{title}</h2>
      {children}
      <p className="mt-2 text-[16px] leading-relaxed text-[var(--butter-note)]">{note}</p>
    </section>
  );
}

/** Butter marks what counts: the days to attend, as one stick cut in three. */
function Week() {
  return (
    <div className="mt-3 flex gap-2.5">
      <div className="flex h-[74px] w-[27%] shrink-0 flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-[var(--butter-line)] text-[var(--butter-note)]">
        <span className="text-[16px] font-semibold">الاثنين 4</span>
        <span className="text-[13px] leading-snug">الاستقبال</span>
        <span className="text-[13px] leading-snug">بدون تبصيم</span>
      </div>
      <ol className="butter-block flex h-[74px] min-w-0 flex-1 overflow-hidden rounded-[14px]">
        {FIRST_WEEK.map(({ day, date }, i) => (
          <li
            key={day}
            className={`flex flex-1 flex-col items-center justify-center pt-1.5 ${i ? "butter-cut" : ""}`}
          >
            <span className="text-[15px] font-semibold">{day}</span>
            <span className="text-[24px] leading-none font-extrabold">{date}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
function Floors() {
  return (
    <ul className="mt-3 flex flex-col gap-2">
      <li className="butter-block flex min-h-[60px] items-center gap-3 rounded-[14px] px-4 pt-1.5">
        <span className="w-9 text-center text-[30px] leading-none font-extrabold">3</span>
        <span className="flex-1 text-[18px] font-bold">هولبيرتون، ينحسب لك</span>
        <Check aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
      </li>
      <li className="flex min-h-[48px] items-center gap-3 rounded-[14px] border-2 border-[var(--butter-line)] px-4 text-[var(--butter-note)]">
        <span className="w-9 text-center text-[16px] font-semibold">أرضي</span>
        <span className="text-[17px]">البوابة، لازم بس ما تنحسب</span>
      </li>
    </ul>
  );
}
function Hours() {
  return (
    <div className="mt-3 flex items-center gap-3 text-[17px] font-bold">
      <span>دخول</span>
      <span
        aria-hidden="true"
        className="butter-spread flex h-7 flex-1 overflow-hidden rounded-full"
      >
        {[0, 1, 2].map((hour) => (
          <span key={hour} className={`flex-1 ${hour ? "butter-cut" : ""}`} />
        ))}
      </span>
      <span>خروج</span>
    </div>
  );
}
function Group({ title, lines, link }: (typeof GROUPS)[number]) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-t border-[var(--butter-line)] first:border-t-0">
      <Button
        variant="ios"
        size="unstyled"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-14 w-full justify-between px-4 text-right text-[18px] font-semibold"
      >
        {title}
        <ChevronLeft
          className={`h-5 w-5 text-[var(--butter)] transition-transform ${open ? "-rotate-90" : ""}`}
        />
      </Button>
      {open && (
        <div className="flex flex-col gap-2 px-4 pb-4 text-[17px] leading-relaxed">
          {lines.map((line) => (
            <p key={line} dir="auto" className={line === "Need_help" ? "text-right font-bold" : ""}>
              {line}
            </p>
          ))}
          {link && (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold text-[var(--butter)] underline"
            >
              {link.label}
            </a>
          )}
        </div>
      )}
    </li>
  );
}

/** «الزبدة»: the one screen that says it straight. It is what the student comes back to. */
export function EndCard({ onClose, onReplay }: { onClose: () => void; onReplay: () => void }) {
  const barcodeSection = useRef<HTMLElement>(null);
  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="الزبدة"
      data-testid="end-card"
      className="phone-safe-screen absolute inset-0 z-50 flex flex-col bg-[var(--butter-night)] text-[var(--butter-text)]"
    >
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-7">
        <header className="flex items-center gap-3">
          <span className="h-12 w-12 shrink-0">
            <IconArtwork id="card" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-[25px] leading-tight font-extrabold">الزبدة</h1>
            <p className="text-[14px] text-[var(--butter-note)]">كانت لعبة، بس التعليمات حقيقية.</p>
          </div>
          <Button
            variant="ios"
            size="unstyled"
            onClick={() => barcodeSection.current?.scrollIntoView?.({ block: "start" })}
            className="min-h-11 shrink-0 gap-2 rounded-full border-2 border-[var(--butter)] px-3.5 text-[16px] font-bold text-[var(--butter)]"
          >
            <QrCode className="h-5 w-5" />
            وين باركودك؟
          </Button>
        </header>
        <Fact title="أول أسبوع: ابصم كل يوم" note="من الثلاثاء 5 إلى الخميس 7 يناير، وما فيه أوف.">
          <Week />
        </Fact>
        <Fact title="الدور الثالث هو الرسمي" note="ابصم على الجهازين، دخول وخروج. كلهم لازم.">
          <Floors />
        </Fact>
        <Fact
          title="3 ساعات كاملة على الأقل"
          note="أقل منها غياب. والتبصيم من 9 الصبح إلى 9 بالليل."
        >
          <Hours />
        </Fact>
        <section ref={barcodeSection} data-testid="card-barcode" className="mt-8 scroll-mt-3">
          <h2 className="text-[25px] leading-tight font-extrabold">باركودك في موقع الأكاديمية</h2>
          <div
            dir="ltr"
            className="mt-3 aspect-[660/328] overflow-hidden rounded-[16px] border border-[var(--butter-line)]"
          >
            <img
              src={barcode}
              alt="مكان زر الباركود في موقع الأكاديمية"
              className="h-full max-w-none"
            />
          </div>
          <p className="mt-3 text-[18px] leading-relaxed font-semibold">
            افتح الموقع، واضغط زر الباركود فوق، جنب زر القائمة.
          </p>
          <a
            href={BARCODE_URL}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="butter-block mt-3 flex min-h-[54px] items-center justify-center rounded-[14px] pt-1 text-[18px] font-bold"
          >
            profile.tuwaiq.edu.sa
          </a>
          <p className="mt-3 text-[16px] leading-relaxed text-[var(--butter-note)]">
            نفس الباركود للجهازين. وباركود التذكرة للعبة بس، مو للحضور.
          </p>
        </section>
        <section className="mt-8 flex items-center gap-4 rounded-[18px] border-2 border-[var(--butter)] px-4 py-3.5">
          <span dir="ltr" className="text-[34px] leading-none font-extrabold text-[var(--butter)]">
            10%
          </span>
          <p className="text-[18px] leading-snug font-bold">
            غياب هالنسبة من الأيام يحرمك من الشهادة.
          </p>
        </section>
        <ul className="mt-5 rounded-[18px] bg-[var(--butter-card)]">
          {GROUPS.map((group) => (
            <Group key={group.title} {...group} />
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 gap-3 border-t border-[var(--butter-line)] px-5 pt-3 pb-4">
        <Button
          variant="ios"
          size="unstyled"
          onClick={onClose}
          className="min-h-[52px] flex-1 rounded-[14px] bg-[var(--butter-text)] text-[18px] font-bold text-[var(--butter-ink)]"
        >
          تمام
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          onClick={onReplay}
          className="min-h-[52px] flex-1 rounded-[14px] bg-[var(--butter-card)] text-[17px] font-semibold"
        >
          العب من جديد
        </Button>
      </div>
    </div>
  );
}
