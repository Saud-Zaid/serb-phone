import { useEffect, useRef, useState } from "react";
import type { AppId, BannerNotification } from "@/types/iphone";
import { LOCKED_FILE } from "@/lib/fileExperience";
import { useWhatsAppSession } from "@/lib/whatsappSession";
import { NOURA_CHAT, RECEPTION_CHAT, isStoryRunning, useStory } from "@/lib/story";

const SHORT_MS = 20000;
const LONG_MS = 45000;
const SHOW_MS = 7000;
const MAX_TIMES = 2;

type Goal = "lock" | "group" | "file" | "noura" | "resume";
function banner(goal: Exclude<Goal, "lock">): BannerNotification {
  const file = LOCKED_FILE?.name ?? "";
  const base = { id: `nudge-${goal}`, appLabel: "", timeLabel: "الآن" };
  if (goal === "group")
    return {
      ...base,
      appId: "whatsapp",
      title: "النادي · استقبال التاسعة",
      body: "نورة: سعود وين الملف",
      target: { appId: "whatsapp", whatsappChatId: RECEPTION_CHAT },
    };
  if (goal === "noura")
    return {
      ...base,
      appId: "whatsapp",
      title: "نورة",
      body: "احسبها من تبصيمك مو من البوابة",
      target: { appId: "whatsapp", whatsappChatId: NOURA_CHAT },
    };
  return {
    ...base,
    appId: "files",
    title: file,
    body: goal === "file" ? "مقفل 🔒" : "باقي ما خلص",
    target: { appId: "files", filesOpenLocked: true },
  };
}

/** A gentle pointer to the next step when the visitor stops, twice at most for each step. */
export function useStoryNudge({
  isLocked,
  activeApp,
  paused,
}: {
  isLocked: boolean;
  activeApp: AppId | null;
  paused: boolean;
}) {
  const { step } = useStory();
  const { readChats, callPhase } = useWhatsAppSession();
  const [shown, setShown] = useState<BannerNotification | null>(null);
  const [lockNudge, setLockNudge] = useState(0);
  const used = useRef<Partial<Record<Goal, number>>>({});
  let goal: Goal | null = null;
  if (!paused && callPhase === "idle") {
    if (isLocked) goal = "lock";
    else if (step === "code")
      goal = !readChats.includes(RECEPTION_CHAT)
        ? "group"
        : activeApp === "files"
          ? "noura"
          : "file";
    else if (isStoryRunning(step) && activeApp !== "files") goal = "resume";
  }
  const delay = isLocked || activeApp === null ? SHORT_MS : LONG_MS;
  useEffect(() => {
    setShown(null);
    if (!goal) return;
    let timer: ReturnType<typeof setTimeout>;
    let hide: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
      clearTimeout(timer);
      if ((used.current[goal] ?? 0) >= MAX_TIMES) return;
      timer = setTimeout(() => {
        // Never over someone who is typing.
        if (document.activeElement instanceof HTMLInputElement) return wait();
        used.current[goal] = (used.current[goal] ?? 0) + 1;
        if (goal === "lock") setLockNudge((n) => n + 1);
        else {
          setShown(banner(goal));
          hide = setTimeout(() => setShown(null), SHOW_MS);
        }
        wait();
      }, delay);
    };
    wait();
    window.addEventListener("pointerdown", wait, true);
    window.addEventListener("keydown", wait, true);
    return () => {
      clearTimeout(timer);
      clearTimeout(hide);
      window.removeEventListener("pointerdown", wait, true);
      window.removeEventListener("keydown", wait, true);
    };
  }, [goal, delay]);
  return { shown, lockNudge, dismiss: () => setShown(null) };
}
