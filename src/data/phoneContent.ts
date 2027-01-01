/**
 * Local content for the built-in iPhone apps (Mail, Calendar, Phone, Messages, Safari,
 * Music, App Store, Maps, Weather, Clock). Story apps keep reading lost-phone-data.json;
 * this file only adds what those apps have no JSON section for. No network, no secrets.
 */
import type { PhoneLaunchTarget } from "@/types/iphone";

export const SIGNATURE = "سعود";

/* ───────────── Contacts ───────────── */
export interface Contact {
  id: string;
  name: string;
  subtitle: string;
  phone: string;
  chat?: string;
  favorite?: boolean;
}
export const CONTACTS: Contact[] = [
  {
    id: "mom",
    name: "أمي",
    subtitle: "❤️",
    phone: "+966 5• ••• ••07",
    chat: "mom",
    favorite: true,
  },
  {
    id: "lama",
    name: "لمى",
    subtitle: "النادي",
    phone: "+966 5• ••• ••18",
    chat: "lama",
    favorite: true,
  },
  {
    id: "noura",
    name: "نورة",
    subtitle: "النادي",
    phone: "+966 5• ••• ••12",
    chat: "noura",
    favorite: true,
  },
  { id: "lamees", name: "لميس", subtitle: "النادي", phone: "+966 5• ••• ••34" },
  { id: "nouf", name: "نوف", subtitle: "النادي", phone: "+966 5• ••• ••27" },
  { id: "shahd", name: "شهد", subtitle: "النادي", phone: "+966 5• ••• ••50" },
  { id: "farhana", name: "فرحانة", subtitle: "النادي", phone: "+966 5• ••• ••43" },
];

export interface RecentCall {
  id: string;
  contact: string;
  kind: "missed" | "incoming" | "outgoing";
  count?: number;
  when: string;
  via: string;
}
export const RECENT_CALLS: RecentCall[] = [
  { id: "c1", contact: "noura", kind: "missed", when: "الاثنين 4 يناير", via: "جوال" },
  { id: "c2", contact: "mom", kind: "missed", count: 3, when: "6 ديسمبر", via: "جوال" },
];
export const VOICEMAILS = [
  {
    id: "vm1",
    contact: "mom",
    when: "5 ديسمبر",
    duration: 12,
    transcript: "سعود يمه… الساعة صارت ١٢ إلا ربع. تعال نم بالبيت، فراشك جاهز 🤍",
  },
];

/* ───────────── Mail ───────────── */
export type MailBox = "inbox" | "sent" | "trash";
export interface MailItem {
  id: string;
  box: MailBox;
  from: string;
  to: string;
  subject: string;
  date: string;
  order: number;
  body: string;
  unread?: boolean;
  flagged?: boolean;
  attachment?: { name: string; target: PhoneLaunchTarget };
  action?: { label: string; target: PhoneLaunchTarget };
}
export const MAIL: MailItem[] = [
  {
    id: "holberton-invite",
    box: "inbox",
    from: "Holberton School",
    to: "سعود",
    subject: "Welcome to Holberton School — your Discord invite 📩",
    date: "1 نوفمبر",
    order: 40,
    body: "Hi Saud,\n\nWelcome to Holberton School!\nYour invitation to the Campus — Saudi Arabia Discord server is ready. Announcements, help channels and class rooms all live there.\n\nSee you on campus,\nThe Holberton Team",
    action: {
      label: "فتح Discord",
      target: { appId: "discord", discordServerId: "holberton", discordChannelId: "announcements" },
    },
  },
  {
    id: "promo",
    box: "trash",
    from: "عروض الإلكترونيات",
    to: "سعود",
    subject: "خصم ٣٠٪ على كروت الشاشة 🔥",
    date: "28 نوفمبر",
    order: 20,
    body: "لا تفوّت العرض! كروت شاشة بأسعار ما تتكرر.\n\n(سعود: مغري للتدريب… بس لا 🫠)",
  },
];

/* ───────────── Calendar ───────────── */
export type EventTone = "violet" | "cyan" | "amber" | "green" | "coral";
export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  start: string;
  end?: string;
  allDay?: boolean;
  location?: string;
  notes?: string;
  tone: EventTone;
  link?: { label: string; target: PhoneLaunchTarget };
}
export const CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: "reception8",
    title: "استقبال الثامنة",
    date: "2026-12-06",
    start: "",
    allDay: true,
    tone: "amber",
    link: {
      label: "فتح القروب",
      target: { appId: "whatsapp", whatsappChatId: "reception8" },
    },
  },
  {
    id: "reception9",
    title: "استقبال التاسعة",
    date: "2027-01-04",
    start: "",
    allDay: true,
    tone: "coral",
    link: {
      label: "فتح القروب",
      target: { appId: "whatsapp", whatsappChatId: "reception9" },
    },
  },
  {
    id: "tuesday9",
    title: "🤫",
    date: "2027-01-05",
    start: "",
    allDay: true,
    tone: "violet",
  },
];

