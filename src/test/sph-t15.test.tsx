import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { MessagesApp, smsStore } from "@/components/apps/system/MessagesApp";
import { CONTACTS, SMS_THREADS } from "@/data/phoneContent";

afterEach(() => {
  cleanup();
  smsStore.reset();
  sessionStorage.clear();
});

const contact = CONTACTS.find((c) => !SMS_THREADS.some((t) => t.name === c.name))!;
const row = () => screen.queryByTestId(`sms-thread-contact-${contact.id}`);

function startConversation() {
  const view = render(<MessagesApp />);
  fireEvent.click(screen.getByRole("button", { name: "رسالة جديدة" }));
  fireEvent.click(screen.getByText(contact.name).closest("button")!);
  expect(screen.getByTestId("messages-thread")).toBeInTheDocument();
  return view;
}
const back = () => fireEvent.click(screen.getByRole("button", { name: "رجوع: الرسائل" }));

describe("SPH-T15 empty conversation", () => {
  it("is not kept after going back without sending", () => {
    startConversation();
    back();
    expect(row()).not.toBeInTheDocument();
  });

  it("is not kept after leaving the app from inside it", () => {
    startConversation().unmount();
    render(<MessagesApp />);
    expect(row()).not.toBeInTheDocument();
  });

  it("is kept once a message is sent", () => {
    startConversation();
    fireEvent.change(screen.getByTestId("sms-input"), { target: { value: "هلا" } });
    fireEvent.click(screen.getByTestId("sms-send"));
    back();
    expect(row()).toHaveTextContent("هلا");
  });
});
