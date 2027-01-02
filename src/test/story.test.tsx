import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/lib/ringtone", () => ({ startRingtone: vi.fn(), stopRingtone: vi.fn() }));

import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { player } from "@/components/apps/system/MusicApp";
import { fromKey } from "@/components/apps/yat/shared";
import { CARDS, LINKS, PHOTOS, PLACES, SERB_STORY, WORDS } from "@/data/holbertonyat";
import { PLAYLISTS } from "@/data/phoneContent";
import rawData from "@/data/lost-phone-data.json";
import { resetFileExperience } from "@/lib/fileExperience";
import { whatsappDrafts, whatsappLive } from "@/lib/whatsappDrafts";
import { stopRingtone } from "@/lib/ringtone";
import {
  codeFor,
  getStory,
  reloadStory,
  setStory,
  shownDay,
  storyChats,
  storyTimesHidden,
  wrongCodeMessage,
} from "@/lib/story";
import {
  MISSED_TEXT,
  RING_MS,
  getWhatsAppSession,
  hydrateWhatsAppSession,
  resetWhatsAppSession,
  startLamaCall,
  withCallMessages,
} from "@/lib/whatsappSession";

const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const tap = (name: string | RegExp) =>
  fireEvent.click(screen.getAllByRole("button", { name }).at(-1)!);
