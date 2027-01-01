import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MailApp, mailStore } from "@/components/apps/system/MailApp";

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const goTo = (box: string) => {
  click(/^رجوع/);
  fireEvent.click(screen.getByTestId(`mailbox-${box}`));
};
const openRow = (id: string) => fireEvent.click(screen.getByTestId(`mail-row-${id}`));
const deleteThenRestore = (box: "inbox" | "sent", id: string) => {
  goTo(box);
  openRow(id);
  click("حذف");
  goTo("trash");
  openRow(id);
  click("استرجاع");
};

afterEach(cleanup);

describe("SPH-T09 mail restore", () => {
  it("returns a sent mail to Sent, without the Inbox toast", () => {
    const sent = { ...mailStore.get().items[0]!, id: "sent-1", box: "sent" as const };
    mailStore.set((s) => ({ items: [...s.items, sent] }));
    render(<MailApp />);
    deleteThenRestore("sent", sent.id);
    expect(screen.queryByText("تم الاسترجاع للوارد")).toBeNull();
    goTo("sent");
    expect(screen.getByTestId(`mail-row-${sent.id}`)).toBeTruthy();
  });

  it("still returns an inbox mail to Inbox, with the toast", () => {
    render(<MailApp />);
    const mail = mailStore.get().items.find((m) => m.box === "inbox")!;
    deleteThenRestore("inbox", mail.id);
    expect(screen.getByText("تم الاسترجاع للوارد")).toBeTruthy();
    goTo("inbox");
    expect(screen.getByTestId(`mail-row-${mail.id}`)).toBeTruthy();
  });
});
