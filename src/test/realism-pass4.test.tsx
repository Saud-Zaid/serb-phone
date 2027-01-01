import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FilesApp } from "@/components/apps/FilesApp";
import { PhotosApp } from "@/components/apps/PhotosApp";
import { PHOTOS_DATA } from "@/data/serbData";
import { parseFileDisplayItems } from "@/lib/filesPresentation";
import { photoCountLabel, photosWithImages } from "@/lib/photoPresentation";
import { resetFileExperience, isFileOpened } from "@/lib/fileExperience";
import rawData from "@/data/lost-phone-data.json";
const originalVibrate = Object.getOwnPropertyDescriptor(navigator, "vibrate");
beforeEach(() => {
  vi.useFakeTimers();
  resetFileExperience();
});
afterEach(() => {
  cleanup();
  resetFileExperience();
  vi.useRealTimers();
  vi.restoreAllMocks();
  if (originalVibrate) Object.defineProperty(navigator, "vibrate", originalVibrate);
  else Reflect.deleteProperty(navigator, "vibrate");
});
describe("Realism pass 4", () => {
  it("lists the locked file first and opens the Serb folder", () => {
    expect(parseFileDisplayItems(rawData).map((item) => item.name)).toContain("أشياء للدفعة…");
    render(<FilesApp />);
    fireEvent.click(screen.getAllByTestId("files-folder-item")[0]!);
    expect(screen.getByRole("heading", { name: "سرب 🐝" })).toHaveClass("text-right");
    fireEvent.click(screen.getAllByRole("button", { name: "تصفح" })[0]!);
    expect(screen.getByTestId("locked-file-item")).toBeInTheDocument();
  });
  it("vibrates for 80 ms on the first wrong code and clears the dots after 400 ms", () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, "vibrate", { configurable: true, value: vibrate });
    render(<FilesApp />);
    fireEvent.click(screen.getByTestId("locked-file-item"));
    for (const digit of "9999") fireEvent.click(screen.getByRole("button", { name: digit }));
    expect(vibrate).toHaveBeenCalledWith(80);
    expect(isFileOpened()).toBe(false);
    act(() => vi.advanceTimersByTime(399));
    expect(screen.getByTestId("passcode-dots")).toHaveAttribute("data-count", "4");
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByTestId("passcode-dots")).toHaveAttribute("data-count", "0");
  });
  it("still clears wrong-code dots when vibration is unavailable", () => {
    Reflect.deleteProperty(navigator, "vibrate");
    render(<FilesApp />);
    fireEvent.click(screen.getByTestId("locked-file-item"));
    for (const digit of "9999") fireEvent.click(screen.getByRole("button", { name: digit }));
    act(() => vi.advanceTimersByTime(400));
    expect(screen.getByTestId("passcode-dots")).toHaveAttribute("data-count", "0");
  });
  it.each([
    [1, "١ صورة"],
    [2, "٢ صورتان"],
    [3, "٣ صور"],
    [10, "١٠ صور"],
    [11, "١١ صورة"],
  ] as const)("formats %i actual images as %s", (count, label) => {
    expect(photoCountLabel(count)).toBe(label);
  });
  it("counts and displays only images, skipping absent slots", () => {
    const photos = [...PHOTOS_DATA, { id: "missing", file: "PHOTO_1", url: "", sourceIndex: 0 }];
    expect(photosWithImages(photos)).toHaveLength(6);
    render(<PhotosApp photos={photos} />);
    expect(screen.getByTestId("photos-count").textContent).toBe("٦ صور");
    expect(screen.getAllByTestId(/^photo-tile-/)).toHaveLength(6);
  });
  it("closes the image viewer with a downward swipe", () => {
    render(<PhotosApp initialPhotoIndex={0} />);
    fireEvent.touchStart(screen.getByTestId("photo-viewer-stage"), {
      touches: [{ clientX: 150, clientY: 150 }],
    });
    fireEvent.touchEnd(screen.getByTestId("photo-viewer-stage"), {
      changedTouches: [{ clientX: 150, clientY: 250 }],
    });
    expect(screen.queryByTestId("photo-viewer")).not.toBeInTheDocument();
  });
});
