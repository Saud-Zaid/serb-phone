import { useState } from "react";
import { ChevronDown } from "lucide-react";
import barcode from "@/assets/tour/barcode.webp";
import { Button } from "@/components/ui/button";

export const TOUR_URL = "https://guileless-dusk-93a012.netlify.app/";
/** Where the student finds their own attendance barcode (Saud, 2 January 2027). */
export const BARCODE_URL = "https://profile.tuwaiq.edu.sa";
const RULES = [
  "ابصم دخول وخروج في مقر هولبيرتون، الدور الثالث",
  "بينهم 3 ساعات على الأقل",
  "من الأسبوع الثاني: 4 أيام على الأقل، من الأحد للخميس",
];
const MORE = [
  "تمر على جهازين وكلهم لازم: الأرضي إجراء أمني بس، والرسمي اللي ينحسب فوق بالدور الثالث.",
  "باركود التذكرة للعبة بس، مو للحضور.",
  "التبصيم من 9 الصبح إلى 9 بالليل، مرة دخول ومرة خروج.",
  "أقل من 3 ساعات ينحسب غياب. كملتها؟ تقدر تروح البيت.",
  "من الأسبوع الثاني، اليوم الخامس اختياري، وتختار يوم الأوف.",
  "غياب 10% من الأيام يحرم من الشهادة.",
  "نسيت تبصم؟ الفورم في قناة Need_help بديسكورد هولبيرتون.",
  "النادي يرتب السيشنات والفعاليات. وسرب مجتمع لنقاش الذكاء الاصطناعي تحت مظلته، لكل الدفعات بقبول محدود.",
];
const DETAILS = [
  "الأكاديمية تقدر تجلس فيها 24 ساعة، بس التبصيم يقفل 9 بالليل.",
  "الأفضل تجيب لابتوبك. وفيه أجهزة ماك للي ما عنده.",
  "صباحي ولا مسائي؟ اسأل المنتورز.",
  "ضيعت مكان؟ اسأل شهد.",
];

/** The one screen that says it straight. It is what the student takes away. */
export function EndCard({ onClose, onReplay }: { onClose: () => void; onReplay: () => void }) {
  const [details, setDetails] = useState(false);
  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="البطاقة"
      data-testid="end-card"
      className="phone-safe-screen absolute inset-0 z-50 flex flex-col bg-ios-surface text-foreground"
    >
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-6">
        <p className="text-[16px] text-muted-foreground">هذي لعبة، وما فيه جوال ضايع.</p>
        <div className="mt-4 rounded-[16px] bg-ios-amber px-4 py-3.5 text-[18px] font-semibold leading-relaxed text-hardware">
          <p>الاثنين 4 يناير: ما عليك تبصيم.</p>
          <p className="mt-1.5">
            من الثلاثاء 5 يناير إلى الخميس 7 يناير: احضر وابصم كل يوم، وما فيه أوف.
          </p>
        </div>
        <section
          data-testid="card-barcode"
          className="mt-4 overflow-hidden rounded-[16px] border border-border"
        >
          <img
            src={barcode}
            alt="مكان زر الباركود في موقع الأكاديمية"
            width={900}
            height={328}
            className="h-auto w-full"
          />
          <div className="px-4 pt-3 pb-1 text-[17px] leading-relaxed">
            <p className="text-[19px] font-bold">باركود حضورك في موقع الأكاديمية.</p>
            <p>اضغط زر الباركود فوق، جنب زر القائمة.</p>
            <p>نفس الباركود للبوابة وللتبصيم في هولبيرتون.</p>
            <a
              href={BARCODE_URL}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex min-h-11 items-center font-semibold text-ios-blue underline"
            >
              profile.tuwaiq.edu.sa
            </a>
          </div>
        </section>
        <ul className="mt-6 flex flex-col gap-4">
          {RULES.map((rule) => (
            <li key={rule} className="text-[24px] font-bold leading-snug">
              {rule}
            </li>
          ))}
        </ul>
        <ul className="mt-7 flex flex-col">
          {MORE.map((line) => (
            <li key={line} className="border-t border-border py-3 text-[16px] leading-relaxed">
              {line}
            </li>
          ))}
        </ul>
        <Button
          variant="ios"
          size="unstyled"
          aria-expanded={details}
          onClick={() => setDetails((open) => !open)}
          className="flex min-h-12 w-full justify-between border-t border-border text-[17px] font-semibold text-ios-blue"
        >
          التفاصيل
          <ChevronDown className={`h-5 w-5 transition-transform ${details ? "rotate-180" : ""}`} />
        </Button>
        {details && (
          <ul className="flex flex-col gap-3 pb-2 text-[16px] leading-relaxed">
            {DETAILS.map((line) => (
              <li key={line}>{line}</li>
            ))}
            <li>
              <a
                href={TOUR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-semibold text-ios-blue underline"
              >
                جولة في الأكاديمية
              </a>
            </li>
          </ul>
        )}
      </div>
      <div className="flex shrink-0 gap-3 border-t border-border px-5 pt-3 pb-4">
        <Button
          variant="ios"
          size="unstyled"
          onClick={onClose}
          className="min-h-[52px] flex-1 rounded-[14px] bg-ios-blue text-[18px] font-semibold text-icon-paper"
        >
          تمام
        </Button>
        <Button
          variant="ios"
          size="unstyled"
          onClick={onReplay}
          className="min-h-[52px] flex-1 rounded-[14px] bg-foreground/10 text-[17px] font-semibold"
        >
          العب من جديد
        </Button>
      </div>
    </div>
  );
}
