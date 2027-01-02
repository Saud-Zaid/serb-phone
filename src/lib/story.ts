import { useSyncExternalStore } from "react";
import type { ParsedWhatsAppData } from "@/types/iphone";
import { WHATSAPP_DATA } from "@/data/serbData";
import { visitDayLabel } from "./messageTime";

/**
 * The cohort 9 story: one path from the locked file to the closing card.
 * Kept in localStorage so a reload, or coming back later, resumes at the same step.
 */
export type StoryStep = "code" | "call" | "choice" | "photos" | "week" | "line" | "card" | "done";

/** Times Saud scanned in, one per phone, so neighbours cannot copy each other's code. */
export const SCAN_TIMES = ["9:10", "9:15", "9:20", "9:25"] as const;
/** The data file is written for this scan time; the other phones shift from it. */
const BASE_VARIANT = 1;
const GATE_CODE = "1202";
const NOON_CODE = "1200";
export const WORKED_EXAMPLE_AT = 3;
export const STORY_DAY = "الاثنين 4 يناير";
const STORY_DATES: Record<string, string> = {
  [STORY_DAY]: "2027-01-04",
  "الأحد 3 يناير": "2027-01-03",
};
/** The story's days read «اليوم» and «أمس» while they are, as WhatsApp would show them. */
export function shownDay(label: string) {
  const date = STORY_DATES[label];
  const shown = date ? visitDayLabel(date) : "";
  return shown === "اليوم" || shown === "أمس" ? shown : label;
}
export const RECEPTION_CHAT = "reception9";
export const NOURA_CHAT = "noura";
export const LAMA_CHAT = "lama";

export interface StoryState {
  variant: number;
  step: StoryStep;
  wrongCodes: number;
  wrongDays: number;
  /** How Lama's call ended; null until it has happened. */
  call: "answered" | "missed" | null;
  callTime: string;
  /** The day it happened, YYYY-MM-DD in Riyadh. */
  callDay: string;
  /** A missed call that the visitor returned; the missed one stays in the log. */
  calledBack: boolean;
  name: string;
  /** Reached the end at least once. Playing again keeps what that opened on the home screen. */
  finishedBefore: boolean;
}
const KEY = "serb.story9";
const STEPS: readonly StoryStep[] = [
  "code",
  "call",
  "choice",
  "photos",
  "week",
  "line",
  "card",
  "done",
];
const initial: StoryState = {
  variant: BASE_VARIANT,
  step: "code",
  wrongCodes: 0,
  wrongDays: 0,
  call: null,
  callTime: "",
  callDay: "",
  calledBack: false,
  name: "",
  finishedBefore: false,
};
let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* Private mode: the story lives in memory for this visit. */
  }
}
const count = (value: unknown) =>
  typeof value === "number" && Number.isInteger(value) && value > 0 ? value : 0;
