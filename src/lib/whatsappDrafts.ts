import type { WhatsAppDayMessage } from "@/types/iphone";
import { createPhoneStore } from "./phoneStore";

/**
 * Messages typed on this phone during the visit, and the answers to them. Kept apart from story
 * data; `away` counts the answers that came while their chat was closed.
 */
export const whatsappDrafts = createPhoneStore<{
  sent: Record<string, WhatsAppDayMessage[]>;
  away: Record<string, number>;
}>({ sent: {}, away: {} }, "serb.waSent");

export interface IncomingMessage {
  id: string;
  chatId: string;
  title: string;
  body: string;
}
/** What is happening right now, so none of it is stored. */
export const whatsappLive = createPhoneStore<{
  typing: readonly string[];
  openChat: string | null;
  incoming: IncomingMessage | null;
}>({ typing: [], openChat: null, incoming: null });

export function setOpenChat(chatId: string | null) {
  whatsappLive.set({ openChat: chatId });
  if (!chatId || !whatsappDrafts.get().away[chatId]) return;
  whatsappDrafts.set((s) => ({ ...s, away: { ...s.away, [chatId]: 0 } }));
}
export function resetWhatsAppDrafts() {
  whatsappDrafts.reset();
  whatsappLive.reset();
}
