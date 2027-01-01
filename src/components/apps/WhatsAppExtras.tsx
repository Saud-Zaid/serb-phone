import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  CheckCheck,
  FileText,
  Image as ImageIcon,
  MapPin,
  Mic,
  Plus,
  SendHorizontal,
  Sticker,
  Trash2,
  User,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { uid } from "@/lib/phoneStore";
import { whatsappDrafts, whatsappLive } from "@/lib/whatsappDrafts";
import { arabicDigits, currentRiyadhMessageTime } from "@/lib/messageTime";
import { LAMA_CHAT, RECEPTION_CHAT, getStory, shownDay } from "@/lib/story";
import type {
  ParsedWhatsAppChat,
  PhoneLaunchTarget,
  WhatsAppDay,
  WhatsAppDayMessage,
} from "@/types/iphone";

export function withSentMessages(
  chat: ParsedWhatsAppChat,
  sent: Record<string, WhatsAppDayMessage[]>,
): ParsedWhatsAppChat {
  const extra = sent[chat.id];
  if (!extra?.length) return chat;
  const last = chat.days[chat.days.length - 1];
  const lastTime = extra.at(-1)?.t ?? chat.lastTime;
  if (!last || shownDay(last.label) !== "اليوم") {
    const day: WhatsAppDay = { label: "اليوم", messages: extra };
    return { ...chat, lastTime, days: [...chat.days, day] };
  }
  const today: WhatsAppDay = { ...last, messages: [...last.messages, ...extra] };
  return { ...chat, lastTime, days: [...chat.days.slice(0, -1), today] };
}

const SOMEONE_ELSE = "سعود؟ وش فيك اليوم 👀";
const LAMA_KNOWS = "أدري إنك مو سعود 👀";
const FOUND_IT = "الحمدلله، رجعه لسعود 😂";
const MOM_CHAT = "mom";
/** Chats outside the story answer in their own way: to anything, and to «لقيت الجوال». */
const OWN_REPLIES: Record<string, { any: string; found: string }> = {
  [MOM_CHAT]: { any: "سعود؟ وصلت؟", found: "مين معي؟ وين سعود؟" },
  courier: { any: "معك المندوب، فيه طلب ثاني؟", found: "طيب وين صاحبه؟" },
  barber: { any: "حياك", found: "طيب وين صاحبه؟" },
};
const foundPhone = (text: string) => /لقي/.test(text) && /جوال/.test(text);
function replyTo(chatId: string, text: string) {
  const own = OWN_REPLIES[chatId];
  if (own) return foundPhone(text) ? own.found : own.any;
  if (chatId === LAMA_CHAT && getStory().call) return LAMA_KNOWS;
  return foundPhone(text) ? FOUND_IT : SOMEONE_ELSE;
}
/** First the message is read, then someone types, then the answer comes. */
const TYPING_MS = 1200;
const REPLY_MS = 2800;
/** Who notices first in a group; a private chat answers as its own contact. */
const GROUP_REPLIER: Record<string, string> = { [RECEPTION_CHAT]: "لميس" };

function addMessage(chatId: string, from: string, text: string) {
  const message: WhatsAppDayMessage = {
    id: uid("wa"),
    from,
    text,
    t: currentRiyadhMessageTime(),
    pinned: false,
  };
  whatsappDrafts.set((s) => ({
    ...s,
    sent: { ...s.sent, [chatId]: [...(s.sent[chatId] ?? []), message] },
  }));
}
/** Anything can be typed; each chat answers once, and nothing in the story depends on it. */
export function sendWhatsAppMessage(
  chat: Pick<ParsedWhatsAppChat, "id" | "name" | "isGroup">,
  from: string,
  text: string,
) {
  addMessage(chat.id, from, text);
  const reply = replyTo(chat.id, text);
  const replier = chat.isGroup ? (GROUP_REPLIER[chat.id] ?? "لمى") : chat.name;
  const due = () => {
    const sent = whatsappDrafts.get().sent[chat.id] ?? [];
    // Empty means the phone was started over while the reply was on its way.
    return (
      sent.length > 0 && !sent.some((message) => message.text === reply && message.from === replier)
    );
  };
  const typing = (on: boolean) =>
    whatsappLive.set((s) => ({
      ...s,
      typing: on ? [...s.typing, chat.id] : s.typing.filter((id) => id !== chat.id),
    }));
  setTimeout(() => {
    if (due()) typing(true);
  }, TYPING_MS);
  setTimeout(() => {
    typing(false);
    if (!due()) return;
    addMessage(chat.id, replier, reply);
    if (whatsappLive.get().openChat === chat.id) return;
    whatsappDrafts.set((s) => ({
      ...s,
      away: { ...s.away, [chat.id]: (s.away[chat.id] ?? 0) + 1 },
    }));
    whatsappLive.set({
      incoming: {
        id: uid("wa-in"),
        chatId: chat.id,
        title: chat.name,
        body: chat.isGroup ? `${replier}: ${reply}` : reply,
      },
    });
  }, REPLY_MS);
}

