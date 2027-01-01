import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { WHATSAPP_DATA } from "@/data/serbData";
import { DISCORD_DATA } from "@/lib/discordData";
import { resetFileExperience } from "@/lib/fileExperience";
import { setStory } from "@/lib/story";
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
beforeEach(() => {
  vi.useFakeTimers();
  resetFileExperience();
});
afterEach(() => {
  cleanup();
  resetFileExperience();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
describe("Realism pass 3 rules", () => {
  it("keeps one Discord server, with the help channel and the members-only one", () => {
    expect(DISCORD_DATA.servers.map((s) => s.id)).toEqual(["holberton"]);
    expect(DISCORD_DATA.servers[0]?.channels.map((c) => c.id)).toEqual(
      expect.arrayContaining(["infos-announcements", "announcements", "need-help", "serb-ai"]),
    );
    const select = vi.fn();
    render(<DiscordApp serverId="holberton" channelId="announcements" onSelectRoute={select} />);
    fireEvent.click(screen.getByTestId("discord-back"));
    fireEvent.click(screen.getByTestId("discord-channel-need-help"));
    expect(select).toHaveBeenCalledWith({ server: "holberton", channel: "need-help" });
  });
  it("identifies the owner as أنت in the group and shows each role", () => {
    const group = WHATSAPP_DATA.chats.find((c) => c.id === "reception9");
    if (!group) throw new Error("Missing group");
    render(<WhatsAppApp initialChatId={group.id} />);
    fireEvent.click(screen.getByTestId("group-header-button"));
    const names = screen.getAllByTestId("group-member-name").map((n) => n.textContent);
    expect(names).toHaveLength(6);
    expect(names).toContain("أنت");
    expect(names).not.toContain("لمى");
  });
  it("opens private contact info without invented phone/about details and counts actual images", () => {
    const mom = WHATSAPP_DATA.chats.find((c) => c.id === "mom");
    if (!mom) throw new Error("Missing mom chat");
    const data = {
      ...WHATSAPP_DATA,
      chats: [
        {
          ...mom,
          days: [
            {
              label: "",
              messages: [
                { id: "image-1", from: mom.name, text: "", t: "", pinned: false, image: true },
              ],
            },
          ],
        },
      ],
    };
    render(<WhatsAppApp initialChatId="mom" data={data} />);
    fireEvent.click(screen.getByTestId("contact-header-button"));
    expect(screen.getByTestId("whatsapp-media-count").textContent).toBe("1");
    expect(screen.queryAllByTestId("group-member-item")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "العودة للمحادثة" }));
    expect(screen.getByTestId("contact-header-button")).toBeInTheDocument();
  });
  it("sorts pinned chats first and places Lama above the older chats after a missed call", () => {
    setStory({ step: "choice", call: "missed", callTime: "10:00" });
    render(<WhatsAppApp />);
    expect(
      screen.getAllByTestId(/^whatsapp-chat-row-/).map((n) => n.getAttribute("data-testid")),
    ).toEqual(
      ["reception9", "lama", "noura", "mom", "courier", "barber", "reception8"].map(
        (id) => `whatsapp-chat-row-${id}`,
      ),
    );
  });
});