/* ───────────── Messages (SMS / iMessage) ───────────── */
export interface SmsThread {
  id: string;
  name: string;
  imessage: boolean;
  messages: { from: "me" | "them"; text: string; t: string }[];
}
export const SMS_THREADS: SmsThread[] = [
  {
    id: "carrier",
    name: "مزوّد الخدمة",
    imessage: false,
    messages: [
      { from: "them", t: "الخميس", text: "استهلكت ٨٠٪ من باقة البيانات. للتجديد أرسل ١ إلى ٩٠٠." },
    ],
  },
];

/* ───────────── Safari ───────────── */
export interface WebPage {
  id: string;
  title: string;
  url: string;
  summary: string[];
  internal?: { label: string; target: PhoneLaunchTarget };
}
export const WEB_PAGES: WebPage[] = [
  {
    id: "attention",
    title: "Attention Is All You Need",
    url: "https://arxiv.org/abs/1706.03762",
    summary: [
      "ورقة 2017 اللي قدّمت معمارية Transformer.",
      "فكرتها: المودل يشوف الجملة كلها مرة وحدة ويحدد لكل كلمة وش الكلمات اللي لازم ينتبه لها.",
    ],
  },
  {
    id: "ollama",
    title: "Ollama — شغّل مودلات لغوية محليًا",
    url: "https://ollama.com",
    summary: ["أداة تشغّل مودلات لغوية مفتوحة على جهازك بدون إنترنت."],
  },
  {
    id: "hf-models",
    title: "Hugging Face — Models",
    url: "https://huggingface.co/models",
    summary: ["مكتبة ضخمة من المودلات المفتوحة."],
  },
  {
    id: "prompting",
    title: "دليل كتابة البرومبت",
    url: "https://www.promptingguide.ai",
    summary: [
      "أساسيات: وضوح، أمثلة، وتقسيم المهمة لخطوات.",
      "ملاحظة سعود: نفس قواعدي تقريبًا 😏 — شوف ملاحظة «قواعدي في البرومبت».",
    ],
    internal: {
      label: "فتح قواعدي",
      target: { appId: "notes", noteTitle: "قواعدي في البرومبت ✍️" },
    },
  },
];
export const SAFARI_FAVORITES = ["attention", "ollama", "hf-models", "prompting"];
export const SAFARI_HISTORY = [
  { query: "كيف أدرب مودل صغير من الصفر", page: "hf-models", when: "3 يناير" },
  { query: "ollama qwen arabic", page: "ollama", when: "2 ديسمبر" },
  { query: "attention is all you need شرح بسيط", page: "attention", when: "1 ديسمبر" },
  { query: "قهوة مفتوحة الحين قريب طويق", page: null, when: "3 نوفمبر" },
];

