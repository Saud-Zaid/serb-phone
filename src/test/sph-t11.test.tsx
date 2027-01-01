import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AppStoreApp, storeState } from "@/components/apps/system/AppStoreApp";
import { STORE_APPS } from "@/data/phoneContent";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  storeState.reset();
  sessionStorage.clear();
});

const pass = (ms: number) => {
  // One step at a time, so effects that chain timers run between steps.
  for (let t = 0; t < ms; t += 220) act(() => void vi.advanceTimersByTime(220));
};
const openTab = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("SPH-T11 store download", () => {
  it("stays in progress and then done after switching tabs", () => {
    const app = STORE_APPS.find((a) => !a.installed)!;
    render(<AppStoreApp />);
    openTab("التطبيقات");
    fireEvent.click(screen.getByTestId(`store-get-${app.id}`));
    pass(220);

    openTab("التحديثات");
    openTab("التطبيقات");
    expect(screen.getByTestId(`store-progress-${app.id}`)).toBeInTheDocument();

    openTab("التحديثات");
    pass(2200);
    openTab("التطبيقات");
    expect(screen.getByTestId(`store-get-${app.id}`)).toHaveTextContent("فتح");
  });
});
