import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import current from "@/data/lost-phone-data.json";
import { resetWhatsAppSession } from "@/lib/whatsappSession";
import { phoneSettings } from "@/lib/phoneSettings";
import { press } from "@/components/apps/system/CalculatorApp";
import { buildIndex } from "@/components/apps/system/SearchApp";
import { eventsOn } from "@/components/apps/system/CalendarApp";
import * as content from "@/data/phoneContent";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    value: () => null,
    configurable: true,
  });
});
beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  resetWhatsAppSession();
  phoneSettings.reset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Index into parsed JSON without fighting noPropertyAccessFromIndexSignature. */
const at = (value: unknown, ...path: (string | number)[]): unknown =>
  path.reduce<unknown>((v, k) => (v as Record<string | number, unknown> | undefined)?.[k], value);
const list = (value: unknown) => (Array.isArray(value) ? (value as unknown[]) : []);

function visibleStrings(value: unknown, key = ""): string[] {
  if (key === "src" || key === "meta") return [];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap((v) => visibleStrings(v, key));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => visibleStrings(v, k));
  return [];
}

const EVERYONE = [
  ...["سعود", "لميس", "نوف", "شهد", "نورة", "فرحانة"],
  ...["لمى", "لمياء", "معاذ", "فدوى", "فيصل"],
  ...["أمي", "سرب", ""],
  // Nobody in particular: they only fill the chat list.
  ...["مندوب التوصيل", "الحلاق"],
];

describe("Names", () => {
  it("uses only the approved people as senders, members and contacts", () => {
    const people = [
      ...list(at(current, "chats")).flatMap((chat) => [
        ...list(at(chat, "members")).map((m) =>
          typeof m === "string" ? m : String(at(m, "name")),
        ),
        ...list(at(chat, "days")).flatMap((day) =>
          list(at(day, "messages")).map((msg) => String(at(msg, "from"))),
        ),
      ]),
      ...content.CONTACTS.map((c) => c.name),
    ];
    for (const name of people) expect(EVERYONE).toContain(name);
  });
  it("gives no Serb meeting times and no old invite, which Saud left out", () => {
    const everything = [...visibleStrings(current), ...visibleStrings(content)].join("\n");
    expect(everything).not.toMatch(/الاثنين والثلوث|discord\.gg/);
  });
});

describe("Calculator", () => {
  const run = (keys: string[]) =>
    keys.reduce((s, k) => press(s, k), {
      display: "0",
      stored: null,
      op: null,
      fresh: true,
      lastOp: null,
    } as Parameters<typeof press>[0]).display;
  it("does real arithmetic with chaining, repeat-equals, percent and errors", () => {
    expect(run(["1", "2", "+", "3", "0", "="])).toBe("42");
    expect(run(["2", "×", "3", "+", "4", "="])).toBe("10");
    expect(run(["5", "+", "2", "=", "="])).toBe("9");
    expect(run(["0", ".", "1", "+", "0", ".", "2", "="])).toBe("0.3");
    expect(run(["2", "0", "0", "+", "1", "0", "%", "="])).toBe("220");
    expect(run(["8", "÷", "0", "="])).toBe("خطأ");
    expect(run(["9", "±"])).toBe("-9");
  });
});

describe("Calendar", () => {
  it("shows both receptions on their days and nothing that repeats", () => {
    expect(eventsOn("2026-12-06").map((e) => e.title)).toEqual(["استقبال الثامنة"]);
    expect(eventsOn("2027-01-04").map((e) => e.title)).toEqual(["استقبال التاسعة"]);
    expect(eventsOn("2027-01-11")).toEqual([]);
  });
});

function unlocked() {
  render(<SerbPhoneExperience />);
  fireEvent.click(screen.getAllByRole("button", { name: "فتح الشاشة" })[0]!);
}
function goHome() {
  fireEvent.keyDown(screen.getByRole("button", { name: "اسحب للأعلى للعودة للشاشة الرئيسية" }), {
    key: "Enter",
  });
}

describe("Every home screen and dock icon opens a working app", () => {
  const apps: [string, string][] = [
    ["الإعدادات", "settings-app"],
    ["الساعة", "clock-app"],
    ["التقويم", "calendar-app"],
    ["الطقس", "weather-app"],
    ["الخرائط", "maps-app"],
    ["الحاسبة", "calculator-app"],
    ["الكاميرا", "camera-app"],
    ["البريد", "mail-app"],
    ["App Store", "store-app"],
    ["الهاتف", "phone-app"],
    ["Safari", "safari-app"],
    ["الرسائل", "messages-app"],
    ["الموسيقى", "music-app"],
    ["بحث", "search-app"],
  ];
  it.each(apps)("%s opens and the home gesture closes it", (label, testId) => {
    unlocked();
    const home = document.querySelector(".phone-home") as HTMLElement;
    fireEvent.click(within(home).getAllByRole("button", { name: label })[0]!);
    expect(screen.getByTestId(testId)).toBeInTheDocument();
    goHome();
    expect(screen.queryByTestId(testId)).not.toBeInTheDocument();
  });

  it("opens the five story apps too", () => {
    unlocked();
    for (const [label, check] of [
      ["WhatsApp", () => screen.getByRole("navigation", { name: "WhatsApp" })],
      ["الملاحظات", () => screen.getByTestId("notes-list")],
      ["الصور", () => screen.getByTestId("photos-grid")],
      ["Discord", () => screen.getByTestId("discord-app")],
    ] as const) {
      const home = document.querySelectorAll(".phone-home");
      fireEvent.click(
        within(home[home.length - 1] as HTMLElement).getByRole("button", { name: label }),
      );
      expect(check()).toBeInTheDocument();
      goHome();
    }
  });
});

