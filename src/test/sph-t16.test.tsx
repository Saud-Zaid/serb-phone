import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LockScreen } from "@/components/iphone/LockScreen";

const vibrate = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(navigator, "vibrate", { configurable: true, value: vibrate });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vibrate.mockReset();
  Reflect.deleteProperty(navigator, "vibrate");
  Reflect.deleteProperty(navigator, "userActivation");
});

/** Shows the lock screen until after its late notification arrives. */
function waitOnLockScreen(hasBeenActive: boolean) {
  Object.defineProperty(navigator, "userActivation", {
    configurable: true,
    value: { hasBeenActive },
  });
  render(<LockScreen timeStr="٩:٥٣" gregorianDate="" hijriDate="" onUnlock={vi.fn()} />);
  act(() => void vi.advanceTimersByTime(3000));
}

describe("SPH-T16 lock screen vibration", () => {
  it("does not vibrate before the first user gesture", () => {
    waitOnLockScreen(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("still vibrates after a gesture", () => {
    waitOnLockScreen(true);
    expect(vibrate).toHaveBeenCalledWith(12);
  });
});