const type = (digits: string) => {
  for (const digit of digits) fireEvent.click(screen.getByRole("button", { name: digit }));
};
const send = (text: string) => {
  fireEvent.change(screen.getByTestId("whatsapp-input"), { target: { value: text } });
  fireEvent.click(screen.getByTestId("whatsapp-send"));
};
const unlock = () => {
  fireEvent.click(screen.getAllByRole("button", { name: "فتح الشاشة" })[0]!);
  advance(1000);
};
/** The page goes away with its timers and memory; storage stays. */
function reload() {
  cleanup();
  vi.clearAllTimers();
  const readChats = sessionStorage.getItem("serb.readChats");
  resetWhatsAppSession();
  if (readChats) sessionStorage.setItem("serb.readChats", readChats);
  reloadStory();
  render(<SerbPhoneExperience />);
}
function openFile() {
  render(<SerbPhoneExperience />);
  unlock();
  fireEvent.click(screen.getByTestId("files-home-widget"));
  fireEvent.click(screen.getByTestId("locked-file-item"));
}
function start(step: Parameters<typeof setStory>[0]) {
  setStory(step);
  render(<SerbPhoneExperience />);
  unlock();
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-04T10:00:00+03:00"));
  localStorage.clear();
  sessionStorage.clear();
  reloadStory();
  resetFileExperience();
  setStory({ variant: 1 });
});
afterEach(() => {
  cleanup();
  resetFileExperience();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("The code", () => {
  it("is the scan time plus three hours, different per phone, and the chat agrees with it", () => {
    expect([0, 1, 2, 3].map(codeFor)).toEqual(["1210", "1215", "1220", "1225"]);
    for (const [variant, scan] of ["9:10", "9:15", "9:20", "9:25"].entries()) {
      const texts = storyChats(variant)
        .chats.find((chat) => chat.id === "noura")!
        .days.flatMap((day) => day.messages.map((message) => message.text));
      expect(texts.join("\n")).toContain(`بصمت ${scan}`);
      expect(texts.join("\n")).not.toContain("{scan}");
    }
  });
  it("answers each wrong code with what went wrong, and the third with the sum", () => {
    expect(wrongCodeMessage("0915", 1, 1)).toContain("هذا وقت دخوله");
    expect(wrongCodeMessage("1202", 1, 1)).toContain("هذي البوابة");
    expect(wrongCodeMessage("1200", 1, 2)).toContain("باقي له شوي");
    expect(wrongCodeMessage("1220", 1, 1)).toContain("مو رمز جوالك");
    expect(wrongCodeMessage("9999", 1, 1)).toBe("متى بصم بالمقر؟");
    expect(wrongCodeMessage("9999", 1, 2)).toBe("زد ثلاث ساعات");
    expect(wrongCodeMessage("1202", 1, 3)).toContain("1215");
  });
  it("hides story times while the real clock is before them", () => {
    expect(storyTimesHidden(1, new Date("2027-01-04T09:30:00+03:00"))).toBe(true);
    expect(storyTimesHidden(1, new Date("2027-01-04T09:47:00+03:00"))).toBe(false);
  });
  it("sends the hint to Noura and brings the visitor straight back", () => {
    openFile();
    tap("شف محادثة نورة");
    expect(screen.getAllByTestId("whatsapp-message-text").length).toBeGreaterThan(8);
    fireEvent.click(screen.getByTestId("return-to-file"));
    expect(screen.getByTestId("passcode-dots")).toBeInTheDocument();
  });
  it("never opens on a wrong code, however many", () => {
    openFile();
    for (let i = 0; i < 4; i++) {
      type("9999");
      advance(1000);
    }
    expect(getStory()).toMatchObject({ step: "code", wrongCodes: 4 });
    expect(screen.getByTestId("file-feedback").textContent).toContain("1215");
  });
});

describe("Lama's call", () => {
  function ring() {
    openFile();
    type("1215");
    advance(4000);
    expect(getWhatsAppSession().callPhase).toBe("ringing");
  }
  it("rings when the file opens, then ends on the choice", () => {
    ring();
    tap("رد");
    advance(12000);
    tap("لقيت الجوال");
    advance(20000);
    expect(getStory()).toMatchObject({ step: "choice", call: "answered" });
    tap("خله");
    expect(screen.getByText("متأكد؟ 👀")).toBeInTheDocument();
    tap("خله");
    advance(3000);
    expect(getStory().step).toBe("photos");
  });
  it("rings again after a reload in the middle", () => {
    ring();
    reload();
    expect(getStory().step).toBe("call");
    unlock();
    advance(2000);
    expect(getWhatsAppSession().callPhase).toBe("ringing");
  });
  it("leaves her message when nobody answers, and she can be called back", () => {
    ring();
    advance(RING_MS);
    expect(getStory()).toMatchObject({ step: "choice", call: "missed" });
    expect(screen.getByText(MISSED_TEXT)).toBeInTheDocument();
    const lama = storyChats().chats.find((chat) => chat.id === "lama")!;
    expect(
      withCallMessages(lama)
        .days.at(-1)
        ?.messages.map((m) => m.id),
    ).toEqual(["lama-call", "lama-message"]);
    tap("اتصل على لمى");
    advance(12000);
    expect(screen.getByRole("button", { name: "لقيت الجوال" })).toBeInTheDocument();
    tap("إنهاء المكالمة");
    expect(getStory()).toMatchObject({ step: "choice", call: "missed", calledBack: true });
    expect(
      withCallMessages(lama)
        .days.at(-1)
        ?.messages.map((m) => m.id),
    ).toEqual(["lama-call", "lama-message", "lama-returned"]);
  });
  it("can be called back from her chat too, and only while she is waiting", () => {
    start({ step: "choice", call: "missed", callTime: "10:00", callDay: "2027-01-04" });
    cleanup();
    render(<WhatsAppApp initialChatId="lama" />);
    fireEvent.click(screen.getByTestId("whatsapp-voice-call"));
    expect(getWhatsAppSession().callPhase).toBe("talking");
    act(() => resetWhatsAppSession());
    act(() => setStory({ calledBack: true }));
    fireEvent.click(screen.getByTestId("whatsapp-voice-call"));
    expect(getWhatsAppSession().callPhase).toBe("idle");
  });
  it("does not ring twice once it has ended", () => {
    ring();
    tap("رفض");
    expect(getStory().call).toBe("missed");
    reload();
    unlock();
    advance(5000);
    expect(getWhatsAppSession().callPhase).toBe("idle");
  });
  it("goes quiet with the side button and stops the music", () => {
    player.set({ trackId: PLAYLISTS[0]!.tracks[0]!.id, playing: true });
    ring();
    expect(player.get().playing).toBe(false);
    vi.mocked(stopRingtone).mockClear();
    fireEvent.click(screen.getByTestId("power-button"));
    expect(stopRingtone).toHaveBeenCalled();
    expect(getWhatsAppSession().callPhase).toBe("ringing");
  });
  it("rings without the vibration API and with storage blocked", () => {
    const block = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(block);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(block);
    hydrateWhatsAppSession();
    setStory({ step: "call" });
    act(startLamaCall);
    expect(getWhatsAppSession().callPhase).toBe("ringing");
    advance(RING_MS);
    expect(getStory().call).toBe("missed");
  });
});

describe("Inside the file", () => {
  it("accepts only the short day, and lights it up after three misses", () => {
    start({ step: "week" });
    for (const day of [/^الأحد/, /^الاثنين/, /^الثلاثاء/]) tap(day);
    const wednesday = screen.getByRole("button", { name: /^الأربعاء/ });
    expect(wednesday).toHaveClass("story-glow");
    expect(screen.queryByRole("button", { name: "كمّل" })).not.toBeInTheDocument();
    fireEvent.click(wednesday);
    tap("كمّل");
    expect(getStory().step).toBe("line");
  });
  it.each([["سارة 🐝"], ["<b>x</b> & \"'"], ["ع".repeat(40)]])("takes the name %s", (name) => {
    start({ step: "line" });
    fireEvent.change(screen.getByLabelText("كمّل السطر", { selector: "input" }), {
      target: { value: name },
    });
    tap("كمّل السطر");
    expect(screen.getByTestId("story-welcome").textContent).toBe(`هلا بـ ${name}`);
    advance(6000);
    expect(screen.getByTestId("end-card")).toBeInTheDocument();
  });
  it("can be left empty, and blank spaces are not a name", () => {
    start({ step: "line" });
    fireEvent.change(screen.getByLabelText("كمّل السطر", { selector: "input" }), {
      target: { value: "   " },
    });
    expect(screen.getByRole("button", { name: "كمّل السطر" })).toBeDisabled();
    tap("خله فاضي");
    expect(screen.getByTestId("story-welcome").textContent).toContain("نعبيه إذا شفناك");
  });
  it.each(["photos", "week", "line"] as const)("resumes at %s after a reload", (step) => {
    setStory({ step });
    reload();
    unlock();
    expect(screen.getByTestId("file-story")).toHaveAttribute("data-step", step);
  });
});

describe("The card", () => {
  it("states the attendance rules, closes to home, and comes back from its icon", () => {
    start({ step: "card" });
    const card = screen.getByTestId("end-card").textContent;
    fireEvent.click(screen.getByRole("button", { name: "نسيت تبصم؟" }));
    fireEvent.click(screen.getByRole("button", { name: "من الأسبوع الثاني" }));
    const text = screen.getByTestId("end-card").textContent;
    expect(card).not.toContain("Need_help");
    for (const fact of [
      "الاثنين 4الاستقبالبدون تبصيم",
      "من الثلاثاء 5 إلى الخميس 7 يناير، وما فيه أوف",
      "الدور الثالث هو الرسمي",
      "كل يوم مرة دخول ومرة خروج، على الجهازين.",
      "3 ساعات كاملة على الأقل",
      "من 9 الصبح إلى 9 بالليل",
      "باركودك في موقع الأكاديمية",
      "10%",
      "Need_help",
      "احضر 4 أيام على الأقل، من الأحد للخميس",
    ])
      expect(text).toContain(fact);
    expect(card).not.toContain("بيده");
    tap("تمام");
    expect(getStory().step).toBe("done");
    expect(screen.queryByTestId("end-card")).not.toBeInTheDocument();
    tap("الزبدة");
    expect(screen.getByTestId("end-card")).toBeInTheDocument();
  });
  it("brings «هولبيرتونيات» after the story only, with all its content", () => {
    start({ step: "week" });
    expect(screen.queryByTestId("home-app-holbertonyat")).not.toBeInTheDocument();
    cleanup();
    start({ step: "done" });
    // Coming back after the end opens the home screen, not the card.
    expect(screen.queryByTestId("end-card")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("home-app-holbertonyat"));
    const app = screen.getByTestId("holbertonyat-app");
    const open = (label: string) => {
      fireEvent.click(within(app).getAllByRole("button", { name: label })[0]!);
      advance(1000);
      return screen.getByTestId("yat-sheet");
    };
    const close = () => {
      tap("رجّعها مكانها");
      advance(1000);
      expect(screen.queryByTestId("yat-sheet")).not.toBeInTheDocument();
    };
    const words = open("التشيكر");
    for (const { word, meaning } of WORDS) {
      fireEvent.click(within(words).getByRole("button", { name: word }));
      expect(words).toHaveTextContent(meaning);
    }
    close();
    const cards = open("عادي ولا مو عادي؟");
    for (const { text, normal, why } of CARDS) {
      expect(screen.getByTestId("yat-card")).toHaveTextContent(text);
      fireEvent.click(within(cards).getByRole("button", { name: "عادي" }));
      expect(screen.getByRole("status")).toHaveTextContent(`${normal ? "عادي" : "مو عادي"}${why}`);
      tap(/^(اللي بعدها|خلصنا)$/);
    }
    expect(cards).toHaveTextContent("خلصت البطاقات");
    close();
    expect(open("طلعت 2 ونص بالليل")).toHaveTextContent(PHOTOS[1].line);
    close();
    expect(open("الصومعة")).toHaveTextContent(PLACES.silo.text);
    close();
    expect(open("الاستراحة")).toHaveTextContent(PLACES.rest.text);
    close();
    const serb = open("كيف طلع سرب؟");
    for (const line of SERB_STORY) expect(serb).toHaveTextContent(line);
    tap(/طيب أنا وش أضيف؟/);
    expect(screen.getByRole("status")).toHaveTextContent("قل لهم.");
  });
  it("links «هولبيرتونيات» pieces only to pieces that exist", () => {
    for (const key of Object.entries(LINKS).flatMap(([from, { to }]) => [from, to])) {
      const target = fromKey(key);
      if ("index" in target) expect(target.index, key).toBeGreaterThanOrEqual(0);
      else if (target.kind === "place") expect(PLACES[target.id], key).toBeDefined();
      else expect(key).toBe("serb");
    }
  });
  it("starts over on «العب من جديد»", () => {
    start({ step: "done" });
    tap("الزبدة");
    tap("العب من جديد");
    expect(getStory().step).toBe("code");
    expect(screen.getByTestId("lock-title")).toBeInTheDocument();
    // What the first ending opened stays, also after a reload.
    reloadStory();
    expect(getStory().finishedBefore).toBe(true);
    expect(screen.getByTestId("home-app-card")).toBeInTheDocument();
    expect(screen.getByTestId("home-app-holbertonyat")).toBeInTheDocument();
  });
  it("starts over without what the last visitor wrote, even an answer on its way", () => {
    render(<WhatsAppApp initialChatId="mom" />);
    send("هلا");
    act(() => resetFileExperience());
    advance(5000);
    expect(whatsappDrafts.get().sent).toEqual({});
    expect(whatsappLive.get().incoming).toBeNull();
  });
});

describe("Getting lost", () => {
  it("points to the group first, twice at most", () => {
    render(<SerbPhoneExperience />);
    unlock();
    const seen = () => screen.queryByText("نورة: سعود وين الملف") !== null;
    let times = 0;
    for (let i = 0, before = false; i < 120; i++) {
      advance(1000);
      if (seen() && !before) times++;
      before = seen();
    }
    expect(times).toBe(2);
  });
  it("closes one screen per browser back and never leaves the phone", () => {
    const back = () =>
      act(() => void window.dispatchEvent(new PopStateEvent("popstate", { state: null })));
    render(<SerbPhoneExperience />);
    unlock();
    tap("WhatsApp");
    advance(600);
    fireEvent.click(screen.getByTestId("whatsapp-chat-row-noura"));
    back();
    expect(screen.getByTestId("whatsapp-chat-row-noura")).toBeInTheDocument();
    back();
    advance(600);
    expect(screen.queryByTestId("whatsapp-chat-row-noura")).not.toBeInTheDocument();
    back();
    expect(screen.queryByTestId("lock-title")).not.toBeInTheDocument();
  });
  it.each([
    ["الملاحظات", () => screen.getByText("أدوات جربتها هالشهر 🧪"), "note-detail-body"],
    ["الصور", () => screen.getAllByTestId(/^photo-tile-/)[0]!, "photo-viewer"],
  ] as const)("goes back inside %s before closing it", (app, item, opened) => {
    render(<SerbPhoneExperience />);
    unlock();
    tap(app);
    advance(600);
    fireEvent.click(item());
    expect(screen.getByTestId(opened)).toBeInTheDocument();
    act(() => void window.dispatchEvent(new PopStateEvent("popstate", { state: null })));
    advance(600);
    expect(screen.queryByTestId(opened)).not.toBeInTheDocument();
    expect(item()).toBeInTheDocument();
  });
  it("answers what the visitor writes once per chat", () => {
    render(<WhatsAppApp initialChatId="noura" />);
    for (const text of ["هلا", "مين"]) {
      fireEvent.change(screen.getByTestId("whatsapp-input"), { target: { value: text } });
      fireEvent.click(screen.getByTestId("whatsapp-send"));
      advance(3000);
    }
    expect(screen.getAllByText("سعود؟ وش فيك اليوم 👀")).toHaveLength(1);
  });
});

describe("Chats that behave like a phone", () => {
  it("shows typing, then the answer; mom answers a found phone her own way", () => {
    render(<WhatsAppApp initialChatId="mom" />);
    send("لقيت الجوال");
    advance(1500);
    expect(screen.getByTestId("whatsapp-typing")).toBeInTheDocument();
    advance(1500);
    expect(screen.queryByTestId("whatsapp-typing")).not.toBeInTheDocument();
    expect(screen.getByText("مين معي؟ وين سعود؟")).toBeInTheDocument();
  });
  it("drops a banner and counts the answer when its chat is closed", () => {
    render(<SerbPhoneExperience />);
    unlock();
    tap("WhatsApp");
    advance(600);
    fireEvent.click(screen.getByTestId("whatsapp-chat-row-courier"));
    send("هلا");
    tap("العودة للمحادثات");
    advance(3000);
    expect(screen.getByTestId("file-notification").textContent).toContain("معك المندوب");
    expect(screen.getByTestId("whatsapp-unread-courier").textContent).toBe("١");
    fireEvent.click(screen.getByTestId("whatsapp-chat-row-courier"));
    tap("العودة للمحادثات");
    expect(screen.queryByTestId("whatsapp-unread-courier")).not.toBeInTheDocument();
  });
  it("calls the story's days today and yesterday only while they are", () => {
    expect(shownDay("الاثنين 4 يناير")).toBe("اليوم");
    expect(shownDay("الأحد 3 يناير")).toBe("أمس");
    vi.setSystemTime(new Date("2027-01-07T10:00:00+03:00"));
    expect(shownDay("الاثنين 4 يناير")).toBe("الاثنين 4 يناير");
    expect(shownDay("الأحد 3 يناير")).toBe("الأحد 3 يناير");
  });
});

describe("What must stay out of the phone", () => {
  const everything = JSON.stringify({ ...rawData, photos: [] });
  it("keeps the old story and private details out", () => {
    for (const gone of ["SARAB", "Glitch", "Stratum", "discord.gg", "أوبسيديان", 'لا تفتح"'])
      expect(everything).not.toContain(gone);
    expect(everything).not.toMatch(/05\d{8}|\+966\s?5\d/);
  });
  it("keeps the old characters to the cohort 8 story", () => {
    const nine = storyChats().chats.find((chat) => chat.id === "reception9")!;
    const people = nine.days.flatMap((day) => day.messages.map((message) => message.from));
    expect(new Set(people)).toEqual(new Set(["فرحانة", "لميس", "شهد", "نوف", "سعود", "نورة"]));
  });
});
