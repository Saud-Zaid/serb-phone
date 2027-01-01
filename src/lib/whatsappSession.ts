import { useEffect, useSyncExternalStore } from "react";
import type { ParsedWhatsAppChat } from "@/types/iphone";
import { currentRiyadhMessageTime } from "./messageTime";
import { startRingtone, stopRingtone } from "./ringtone";
import { LAMA_CHAT, getStory, setStory, type StoryState } from "./story";

export const CALLER = "لمى";
export const MISSED_TEXT = "سعود دقيت وما رديت. لا يطلع الملف قبل ما يخلص";
/** How long Lama lets it ring. */
export const RING_MS = 15000;

type CallPhase = "idle" | "ringing" | "talking";
interface WhatsAppSession {
  hydrated: boolean;
  readChats: readonly string[];
  callPhase: CallPhase;
}
const emptySession: WhatsAppSession = { hydrated: false, readChats: [], callPhase: "idle" };
let state = emptySession;
const listeners = new Set<() => void>();
let answerTimer: ReturnType<typeof setTimeout> | undefined;
let vibrationTimer: ReturnType<typeof setInterval> | undefined;

function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* Unsupported device or denied user activation. */
  }
}
function stopRinging() {
  clearTimeout(answerTimer);
  silenceIncomingCall();
}
/** The side button: the ring and the vibration stop, the call stays until it times out. */
export function silenceIncomingCall() {
  stopRingtone();
  if (vibrationTimer === undefined) return;
  clearInterval(vibrationTimer);
  vibrationTimer = undefined;
  vibrate(0);
}
function update(patch: Partial<WhatsAppSession>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}
export function subscribeWhatsAppSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function getWhatsAppSession() {
  return state;
}
export function hydrateWhatsAppSession() {
  if (state.hydrated || typeof window === "undefined") return;
  let readChats: string[] = [];
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem("serb.readChats") ?? "[]");
    if (Array.isArray(stored))
      readChats = stored.filter((id): id is string => typeof id === "string");
  } catch {
    /* Memory-only session when storage is blocked. */
  }
  update({ hydrated: true, readChats });
}
export function useWhatsAppSession() {
  const session = useSyncExternalStore(
    subscribeWhatsAppSession,
    getWhatsAppSession,
    () => emptySession,
  );
  useEffect(hydrateWhatsAppSession, []);
  return session;
}
function saveReadChats() {
  try {
    sessionStorage.setItem("serb.readChats", JSON.stringify(state.readChats));
  } catch {
    /* Keep the in-memory session. */
  }
}
export function markChatRead(id: string) {
  hydrateWhatsAppSession();
  if (state.readChats.includes(id)) return;
  update({ readChats: [...state.readChats, id] });
  saveReadChats();
}

/* ───────── Lama's call. It counts only once it ends, is declined, or is not answered. ───────── */
export function startLamaCall() {
  if (state.callPhase !== "idle" || getStory().step !== "call") return;
  update({ callPhase: "ringing" });
  startRingtone();
  const pattern = [500, 300, 500, 300, 500, 1200];
  vibrate(pattern);
  vibrationTimer = setInterval(() => vibrate(pattern), 3300);
  answerTimer = setTimeout(missLamaCall, RING_MS);
}
export function acceptLamaCall() {
  if (state.callPhase !== "ringing") return;
  stopRinging();
  update({ callPhase: "talking" });
}
/** «اتصل على لمى» after a missed call: she picks up at once. */
export function callLamaBack() {
  if (state.callPhase === "idle") update({ callPhase: "talking" });
}
export function missLamaCall() {
  if (state.callPhase !== "ringing") return;
  stopRinging();
  setStory({ step: "choice", call: "missed", callTime: currentRiyadhMessageTime() });
  update({ callPhase: "idle", readChats: state.readChats.filter((id) => id !== LAMA_CHAT) });
  saveReadChats();
}
export function endLamaCall() {
  if (state.callPhase !== "talking") return;
  setStory({ step: "choice", call: "answered", callTime: currentRiyadhMessageTime() });
  update({ callPhase: "idle" });
}
export function withCallMessages(
  chat: ParsedWhatsAppChat,
  story: Pick<StoryState, "call" | "callTime"> = getStory(),
): ParsedWhatsAppChat {
  if (!story.call || chat.id !== LAMA_CHAT) return chat;
  const t = story.callTime;
  const missed = story.call === "missed";
  const messages = [
    {
      id: "lama-call",
      from: "",
      text: missed ? "مكالمة صوتية فائتة" : "مكالمة صوتية",
      t,
      pinned: false,
      system: true,
    },
    ...(missed ? [{ id: "lama-message", from: CALLER, text: MISSED_TEXT, t, pinned: false }] : []),
  ];
  return {
    ...chat,
    days: [...chat.days, { label: "اليوم", messages }],
    ...(missed ? { previewText: MISSED_TEXT } : {}),
    lastTime: t,
  };
}
export function resetWhatsAppSession() {
  stopRinging();
  try {
    sessionStorage.removeItem("serb.readChats");
  } catch {
    /* No storage to reset. */
  }
  update({ ...emptySession, hydrated: typeof window !== "undefined" });
}