/* ───────────── Music (synthesised locally with Web Audio) ───────────── */
export interface Track {
  id: string;
  title: string;
  artist: string;
  seconds: number;
  /** Root notes (Hz) of the looped chord progression. */
  chords: number[][];
  bpm: number;
}
export interface Playlist {
  id: string;
  title: string;
  subtitle: string;
  tone: EventTone;
  tracks: Track[];
}
export const PLAYLISTS: Playlist[] = [
  {
    id: "tuwaiq-nights",
    title: "سهر طويق 🌙",
    subtitle: "قائمة سعود · لليالي الدبلوي",
    tone: "violet",
    tracks: [
      {
        id: "t1",
        title: "٣ الفجر",
        artist: "سرب Lo-fi",
        seconds: 154,
        bpm: 70,
        chords: [
          [220, 261.6, 329.6],
          [196, 246.9, 293.7],
          [174.6, 220, 261.6],
          [196, 246.9, 293.7],
        ],
      },
      {
        id: "t2",
        title: "ماتشا ومفعولها",
        artist: "سرب Lo-fi",
        seconds: 132,
        bpm: 78,
        chords: [
          [261.6, 329.6, 392],
          [220, 261.6, 329.6],
          [246.9, 293.7, 370],
          [196, 246.9, 293.7],
        ],
      },
      {
        id: "t3",
        title: "دبلوي خمس ساعات",
        artist: "سرب Lo-fi",
        seconds: 176,
        bpm: 64,
        chords: [
          [146.8, 174.6, 220],
          [130.8, 164.8, 196],
          [116.5, 146.8, 174.6],
          [130.8, 164.8, 196],
        ],
      },
      {
        id: "t4",
        title: "صباحنا معكوس",
        artist: "سرب Lo-fi",
        seconds: 141,
        bpm: 84,
        chords: [
          [293.7, 370, 440],
          [329.6, 415.3, 493.9],
          [277.2, 349.2, 415.3],
          [246.9, 311.1, 370],
        ],
      },
    ],
  },
  {
    id: "focus",
    title: "تركيز · Deep Work",
    subtitle: "للسيشنات الطويلة",
    tone: "cyan",
    tracks: [
      {
        id: "f1",
        title: "Gradient Descent",
        artist: "Beyond the Prompt",
        seconds: 188,
        bpm: 60,
        chords: [
          [110, 164.8, 220],
          [98, 146.8, 196],
        ],
      },
      {
        id: "f2",
        title: "Attention",
        artist: "Beyond the Prompt",
        seconds: 164,
        bpm: 66,
        chords: [
          [130.8, 196, 261.6],
          [146.8, 220, 293.7],
          [123.5, 185, 246.9],
        ],
      },
    ],
  },
  {
    id: "podcast",
    title: "Paper to Plain Words 🎧",
    subtitle: "بودكاست سرب",
    tone: "amber",
    tracks: [
      {
        id: "p1",
        title: "الحلقة ٣: Attention بكلام بسيط",
        artist: "سرب",
        seconds: 210,
        bpm: 56,
        chords: [[196, 246.9, 293.7]],
      },
      {
        id: "p2",
        title: "الحلقة ٢: RAG وطالب الـ open book",
        artist: "سرب",
        seconds: 186,
        bpm: 56,
        chords: [[174.6, 220, 261.6]],
      },
    ],
  },
];

/* ───────────── App Store ───────────── */
export interface StoreApp {
  id: string;
  name: string;
  developer: string;
  category: string;
  rating: number;
  blurb: string;
  description: string;
  colors: [string, string];
  installed?: boolean;
  opens?: PhoneLaunchTarget;
  update?: string;
}
export const STORE_APPS: StoreApp[] = [
  {
    id: "claude",
    name: "Claude",
    developer: "Anthropic",
    category: "الإنتاجية",
    rating: 4.7,
    colors: ["#d97757", "#b8573a"],
    blurb: "مساعد للكتابة والتحليل والبرمجة",
    description: "مساعد ذكاء اصطناعي للكتابة والتحليل ومراجعة الكود.",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    developer: "OpenAI",
    category: "الإنتاجية",
    rating: 4.8,
    colors: ["#10a37f", "#0b7a5f"],
    blurb: "اسأل، اكتب، تعلّم",
    description:
      "مساعد محادثة عام. مفيد للأسئلة السريعة وتجارب البرومبت في مسار Prompt Engineering.",
  },
  {
    id: "gemini",
    name: "Gemini",
    developer: "Google",
    category: "الإنتاجية",
    rating: 4.6,
    colors: ["#4f7cff", "#8b5cf6"],
    blurb: "مساعد Google الذكي",
    description: "مساعد ذكاء اصطناعي من Google، يتكامل مع خدماتها.",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    developer: "Perplexity AI",
    category: "مراجع",
    rating: 4.7,
    colors: ["#1f6f78", "#134e54"],
    blurb: "بحث بإجابات ومصادر",
    description: "محرك بحث يجاوب ويذكر مصادره. نستخدمه قبل نختار ورقة الأسبوع.",
  },
  {
    id: "notebooklm",
    name: "NotebookLM",
    developer: "Google",
    category: "التعليم",
    rating: 4.5,
    colors: ["#2b2b2b", "#555555"],
    blurb: "حوّل مصادرك لملاحظات وبودكاست",
    description: "ترفع أوراقك ويطلع لك ملخصات وأسئلة وحتى بودكاست صوتي. فكرة بودكاست سرب جت منه 🎧",
  },
  {
    id: "notion",
    name: "Notion",
    developer: "Notion Labs",
    category: "الإنتاجية",
    rating: 4.7,
    colors: ["#3a3a3a", "#111111"],
    blurb: "مساحة عمل للفريق",
    description: "صفحات وجداول وقوائم مهام.",
  },
  {
    id: "github",
    name: "GitHub",
    developer: "GitHub",
    category: "أدوات المطوّرين",
    rating: 4.8,
    colors: ["#30363d", "#0d1117"],
    blurb: "الكود معك وين ما رحت",
    description: "تابع الـ repos والـ pull requests من جوالك.",
    installed: true,
    update: "إشعارات أسرع للمراجعات",
  },
  {
    id: "discord",
    name: "Discord",
    developer: "Discord Inc.",
    category: "التواصل",
    rating: 4.6,
    colors: ["#5865f2", "#4752c4"],
    blurb: "سيرفرات المجتمع",
    description: "سيرفر هولبيرتون: الإعلانات وقناة Need_help.",
    installed: true,
    opens: { appId: "discord", discordServerId: "holberton", discordChannelId: "need-help" },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    developer: "WhatsApp Inc.",
    category: "التواصل",
    rating: 4.7,
    colors: ["#25d366", "#128c7e"],
    blurb: "رسائل ومكالمات",
    description: "قروبات النادي والاستقبال.",
    installed: true,
    opens: { appId: "whatsapp" },
  },
];

