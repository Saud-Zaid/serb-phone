import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HomeScreen } from "@/components/iphone/HomeScreen";

afterEach(cleanup);

function renderHome() {
  const onOpenApp = vi.fn();
  const view = render(<HomeScreen onOpenApp={onOpenApp} onOpenReveal={vi.fn()} />);
  return { onOpenApp, page: view.container.querySelector<HTMLElement>(".home-page")! };
}

/** jsdom has no PointerEvent, so a MouseEvent carries the coordinates. */
const pointer = (target: Element, type: string, clientX: number, clientY: number) =>
  fireEvent(target, new MouseEvent(type, { bubbles: true, clientX, clientY }));

describe("SPH-T04 home gestures", () => {
  it("leaves vertical touch drags to the page, so a touch browser does not cancel the pull", () => {
    // With pan-y the browser takes a downward touch drag and sends pointercancel.
    expect(renderHome().page.style.touchAction).toBe("none");
  });

  it("still opens search on a pull and changes page on a sideways swipe", () => {
    const { onOpenApp, page } = renderHome();
    pointer(page, "pointerdown", 100, 100);
    pointer(page, "pointerup", 100, 200);
    expect(onOpenApp).toHaveBeenCalledWith({ appId: "search" });

    pointer(page, "pointerdown", 100, 100);
    pointer(page, "pointermove", 220, 100);
    pointer(page, "pointerup", 220, 100);
    expect(page.querySelector(".home-pages")).toHaveAttribute("data-page", "1");
  });

  it("gives the page dots a touch area larger than the dot", () => {
    renderHome();
    for (const dot of screen.getByTestId("home-page-dots").querySelectorAll("button")) {
      expect(dot).toHaveClass(
        "relative",
        "before:absolute",
        "before:-inset-x-1",
        "before:-inset-y-2",
      );
      expect(dot).toHaveClass("h-1.5", "w-1.5");
    }
  });
});
