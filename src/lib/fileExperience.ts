import rawData from "@/data/lost-phone-data.json";
import { getStory, isFileUnlocked, restartStory } from "./story";
import { resetWhatsAppDrafts } from "./whatsappDrafts";
import { resetWhatsAppSession } from "./whatsappSession";

export interface FileLink {
  server: string;
  channel: string;
}
export interface LockedFile {
  name: string;
  question: string;
  hint: { text: string; chat: string };
}
function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}
function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}
export function parseLockedFile(raw: unknown): LockedFile | null {
  const files = record(raw)["files"];
  if (!Array.isArray(files) || !files[0]) return null;
  const f = record(files[0]);
  const hint = record(f["hint"]);
  return {
    name: text(f["name"]),
    question: text(f["question"]),
    hint: { text: text(hint["text"]), chat: text(hint["chat"]) },
  };
}
export const LOCKED_FILE = parseLockedFile(rawData);

export const isFileOpened = () => typeof window !== "undefined" && isFileUnlocked(getStory().step);

/** Start the phone over, as `?reset=1` and «العب من جديد» do. */
export function resetFileExperience() {
  resetWhatsAppSession();
  resetWhatsAppDrafts();
  restartStory();
}
