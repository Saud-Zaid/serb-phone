import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const createOscillator = vi.fn();
class FakeAudioContext {
  currentTime = 0;
  destination = {};
  createOscillator = () => {
    createOscillator();
    return { frequency: {}, connect: (to: unknown) => to, start() {}, stop() {} };
  };
  createGain = () => ({
    gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    connect() {},
  });
  close() {}
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  vi.stubGlobal("AudioContext", FakeAudioContext);
  createOscillator.mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
/** One ring is three oscillators. */
const oscillators = () => createOscillator.mock.calls.length;

async function open() {
  const { ClockApp } = await import("@/components/apps/system/ClockApp");
  return render(<ClockApp focus="timer" onOpenApp={vi.fn()} />);
}
const toggle = () => fireEvent.click(screen.getByTestId("timer-toggle"));
async function start() {
  const view = await open();
  fireEvent.click(screen.getByRole("button", { name: "١ د" }));
  toggle();
  return view;
}

describe("SPH-T06 timer", () => {
  it("condition 1: rings at its end with the Clock closed", async () => {
    (await start()).unmount();
    advance(60_000);
    expect(oscillators()).toBe(3);
  });

  it("condition 2: a finished timer offers the durations and «بدء»", async () => {
    await start();
    advance(61_000);
    expect(screen.getByTestId("timer-display")).toHaveTextContent("انتهى ⏰");
    expect(screen.getByRole("button", { name: "١ د" })).toBeInTheDocument();
    expect(screen.getByTestId("timer-toggle")).toHaveTextContent("بدء");
  });

  it("condition 3: rings once", async () => {
    const view = await start();
    advance(61_000);
    view.unmount();
    await open();
    advance(5_000);
    expect(oscillators()).toBe(3);
  });

  it("condition 3: a paused timer does not ring", async () => {
    const view = await start();
    advance(10_000);
    toggle();
    view.unmount();
    advance(120_000);
    expect(oscillators()).toBe(0);
  });
});