/** Sent, delivered, read. The time it was sent is in the id `uid` gave it. */
export function Ticks({ id, className }: { id: string; className: string }) {
  const sentAt = /^wa-([0-9a-z]+)-/.exec(id)?.[1];
  const [age, setAge] = useState(() =>
    sentAt ? Date.now() - parseInt(sentAt, 36) : Number.POSITIVE_INFINITY,
  );
  useEffect(() => {
    if (!sentAt || age >= READ_MS) return;
    const timer = setTimeout(
      () => setAge(Date.now() - parseInt(sentAt, 36)),
      (age < DELIVERED_MS ? DELIVERED_MS : READ_MS) - age,
    );
    return () => clearTimeout(timer);
  }, [age, sentAt]);
  if (age < DELIVERED_MS) return <Check className={`${className} text-foreground/55`} />;
  return (
    <CheckCheck
      data-read={age >= READ_MS}
      className={`${className} ${age >= READ_MS ? "text-whatsapp-read" : "text-foreground/55"}`}
    />
  );
}
const DELIVERED_MS = 400;
const READ_MS = 1100;

const Tap = (props: React.ComponentProps<typeof Button>) => (
  <Button variant="ios" size="unstyled" type="button" {...props} />
);

/* ───────── Composer ───────── */
export function WhatsAppComposer({
  onSend,
  onAttach,
  onCamera,
}: {
  onSend: (text: string) => void;
  onAttach: () => void;
  onCamera: () => void;
}) {
  const [text, setText] = useState("");
  const [recording, setRecording] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (recording === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [recording]);
  const seconds = recording === null ? 0 : Math.max(1, Math.round((now - recording) / 1000));
  if (recording !== null)
    return (
      <div
        data-testid="whatsapp-recording"
        className="wa-bar relative z-20 flex shrink-0 items-center gap-3 border-t border-foreground/6 px-3 py-2.5"
      >
        <Tap aria-label="إلغاء التسجيل" onClick={() => setRecording(null)} className="text-ios-red">
          <Trash2 className="h-5 w-5" />
        </Tap>
        <span className="flex flex-1 items-center gap-2 text-[14px]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-ios-red" />
          {arabicDigits(`0:${String(seconds).padStart(2, "0")}`)}
        </span>
        <Tap
          aria-label="إرسال الرسالة الصوتية"
          onClick={() => {
            onSend(`🎤 رسالة صوتية · ${arabicDigits(`0:${String(seconds).padStart(2, "0")}`)}`);
            setRecording(null);
          }}
          className="h-9 w-9 rounded-full bg-whatsapp-green text-hardware"
        >
          <SendHorizontal className="h-5 w-5 rotate-180" />
        </Tap>
      </div>
    );
  return (
    <form
      data-testid="whatsapp-composer"
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        onSend(text.trim());
        setText("");
      }}
      dir="ltr"
      className="wa-bar relative z-20 flex shrink-0 items-center gap-3.5 border-t border-foreground/6 px-3 py-2 text-foreground"
    >
      <Tap aria-label="إرفاق" onClick={onAttach} className="shrink-0">
        <Plus className="h-[26px] w-[26px]" />
      </Tap>
      <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[18px] bg-whatsapp-in px-2.5">
        <input
          dir="auto"
          aria-label="رسالة"
          data-testid="whatsapp-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-w-0 flex-1 rounded-[6px] bg-transparent text-right text-[16px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-whatsapp-green"
        />
        <Tap aria-label="ملصق" onClick={() => setText((t) => `${t}🐝`)}>
          <Sticker className="h-5 w-5" />
        </Tap>
      </div>
      {text.trim() ? (
        <Tap
          type="submit"
          aria-label="إرسال"
          data-testid="whatsapp-send"
          className="h-8 w-8 shrink-0 rounded-full bg-whatsapp-green text-hardware"
        >
          <SendHorizontal className="h-4 w-4 rotate-180" />
        </Tap>
      ) : (
        <>
          <Tap aria-label="الكاميرا" onClick={onCamera} className="shrink-0">
            <Camera className="h-6 w-6" />
          </Tap>
          <Tap
            aria-label="تسجيل رسالة صوتية"
            onClick={() => {
              setRecording(Date.now());
              setNow(Date.now());
            }}
            className="shrink-0"
          >
            <Mic className="h-6 w-6" />
          </Tap>
        </>
      )}
    </form>
  );
}

/* ───────── Sheets ───────── */
function SheetFrame({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col justify-end bg-hardware/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="animate-in slide-in-from-bottom-8 max-h-[80%] overflow-y-auto rounded-t-[14px] bg-whatsapp-field pb-[var(--phone-bottom-inset)]"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-[16px] font-semibold">{title}</span>
          <Tap
            aria-label="إغلاق"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-foreground/10"
          >
            <X className="h-4 w-4" />
          </Tap>
        </div>
        {children}
      </div>
    </div>
  );
}

