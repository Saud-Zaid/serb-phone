import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
  vi.resetModules();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function open(chatId: string, afterCall = false) {
  const session = await import("@/lib/whatsappSession");
  const { WhatsAppApp } = await import("@/components/apps/WhatsAppApp");
  if (afterCall) {
    const { setStory } = await import("@/lib/story");
    setStory({ step: "call" });
    act(session.startLamaCall);
    act(session.missLamaCall);
  }
  render(<WhatsAppApp initialChatId={chatId} />);
  act(() => vi.advanceTimersByTime(100));
}

function send() {
  fireEvent.change(screen.getByTestId("whatsapp-input"), { target: { value: "تمام" } });
  fireEvent.click(screen.getByTestId("whatsapp-send"));
}

const todayCount = () =>
  screen.queryAllByTestId("whatsapp-day-separator").filter((d) => d.textContent === "اليوم").length;

const underDivider = () =>
  screen
    .getByTestId("whatsapp-unread-divider")
    .parentElement?.querySelector("[data-message-id]")
    ?.getAttribute("data-message-id");

describe("WhatsApp dividers after sending", () => {
  it("keeps one «اليوم» when the chat already has it", async () => {
    await open("lama", true);
    expect(todayCount()).toBe(1);
    send();
    expect(todayCount()).toBe(1);
  });

  it("keeps the unread divider on the call message", async () => {
    await open("lama", true);
    expect(underDivider()).toBe("lama-message");
    send();
    expect(underDivider()).toBe("lama-message");
  });

  it("keeps the unread divider in a group", async () => {
    await open("reception9");
    const before = underDivider();
    expect(before).toBeTruthy();
    send();
    expect(underDivider()).toBe(before);
  });

  it("adds «اليوم» to a chat that has none", async () => {
    await open("mom");
    expect(todayCount()).toBe(0);
    send();
    expect(todayCount()).toBe(1);
  });
});
