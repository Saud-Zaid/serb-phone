import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/lib/ringtone", () => ({ startRingtone: vi.fn(), stopRingtone: vi.fn() }));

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

const session = () => import("@/lib/whatsappSession");
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

/** The page goes away with its timers and memory; storage stays. */
async function reload() {
  vi.clearAllTimers();
  cleanup();
  vi.resetModules();
  return session();
}

describe("SPH-T02 incoming call", () => {
  it("condition 1: a reload before the ring does not lose the call", async () => {
    (await session()).scheduleIncomingCall();
    advance(1000);
    const next = await reload();
    next.scheduleIncomingCall();
    advance(2000);
    expect(next.getWhatsAppSession().callPhase).toBe("ringing");
  });

  it("condition 2: a reload during the ring leaves a missed call and Lama's message", async () => {
    (await session()).scheduleIncomingCall();
    advance(2000);
    const next = await reload();
    next.hydrateWhatsAppSession();
    expect(next.getWhatsAppSession().callEvent).not.toBeNull();

    const { WHATSAPP_DATA } = await import("@/data/serbData");
    const lama = WHATSAPP_DATA.chats.find((chat) => chat.id === next.INCOMING_CALL!.chat)!;
    const ids = next.withCallMessages(lama).days.flatMap((day) => day.messages.map((m) => m.id));
    expect(ids).toContain("lama-missed-call");
    expect(ids).toContain("lama-then-message");

    next.scheduleIncomingCall();
    advance(2000);
    expect(next.getWhatsAppSession().callPhase).toBe("idle");
  });

  it("condition 3: the side button stops the ring", async () => {
    const { SerbPhoneExperience } = await import("@/components/iphone/PhoneExperience");
    const { stopRingtone } = await import("@/lib/ringtone");
    const { getWhatsAppSession } = await session();
    render(<SerbPhoneExperience />);
    fireEvent.click(screen.getAllByRole("button", { name: "فتح الشاشة" })[0]!);
    advance(2000);
    vi.mocked(stopRingtone).mockClear();

    fireEvent.click(screen.getByTestId("power-button"));
    expect(stopRingtone).toHaveBeenCalled();
    expect(getWhatsAppSession().callPhase).toBe("ringing");
    advance(10000);
    expect(getWhatsAppSession().callPhase).toBe("idle");
    expect(getWhatsAppSession().callEvent).not.toBeNull();
  });

  it("condition 4: a ringing call stops the music", async () => {
    const { PLAYLISTS } = await import("@/data/phoneContent");
    const { player } = await import("@/components/apps/system/MusicApp");
    player.set({ trackId: PLAYLISTS[0]!.tracks[0]!.id, playing: true });
    (await session()).scheduleIncomingCall();
    advance(2000);
    expect(player.get().playing).toBe(false);
  });

  it("condition 5: a call that ended does not ring again after a reload", async () => {
    const first = await session();
    first.scheduleIncomingCall();
    advance(2000);
    act(() => first.finishIncomingCall());
    const next = await reload();
    next.scheduleIncomingCall();
    advance(2000);
    expect(next.getWhatsAppSession().callPhase).toBe("idle");
  });
});