export function AttachSheet({
  onClose,
  onOpenApp,
}: {
  onClose: () => void;
  onOpenApp?: ((t: PhoneLaunchTarget) => void) | undefined;
}) {
  const items = [
    {
      label: "الصور",
      icon: ImageIcon,
      tone: "bg-ios-blue",
      target: { appId: "photos" } as PhoneLaunchTarget,
    },
    {
      label: "الكاميرا",
      icon: Camera,
      tone: "bg-icon-steel",
      target: { appId: "camera" } as PhoneLaunchTarget,
    },
    {
      label: "مستند",
      icon: FileText,
      tone: "bg-serb-violet",
      target: { appId: "files" } as PhoneLaunchTarget,
    },
    {
      label: "الموقع",
      icon: MapPin,
      tone: "bg-ios-green",
      target: { appId: "maps", focus: "tuwaiq" } as PhoneLaunchTarget,
    },
    {
      label: "جهة اتصال",
      icon: UserRound,
      tone: "bg-ios-amber",
      target: { appId: "phone", focus: "contacts" } as PhoneLaunchTarget,
    },
  ];
  return (
    <SheetFrame onClose={onClose} title="إرفاق">
      <div className="grid grid-cols-3 gap-4 px-4 pb-4">
        {items.map(({ label, icon: Icon, tone, target }) => (
          <Tap
            key={label}
            onClick={() => {
              onClose();
              onOpenApp?.(target);
            }}
            className="flex flex-col items-center gap-2 text-[12px]"
          >
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full text-icon-paper ${tone}`}
            >
              <Icon className="h-6 w-6" />
            </span>
            {label}
          </Tap>
        ))}
      </div>
    </SheetFrame>
  );
}

export function NewChatSheet({
  chats,
  onClose,
  onPick,
}: {
  chats: ParsedWhatsAppChat[];
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  return (
    <SheetFrame onClose={onClose} title="دردشة جديدة">
      <p className="px-4 pb-1 text-[12px] text-muted-foreground">جهات الاتصال على WhatsApp</p>
      {chats.map((chat) => (
        <Tap
          key={chat.id}
          data-testid={`new-chat-${chat.id}`}
          onClick={() => onPick(chat.id)}
          className="flex w-full justify-start gap-3 px-4 py-2.5 text-right"
        >
          <span className="wa-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-icon-paper">
            {chat.isGroup ? <Users className="h-5 w-5" /> : <User className="h-5 w-5" />}
          </span>
          <span dir="auto" className="self-center text-[15px]">
            {chat.name}
          </span>
        </Tap>
      ))}
    </SheetFrame>
  );
}

/* ───────── Updates (status) tab ───────── */
export function UpdatesTab({
  onOpenApp,
}: {
  onOpenApp?: ((t: PhoneLaunchTarget) => void) | undefined;
}) {
  return (
    <div data-testid="whatsapp-updates" className="px-4">
      <h2 className="mt-2 mb-2 text-[20px] font-bold">الحالة</h2>
      <Tap
        onClick={() => onOpenApp?.({ appId: "camera" })}
        className="flex w-full justify-start gap-3 py-2 text-right"
      >
        <span className="wa-avatar relative flex h-14 w-14 items-center justify-center rounded-full text-icon-paper">
          <User className="h-7 w-7" />
          <span className="absolute -bottom-0.5 -left-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-whatsapp-green text-hardware ring-2 ring-whatsapp-list">
            <Plus className="h-3.5 w-3.5" />
          </span>
        </span>
        <span className="self-center">
          <span className="block text-[15px] font-semibold">حالتي</span>
          <span className="block text-[12px] text-muted-foreground">اضغط لإضافة حالة</span>
        </span>
      </Tap>
      <p className="py-8 text-center text-[15px] text-muted-foreground">ما فيه تحديثات جديدة</p>
    </div>
  );
}

/* ───────── Communities tab ───────── */
export function CommunitiesTab({
  chats,
  onOpenChat,
}: {
  chats: ParsedWhatsAppChat[];
  onOpenChat: (id: string) => void;
}) {
  const groups = chats.filter((c) => c.isGroup);
  return (
    <div data-testid="whatsapp-communities" className="px-4 pt-2">
      <div className="mb-3 flex items-center gap-3 border-b border-border pb-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-[16px] bg-serb-violet">
          <Users className="h-7 w-7" />
        </span>
        <div>
          <p className="text-[18px] font-bold">النادي</p>
          <p className="text-[12px] text-muted-foreground">سيشنات وفعاليات</p>
        </div>
      </div>
      {groups.map((chat) => {
        const last = chat.days.flatMap((d) => d.messages).at(-1);
        return (
          <Tap
            key={chat.id}
            data-testid={`community-group-${chat.id}`}
            onClick={() => onOpenChat(chat.id)}
            className="flex w-full justify-start gap-3 py-2.5 text-right"
          >
            <span className="wa-avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-icon-paper">
              <Users className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1 border-b border-border pb-2.5">
              <span dir="auto" className="block truncate text-[15px] font-semibold">
                {chat.name}
              </span>
              {last && (
                <span dir="auto" className="block truncate text-[12px] text-muted-foreground">
                  {last.from}: {last.text}
                </span>
              )}
            </span>
          </Tap>
        );
      })}
    </div>
  );
}
