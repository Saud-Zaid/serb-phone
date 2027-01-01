import { arabicDigits } from "@/lib/messageTime";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LOCK_DATA, WHATSAPP_DATA } from "@/data/serbData";
import { LockScreen } from "@/components/iphone/LockScreen";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { chatsWithUnread, totalUnreadMessages, unreadCount } from "@/lib/unread";
import { isUnlockSwipe } from "@/lib/phoneGestures";
import wallpaperUrl from "@/assets/serb-wallpaper.webp";
import lockWallpaperUrl from "@/assets/serb-wallpaper-lock.webp";

afterEach(cleanup);
describe("System-shell notification and unread rules", () => {
  it("unlocks only past 30 percent of the lock-screen height", () => {
    expect(isUnlockSwipe(240, 800)).toBe(false);
    expect(isUnlockSwipe(241, 800)).toBe(true);
    expect(isUnlockSwipe(253, 844)).toBe(false);
    expect(isUnlockSwipe(254, 844)).toBe(true);
  });
  it("shows one notification, from Noura, and one tap opens it", () => {
    const unlock = vi.fn();
    render(<LockScreen timeStr="٩:٥٣" gregorianDate="" hijriDate="" onUnlock={unlock} />);
    expect(LOCK_DATA.notifications).toHaveLength(1);
    expect(screen.getByTestId("lock-notification-0").textContent).toContain("سعود وين الملف");
    fireEvent.click(screen.getByTestId("lock-notification-0"));
    expect(unlock).toHaveBeenCalledTimes(1);
  });

  it("renders the JSON lock title without the retired wallpaper text on lock or home", () => {
    const lock = render(
      <LockScreen timeStr="٩:٥٣" gregorianDate="" hijriDate="" onUnlock={vi.fn()} />,
    );
    expect(screen.getByTestId("lock-title").textContent).toBe(LOCK_DATA.title);
    expect(screen.queryByText("Beyond the prompt")).not.toBeInTheDocument();
    expect(lock.container.querySelector("[data-wallpaper='lock']")).toHaveStyle({
      backgroundImage: `url("${lockWallpaperUrl}")`,
    });
    lock.unmount();

    const home = render(<HomeScreen onOpenApp={vi.fn()} />);
    expect(screen.queryByText("Beyond the prompt")).not.toBeInTheDocument();
    expect(home.container.querySelector("[data-wallpaper='home']")).toHaveStyle({
      backgroundImage: `url("${wallpaperUrl}")`,
    });
  });

  it("counts what came after the owner's last message, and nothing in finished chats", () => {
    const counts = Object.fromEntries(WHATSAPP_DATA.chats.map((c) => [c.id, unreadCount(c)]));
    expect(counts).toEqual({ reception9: 1, noura: 2, reception8: 0, lama: 0, mom: 0 });
  });

  it("sets the WhatsApp home icon badge to the number of unread messages", () => {
    render(<HomeScreen onOpenApp={vi.fn()} />);
    expect(chatsWithUnread()).toBe(2);
    const badge = screen
      .getByRole("button", { name: "WhatsApp" })
      .querySelector("[data-testid='badge-count-whatsapp']");
    expect(badge?.textContent).toBe(arabicDigits(totalUnreadMessages()));
    expect(totalUnreadMessages()).toBe(3);
  });
});

describe("Side buttons", () => {
  it("power turns the screen off and on, and volume buttons step the media volume", async () => {
    const {
      render: r,
      screen: s,
      fireEvent: f,
      cleanup: c,
    } = await import("@testing-library/react");
    const { SerbPhoneExperience } = await import("@/components/iphone/PhoneExperience");
    const { player } = await import("@/components/apps/system/MusicApp");
    r(<SerbPhoneExperience />);
    const off = s.getByTestId("screen-off");
    expect(off).toHaveAttribute("aria-hidden", "true");
    f.click(s.getByTestId("power-button"));
    expect(off).toHaveAttribute("aria-hidden", "false");
    f.click(s.getByTestId("power-button"));
    expect(off).toHaveAttribute("aria-hidden", "true");
    const before = player.get().volume;
    f.click(s.getByTestId("volume-down"));
    expect(player.get().volume).toBeLessThan(before);
    f.click(s.getByTestId("volume-up"));
    expect(player.get().volume).toBeCloseTo(Math.round(before * 16) / 16);
    expect(s.getByTestId("volume-hud")).toHaveAttribute("aria-hidden", "false");
    c();
  });
});
