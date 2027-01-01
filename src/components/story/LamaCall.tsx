import { useEffect, useRef, useState } from "react";
import { MicOff, Phone, PhoneOff, Volume2 } from "lucide-react";
import { arabicDigits } from "@/lib/messageTime";
import { Button } from "@/components/ui/button";
import { SerbWallpaper } from "@/components/iphone/SerbWallpaper";
import {
  CALLER,
  acceptLamaCall,
  endLamaCall,
  missLamaCall,
  useWhatsAppSession,
} from "@/lib/whatsappSession";

type Line = { who: "lama" | "me"; text: string };
const FOUND = "لقيت الجوال";
const SILENT = "…";
const ASK_AT = 5400;
/** Saying nothing is an answer too: after this long the call goes on as «…». */
const SILENCE_MS = 12000;

function RoundButton({
  label,
  tone,
  onClick,
  children,
}: {
  label: string;
  tone: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ios"
      size="unstyled"
      onClick={onClick}
      className="flex w-20 flex-col gap-3 text-[16px]"
    >
      <span className={`flex h-[72px] w-[72px] items-center justify-center rounded-full ${tone}`}>
        {children}
      </span>
      <span>{label}</span>
    </Button>
  );
}

function CallTimer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <span dir="ltr" data-testid="call-timer" className="tabular-nums">
      {arabicDigits(`${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`)}
    </span>
  );
}
function ToggleButton({ label, children }: { label: string; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  return (
    <Button
      variant="ios"
      size="unstyled"
      aria-label={label}
      aria-pressed={on}
      onClick={() => setOn((v) => !v)}
      className={`h-14 w-14 rounded-full ${on ? "bg-icon-paper text-hardware" : "bg-icon-paper/15 text-icon-paper"}`}
    >
      {children}
    </Button>
  );
}

function Talk() {
  const [lines, setLines] = useState<Line[]>([]);
  const [asking, setAsking] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const at = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const say = (who: Line["who"], text: string) => setLines((prev) => [...prev, { who, text }]);
  const answer = (choice: string) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setAsking(false);
    say("me", choice);
    at(1200, () =>
      say("lama", choice === FOUND ? "طيب الحمد لله. من التاسعة؟" : "أحس إنك من الجدد… التاسعة؟"),
    );
    at(4600, () => say("lama", "طيب الملف لا احد يفتحه. مو سر… بس ما خلص"));
    at(8600, endLamaCall);
  };
  const latestAnswer = useRef(answer);
  latestAnswer.current = answer;
  useEffect(() => {
    const started = [
      setTimeout(() => say("lama", "سعود؟ الملف اللي قلت لي عنه، وش صار عليه"), 900),
      setTimeout(() => {
        say("lama", "ألو… مين معي؟");
        setAsking(true);
      }, ASK_AT),
      setTimeout(() => latestAnswer.current(SILENT), ASK_AT + SILENCE_MS),
    ];
    timers.current.push(...started);
    const all = timers;
    return () => {
      all.current.forEach(clearTimeout);
      all.current = [];
    };
  }, []);
  return (
    <>
      <div
        role="log"
        data-testid="call-lines"
        className="relative flex min-h-0 w-full flex-1 flex-col justify-end gap-3 overflow-y-auto px-6 py-6"
      >
        {lines.map((line, i) => (
          <p
            key={i}
            dir="auto"
            className={`file-reveal-line max-w-[88%] rounded-[18px] px-4 py-2.5 text-[19px] leading-relaxed ${line.who === "lama" ? "self-start bg-icon-paper/15" : "self-end bg-whatsapp-out"}`}
          >
            {line.text}
          </p>
        ))}
      </div>
      <div className="relative flex min-h-[176px] w-full shrink-0 flex-col items-center justify-end gap-5 px-6 pb-8">
        {asking && (
          <div className="flex w-full gap-3">
            {[FOUND, SILENT].map((choice) => (
              <Button
                key={choice}
                variant="ios"
                size="unstyled"
                onClick={() => answer(choice)}
                className="min-h-14 flex-1 rounded-[16px] bg-icon-paper px-4 text-[18px] font-semibold text-hardware"
              >
                {choice}
              </Button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-8">
          <ToggleButton label="كتم">
            <MicOff className="h-6 w-6" />
          </ToggleButton>
          <Button
            variant="ios"
            size="unstyled"
            aria-label="إنهاء المكالمة"
            onClick={endLamaCall}
            className="h-16 w-16 rounded-full bg-ios-red"
          >
            <PhoneOff className="h-7 w-7" />
          </Button>
          <ToggleButton label="مكبر الصوت">
            <Volume2 className="h-6 w-6" />
          </ToggleButton>
        </div>
      </div>
    </>
  );
}

export function LamaCall() {
  const { callPhase } = useWhatsAppSession();
  if (callPhase === "idle") return null;
  const ringing = callPhase === "ringing";
  return (
    <div
      dir="rtl"
      role="dialog"
      aria-label={`مكالمة من ${CALLER}`}
      data-testid="incoming-call"
      className={`phone-safe-screen absolute inset-0 z-[60] flex flex-col items-center overflow-hidden bg-hardware text-icon-paper ${ringing ? "call-shake" : ""}`}
    >
      <div aria-hidden="true" className="call-wallpaper pointer-events-none absolute inset-0">
        <SerbWallpaper variant="home" />
      </div>
      <div className="relative mt-10 shrink-0 text-center">
        <p className="text-[40px] font-light">{CALLER}</p>
        <p className="mt-1 text-[17px] text-icon-paper/70">
          {ringing ? "مكالمة WhatsApp · الآن" : <CallTimer />}
        </p>
      </div>
      {ringing ? (
        <div className="relative mt-auto flex w-full justify-between px-10 pb-12">
          <RoundButton label="رد" tone="call-pulse bg-ios-green" onClick={acceptLamaCall}>
            <Phone className="h-8 w-8" />
          </RoundButton>
          <RoundButton label="رفض" tone="bg-ios-red" onClick={missLamaCall}>
            <PhoneOff className="h-8 w-8" />
          </RoundButton>
        </div>
      ) : (
        <Talk />
      )}
    </div>
  );
}
