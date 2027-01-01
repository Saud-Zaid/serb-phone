import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { NotesApp, userNotes } from "@/components/apps/NotesApp";

afterEach(() => {
  cleanup();
  userNotes.set({ notes: [], trash: [] });
  sessionStorage.clear();
});

/** Leaving the app (home, lock, switcher) unmounts it without pressing «تم». */
function writeNoteThenLeave(text: string) {
  const view = render(<NotesApp />);
  fireEvent.click(screen.getByTestId("notes-compose"));
  if (text) fireEvent.change(screen.getByTestId("note-editor-input"), { target: { value: text } });
  view.unmount();
  render(<NotesApp />);
}

describe("SPH-T10 empty new note", () => {
  it("does not keep a new note left with no text", () => {
    writeNoteThenLeave("");
    expect(screen.queryByTestId("own-note-item")).not.toBeInTheDocument();
  });

  it("keeps a note with text", () => {
    writeNoteThenLeave("فكرة");
    expect(screen.getByTestId("own-note-item")).toHaveTextContent("فكرة");
  });
});