/* ───────────── Maps (illustrative local map, not real geography) ───────────── */
export interface MapPlace {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  tone: EventTone;
  minutes?: number;
  note?: string;
  link?: { label: string; target: PhoneLaunchTarget };
}
export const MAP_ORIGIN = { x: 520, y: 470 };
export const MAP_PLACES: MapPlace[] = [
  {
    id: "tuwaiq",
    name: "أكاديمية طويق",
    subtitle: "أنت هنا",
    x: 520,
    y: 470,
    tone: "violet",
  },
  {
    id: "home",
    name: "البيت 🏠",
    subtitle: "أمي تنتظر…",
    x: 190,
    y: 760,
    tone: "green",
    minutes: 18,
    note: "«تعال نم بالبيت»",
    link: { label: "رسالة لأمي", target: { appId: "whatsapp", whatsappChatId: "mom" } },
  },
];

/* ───────────── Weather (local demonstration data) ───────────── */
export interface WeatherCity {
  id: string;
  name: string;
  timeZone: string;
  /** Coordinates for the live forecast (Open-Meteo). */
  lat: number;
  lon: number;
  /** Local sample values, used only when the live forecast cannot be reached. */
  high: number;
  low: number;
  pattern: ("sun" | "cloud" | "partly" | "rain" | "wind")[];
}
export const WEATHER_CITIES: WeatherCity[] = [
  {
    id: "riyadh",
    name: "الرياض",
    timeZone: "Asia/Riyadh",
    lat: 24.7136,
    lon: 46.6753,
    high: 23,
    low: 11,
    pattern: ["sun", "sun", "partly", "sun", "wind", "sun", "cloud"],
  },
  {
    id: "jeddah",
    name: "جدة",
    timeZone: "Asia/Riyadh",
    lat: 21.4858,
    lon: 39.1925,
    high: 30,
    low: 22,
    pattern: ["partly", "sun", "sun", "cloud", "sun", "rain", "sun"],
  },
  {
    id: "abha",
    name: "أبها",
    timeZone: "Asia/Riyadh",
    lat: 18.2164,
    lon: 42.5053,
    high: 19,
    low: 8,
    pattern: ["cloud", "rain", "partly", "cloud", "sun", "partly", "rain"],
  },
  {
    id: "dammam",
    name: "الدمام",
    timeZone: "Asia/Riyadh",
    lat: 26.4207,
    lon: 50.0888,
    high: 24,
    low: 14,
    pattern: ["wind", "sun", "partly", "sun", "cloud", "sun", "sun"],
  },
];

/* ───────────── Clock ───────────── */
export const WORLD_CLOCKS = [
  { id: "riyadh", city: "الرياض", timeZone: "Asia/Riyadh" },
  { id: "london", city: "لندن", timeZone: "Europe/London" },
  { id: "sf", city: "سان فرانسيسكو", timeZone: "America/Los_Angeles" },
  { id: "tokyo", city: "طوكيو", timeZone: "Asia/Tokyo" },
];
export const DEFAULT_ALARMS = [
  { id: "a1", time: "06:23", label: "من أصبح أفلح", on: false },
  { id: "a2", time: "08:15", label: "الدوام", on: true },
  { id: "a3", time: "12:00", label: "بصمة خروج", on: false },
];
