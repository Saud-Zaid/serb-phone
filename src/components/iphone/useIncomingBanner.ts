import { useEffect } from "react";
import { whatsappLive } from "@/lib/whatsappDrafts";
import type { BannerNotification } from "@/types/iphone";

const SHOW_MS = 5000;
const dismiss = () => whatsappLive.set({ incoming: null });

/** An answer that arrives while its chat is closed drops in from the top, as on any phone. */
export function useIncomingBanner(allowed: boolean) {
  const { incoming } = whatsappLive.use();
  useEffect(() => {
    if (!incoming) return;
    const timer = setTimeout(dismiss, SHOW_MS);
    return () => clearTimeout(timer);
  }, [incoming]);
  const shown: BannerNotification | null =
    incoming && allowed
      ? {
          id: incoming.id,
          appId: "whatsapp",
          appLabel: "",
          title: incoming.title,
          body: incoming.body,
          timeLabel: "الآن",
          target: { appId: "whatsapp", whatsappChatId: incoming.chatId },
        }
      : null;
  return { shown, dismiss };
}
