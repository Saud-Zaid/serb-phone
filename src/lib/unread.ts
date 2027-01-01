import { LOCK_OWNER, WHATSAPP_DATA } from "@/data/serbData";
import type { ParsedWhatsAppChat } from "@/types/iphone";
import { whatsappDrafts } from "./whatsappDrafts";
import { getWhatsAppSession, withCallMessages } from "./whatsappSession";

export function unreadCount(
  chat: ParsedWhatsAppChat,
  owner = LOCK_OWNER,
  ignoreRead = false,
): number {
  if (chat.read) return whatsappDrafts.get().away[chat.id] ?? 0;
  if (!ignoreRead && getWhatsAppSession().readChats.includes(chat.id))
    return whatsappDrafts.get().away[chat.id] ?? 0;
  const live = chat.days.some((day) => day.messages.some((message) => message.id === "lama-call"))
    ? chat
    : withCallMessages(chat);
  const messages = live.days.flatMap((day) => day.messages).filter((message) => !message.system);
  let lastOwnerIndex = -1;
  messages.forEach((message, index) => {
    if (message.from === owner) lastOwnerIndex = index;
  });
  return messages.length - lastOwnerIndex - 1;
}

export function chatsWithUnread(chats = WHATSAPP_DATA.chats, owner = LOCK_OWNER): number {
  return chats.filter((chat) => unreadCount(chat, owner) > 0).length;
}

/** iOS app badges count unread messages, not chats. */
export function totalUnreadMessages(chats = WHATSAPP_DATA.chats, owner = LOCK_OWNER): number {
  return chats.reduce((sum, chat) => sum + unreadCount(chat, owner), 0);
}