/** Stored values come from the browser, so anything unexpected falls back to the start. */
function parse(raw: string | null): StoryState | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<Record<keyof StoryState, unknown>> | null;
    if (!v || !STEPS.includes(v.step as StoryStep)) return null;
    if (!SCAN_TIMES[v.variant as number]) return null;
    return {
      variant: v.variant as number,
      step: v.step as StoryStep,
      wrongCodes: count(v.wrongCodes),
      wrongDays: count(v.wrongDays),
      call: v.call === "answered" || v.call === "missed" ? v.call : null,
      callTime: typeof v.callTime === "string" ? v.callTime : "",
      callDay: typeof v.callDay === "string" ? v.callDay : "",
      calledBack: v.calledBack === true,
      name: typeof v.name === "string" ? v.name : "",
      finishedBefore: v.finishedBefore === true || v.step === "done",
    };
  } catch {
    return null;
  }
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {
    /* Storage blocked. */
  }
  const saved = parse(stored);
  state = saved ?? { ...initial, variant: Math.floor(Math.random() * SCAN_TIMES.length) };
  if (!saved) persist();
}
export function getStory(): StoryState {
  load();
  return state;
}
export function setStory(patch: Partial<StoryState>) {
  load();
  state = { ...state, ...patch };
  if (state.step === "done") state.finishedBefore = true;
  persist();
  listeners.forEach((listener) => listener());
}
export function subscribeStory(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export const useStory = () => useSyncExternalStore(subscribeStory, getStory, () => initial);

/** «العب من جديد»: back to the start, with a different code. */
export function restartStory() {
  load();
  const { variant, finishedBefore } = state;
  setStory({ ...initial, finishedBefore, variant: (variant + 1) % SCAN_TIMES.length });
}
/** Test seam: forget what was read, so the next read loads from storage again. */
export function reloadStory() {
  loaded = false;
  state = initial;
}
export const isFileUnlocked = (step: StoryStep) => step !== "code";
export const isStoryRunning = (step: StoryStep) =>
  step === "call" ||
  step === "choice" ||
  step === "photos" ||
  step === "week" ||
  step === "line" ||
  step === "card";

/* ───────── The code: Saud's scan time plus three hours ───────── */
export const scanTime = (variant: number) => SCAN_TIMES[variant] ?? SCAN_TIMES[BASE_VARIANT];
function parts(variant: number) {
  const [hour = 9, minute = 15] = scanTime(variant).split(":").map(Number);
  return { hour, minute };
}
const pad = (n: number) => String(n).padStart(2, "0");
export function codeFor(variant: number) {
  const { hour, minute } = parts(variant);
  return `${pad(hour + 3)}${pad(minute)}`;
}
export function workedExample(variant: number) {
  const { hour, minute } = parts(variant);
  return `${hour}:${pad(minute)} + 3 ساعات = ${hour + 3}:${pad(minute)}\nاكتب ${codeFor(variant)}`;
}
/** What a wrong code says. `attempt` counts every wrong code, this one included. */
export function wrongCodeMessage(code: string, variant: number, attempt: number): string {
  if (attempt >= WORKED_EXAMPLE_AT) return workedExample(variant);
  const { hour, minute } = parts(variant);
  if (code === `${pad(hour)}${pad(minute)}`) return "هذا وقت دخوله 👀 كمّل عليه ثلاث ساعات";
  if (code === GATE_CODE) return "هذي البوابة 👀 متى بصم؟";
  if (code === NOON_CODE) return "باقي له شوي 👀 شف متى بصم";
  if (SCAN_TIMES.some((_, other) => codeFor(other) === code))
    return "هذا مو رمز جوالك 👀 ارجع لمحادثة نورة";
  return attempt === 1 ? "متى بصم بالمقر؟" : "زد ثلاث ساعات";
}

/* ───────── WhatsApp, told for this phone's scan time ───────── */
function shift(time: string, minutes: number) {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return time;
  const total = Number(match[1]) * 60 + Number(match[2]) + minutes;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}
const riyadhStamp = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Riyadh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
/** Message times are hidden while the real clock is earlier than the story's last message. */
export function storyTimesHidden(variant: number, now = new Date()) {
  const offset = parts(variant).minute - parts(BASE_VARIANT).minute;
  return riyadhStamp.format(now) < `2027-01-04 ${shift("09:47", offset)}`;
}
export function tellStory(
  data: ParsedWhatsAppData,
  variant: number,
  hideTimes: boolean,
): ParsedWhatsAppData {
  const offset = parts(variant).minute - parts(BASE_VARIANT).minute;
  return {
    ...data,
    chats: data.chats.map((chat) => {
      if (!chat.days.some((day) => day.label === STORY_DAY)) return chat;
      const days = chat.days.map((day) =>
        day.label !== STORY_DAY
          ? day
          : {
              ...day,
              messages: day.messages.map((message) => ({
                ...message,
                text: message.text.replace("{scan}", scanTime(variant)),
                t: hideTimes ? "" : shift(message.t, offset),
              })),
            },
      );
      const last = days.at(-1)?.messages.at(-1);
      return { ...chat, days, lastTime: last?.t ?? "", previewText: last?.text ?? "" };
    }),
  };
}
let told: { key: string; data: ParsedWhatsAppData } | null = null;
/** The chats as this phone shows them. Stable between renders until something changes. */
export function storyChats(variant = getStory().variant): ParsedWhatsAppData {
  const hidden = storyTimesHidden(variant);
  const key = `${variant}:${hidden}`;
  if (told?.key !== key) told = { key, data: tellStory(WHATSAPP_DATA, variant, hidden) };
  return told.data;
}
