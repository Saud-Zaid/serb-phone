import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CameraApp } from "@/components/apps/system/CameraApp";

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, "mediaDevices");
});

describe("SPH-T13 camera flip", () => {
  it("with the device camera on, asks for the other camera and stops the first", async () => {
    const stops = [vi.fn(), vi.fn()];
    let opened = 0;
    const getUserMedia = vi.fn(async (_: MediaStreamConstraints) => {
      const stop = stops[opened++]!;
      return { getTracks: () => [{ stop }] } as unknown as MediaStream;
    });
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const view = render(<CameraApp />);
    const press = (name: string) =>
      act(async () => void fireEvent.click(screen.getByRole("button", { name })));

    await press("استخدم كاميرا جهازك");
    await press("قلب الكاميرا");

    expect(getUserMedia.mock.calls.map(([c]) => c.video)).toEqual([
      { facingMode: "environment" },
      { facingMode: "user" },
    ]);
    expect(stops[0]).toHaveBeenCalled();
    expect(stops[1]).not.toHaveBeenCalled();
    view.unmount();
    expect(stops[1]).toHaveBeenCalled();
  });
});
