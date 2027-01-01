import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SafariApp } from "@/components/apps/system/SafariApp";
import { WEB_PAGES } from "@/data/phoneContent";

afterEach(cleanup);

/** A saved page that has a path of its own. */
const page = WEB_PAGES.find((p) => /^https:\/\/[^/]+\/.*[^/]$/.test(p.url))!;
const [host] = page.url.replace("https://", "").split("/");

function visit(address: string) {
  render(<SafariApp />);
  const input = screen.getByTestId("safari-address");
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: address } });
  fireEvent.submit(input.closest("form")!);
}

describe("SPH-T12 Safari address", () => {
  it("does not show a saved page for another path on the same site", () => {
    visit(`${host}/other/path`);
    expect(screen.queryByTestId("safari-reader")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "فتح في تبويب جديد" })).toBeInTheDocument();
  });

  it.each([page.url, page.url.replace("https://", ""), `${page.url}/`, host!])(
    "still opens the saved page for %s",
    (address) => {
      visit(address);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(page.title);
    },
  );
});