describe("Interactions inside apps", () => {
  it("Settings airplane mode and low power change the status bar", () => {
    unlocked();
    fireEvent.click(screen.getByTestId("home-app-settings"));
    fireEvent.click(screen.getByTestId("toggle-airplane"));
    expect(screen.getByTestId("status-airplane")).toBeInTheDocument();
    expect(screen.queryByTestId("status-wifi")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("settings-row-البطارية"));
    fireEvent.click(screen.getByTestId("toggle-low-power"));
    expect(document.querySelector("[data-low-power]")).not.toBeNull();
  });

  it("WhatsApp sends a typed message and opens the club community", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "WhatsApp" })[0]!);
    fireEvent.click(screen.getByTestId("whatsapp-chat-row-reception8"));
    fireEvent.change(screen.getByTestId("whatsapp-input"), {
      target: { value: "تجربة من الجوال 🐝" },
    });
    fireEvent.click(screen.getByTestId("whatsapp-send"));
    expect(screen.getAllByTestId("whatsapp-message-text").at(-1)?.textContent).toBe(
      "تجربة من الجوال 🐝",
    );
    fireEvent.click(screen.getByRole("button", { name: "العودة للمحادثات" }));
    fireEvent.click(screen.getByRole("button", { name: "المجتمعات" }));
    expect(screen.getByTestId("community-group-reception9")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "التحديثات" }));
    expect(screen.getByTestId("whatsapp-updates").textContent).toContain("ما فيه تحديثات جديدة");
  });

  it("Notes can create a note and browse folders", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "الملاحظات" })[0]!);
    fireEvent.click(screen.getByTestId("notes-compose"));
    fireEvent.change(screen.getByTestId("note-editor-input"), {
      target: { value: "فكرة: سيشن عن الوكلاء" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تم" }));
    expect(screen.getByTestId("own-note-item").textContent).toContain("فكرة: سيشن عن الوكلاء");
    fireEvent.click(screen.getByTestId("notes-folders-button"));
    fireEvent.click(screen.getByTestId("notes-folder-sarab"));
    expect(screen.getAllByTestId("note-list-title").length).toBeGreaterThan(0);
  });

  it("Files opens Serb documents and the shared tab", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "الملفات" })[0]!);
    fireEvent.click(screen.getAllByTestId("files-folder-item")[0]!);
    fireEvent.click(screen.getAllByTestId("files-doc-item")[0]!);
    expect(screen.getByTestId("file-doc-body").textContent).toContain("سرب");
    fireEvent.click(screen.getByRole("button", { name: "تم" }));
    fireEvent.click(screen.getByRole("button", { name: "مشترك" }));
    expect(screen.getByTestId("files-shared").textContent).toBe("لا توجد عناصر");
  });

  it("Search finds Noura's chat and opens it", () => {
    unlocked();
    fireEvent.click(screen.getByTestId("home-search"));
    fireEvent.change(screen.getByRole("searchbox", { name: "بحث في الجوال" }), {
      target: { value: "تبصيمك" },
    });
    fireEvent.click(screen.getAllByTestId("search-result")[0]!);
    expect(screen.getByTestId("contact-header-button").textContent).toContain("نورة");
  });

  it("Discord opens on Holberton announcements with no composer", () => {
    unlocked();
    fireEvent.click(screen.getAllByRole("button", { name: "Discord" })[0]!);
    expect(screen.getByTestId("discord-active-channel").textContent).toContain("announcement");
    expect(screen.queryByTestId("discord-input")).not.toBeInTheDocument();
  });

  it("the lock notification opens the group it comes from", () => {
    render(<SerbPhoneExperience />);
    fireEvent.click(screen.getByTestId("lock-notification-0"));
    expect(screen.getByText("مين حرك الكراسي توني عديتها")).toBeInTheDocument();
  });

  it("Clock stopwatch runs and the lock screen flashlight toggles", () => {
    vi.useFakeTimers();
    render(<SerbPhoneExperience />);
    const torch = screen.getByTestId("lock-flashlight");
    fireEvent.click(torch);
    expect(torch).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByTestId("lock-camera"));
    expect(screen.getByTestId("camera-app")).toBeInTheDocument();
    goHome();
    fireEvent.click(screen.getByTestId("home-app-clock"));
    fireEvent.click(screen.getByRole("button", { name: "ساعة الإيقاف" }));
    fireEvent.click(screen.getByTestId("stopwatch-toggle"));
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByTestId("stopwatch-display").textContent).not.toBe("٠٠:٠٠,٠٠");
  });
});
