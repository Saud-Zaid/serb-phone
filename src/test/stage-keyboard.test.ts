import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function stage(coarse: boolean) {
  const viewport = Object.assign(new EventTarget(), { width: 390, height: 844, offsetTop: 0 });
  vi.stubGlobal("innerWidth", 390);
  vi.stubGlobal("innerHeight", 844);
  vi.stubGlobal("visualViewport", viewport);
  vi.stubGlobal("matchMedia", () => ({ matches: coarse }));
  const { useStageInsets } = await import("@/lib/stageInsets");
  const { result } = renderHook(() => useStageInsets());
  act(() => {
    vi.runAllTimers();
  });
  return (width: number, height: number) => {
    Object.assign(viewport, { width, height });
    act(() => {
      viewport.dispatchEvent(new Event("resize"));
      vi.runAllTimers();
    });
    return result.current?.height;
  };
}

function focusField() {
  const input = document.body.appendChild(document.createElement("input"));
  input.focus();
}

describe("stage size behind the on-screen keyboard", () => {
  it("keeps the height while a touch keyboard is open", async () => {
    const resize = await stage(true);
    focusField();
    expect(resize(390, 480)).toBe(844);
    expect(resize(390, 844)).toBe(844);
  });

  it("follows a toolbar when nothing is focused", async () => {
    const resize = await stage(true);
    expect(resize(390, 760)).toBe(760);
  });

  it("follows a desktop window while typing", async () => {
    const resize = await stage(false);
    focusField();
    expect(resize(390, 480)).toBe(480);
  });

  it("follows a rotation while typing", async () => {
    const resize = await stage(true);
    focusField();
    vi.stubGlobal("innerWidth", 844);
    expect(resize(844, 390)).toBe(390);
  });
});
