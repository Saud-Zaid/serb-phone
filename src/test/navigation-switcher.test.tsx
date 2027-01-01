import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// The real route tree, without the <html> shell that cannot render inside jsdom's body.
Object.assign(routeTree.options, { shellComponent: undefined });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);

function renderAt(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient: new QueryClient() },
  });
  const view = render(<RouterProvider router={router} />);
  return { router, view };
}

async function unlock() {
  const [button] = await screen.findAllByRole("button", { name: "فتح الشاشة" });
  fireEvent.click(button!);
}

/** The last .phone-home is the live one; the first is drawn behind the lock screen. */
function openFromHome(name: string) {
  const home = [...document.querySelectorAll<HTMLElement>(".phone-home")].at(-1);
  fireEvent.click(within(home!).getByRole("button", { name }));
}

async function openDiscord() {
  openFromHome("Discord");
  await screen.findByTestId("discord-app");
}

async function openNotes() {
  openFromHome("الملاحظات");
  await screen.findByTestId("notes-list");
}

function swipeHome() {
  fireEvent.keyDown(screen.getByLabelText("اسحب للأعلى للعودة للشاشة الرئيسية"), { key: "Enter" });
}

function openSwitcher() {
  fireEvent.click(screen.getByRole("button", { name: "مبدل التطبيقات" }));
}

describe("SPH-T01 navigation and app switcher", () => {
  it("condition 1: Back from Discord shows the home screen and Forward reopens Discord", async () => {
    const { router } = renderAt("/");
    await unlock();
    await openDiscord();

    router.history.back();
    await waitFor(() => expect(screen.queryByTestId("discord-app")).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe("/");
    expect(screen.queryByTestId("lock-title")).not.toBeInTheDocument();

    router.history.forward();
    expect(await screen.findByTestId("discord-app")).toBeInTheDocument();
  });

  it("condition 2: apps opened before Discord stay in the switcher", async () => {
    renderAt("/");
    await unlock();
    await openNotes();
    swipeHome();
    await openDiscord();

    openSwitcher();
    expect(screen.getByRole("button", { name: "إغلاق الملاحظات" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "إغلاق Discord" })).toBeInTheDocument();
  });

  it("condition 3: a reload after going home from Discord shows the lock screen", async () => {
    const { router, view } = renderAt("/");
    await unlock();
    await openDiscord();
    swipeHome();
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));

    const path = router.state.location.pathname;
    view.unmount();
    renderAt(path);
    expect(await screen.findByTestId("lock-title")).toBeInTheDocument();
  });

  it("condition 4: the switcher's home button shows the home screen", async () => {
    renderAt("/");
    await unlock();
    await openNotes();

    openSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "الشاشة الرئيسية" }));
    expect(screen.queryByTestId("notes-list")).not.toBeInTheDocument();
  });

  it("condition 5: a closed card's app is not shown after leaving the switcher", async () => {
    renderAt("/");
    await unlock();
    await openNotes();

    openSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "إغلاق الملاحظات" }));
    // The home bar, not the home button: the button would hide a missing onDismissApp change.
    swipeHome();
    expect(screen.queryByTestId("notes-list")).not.toBeInTheDocument();
  });

  it("condition 6: opening another app from Discord leaves the Discord URL", async () => {
    const { router } = renderAt("/");
    await unlock();
    await openNotes();
    swipeHome();
    await openDiscord();

    openSwitcher();
    const card = screen.getByRole("button", { name: "إغلاق الملاحظات" }).parentElement!;
    fireEvent.click(card.nextElementSibling!);
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(screen.queryByTestId("discord-app")).not.toBeInTheDocument();
  });

  it("condition 7: a Discord link still opens Discord unlocked", async () => {
    renderAt("/discord/serb/announce");
    expect(await screen.findByTestId("discord-app")).toBeInTheDocument();
    expect(screen.queryByTestId("lock-title")).not.toBeInTheDocument();
  });
});
