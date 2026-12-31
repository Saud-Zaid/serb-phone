import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FilesApp } from "@/components/apps/FilesApp";
import { getFileNotification, isFileOpened, resetFileExperience } from "@/lib/fileExperience";

beforeEach(() => {
  vi.useFakeTimers();
  resetFileExperience();
});
afterEach(() => {
  cleanup();
  resetFileExperience();
  vi.useRealTimers();
});

const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const code = (digits: string) => {
  for (const name of digits) fireEvent.click(screen.getByRole("button", { name }));
};
const openFile = () => fireEvent.click(screen.getByTestId("locked-file-item"));

/** Enters codes, then leaves the app 500 ms later, during the message. */
function enterAndLeave(first: string, second?: string) {
  const view = render(<FilesApp />);
  openFile();
  code(first);
  if (second) {
    advance(400);
    code(second);
  }
  advance(500);
  view.unmount();
}
function reopen() {
  render(<FilesApp />);
  openFile();
}

describe("SPH-T14 locked file", () => {
  it("condition 1: stays open when left during the success message", () => {
    enterAndLeave("0041");
    reopen();
    expect(screen.getByTestId("file-reveal")).toBeInTheDocument();
    expect(screen.queryByTestId("passcode-dots")).not.toBeInTheDocument();
  });

  it("condition 1: the same when the second attempt opens it", () => {
    enterAndLeave("9999", "8888");
    reopen();
    expect(screen.getByTestId("file-reveal")).toBeInTheDocument();
  });

  it("condition 1: the notification still arrives", () => {
    enterAndLeave("0041");
    expect(isFileOpened()).toBe(true);
    for (let s = 0; s < 120 && getFileNotification() === null; s++) advance(1000);
    expect(getFileNotification()).not.toBeNull();
  });

  it("condition 2: a wrong code opens nothing", () => {
    enterAndLeave("9999");
    reopen();
    expect(screen.getByTestId("passcode-dots")).toBeInTheDocument();
    expect(isFileOpened()).toBe(false);
  });
});
