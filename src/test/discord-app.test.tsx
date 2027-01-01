import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import rawData from "@/data/lost-phone-data.json";
import { DiscordApp } from "@/components/apps/DiscordApp";
import { parseDiscordData } from "@/lib/discordData";
import { resetFileExperience } from "@/lib/fileExperience";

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

describe("Discord app", () => {
  it("keeps Arabic channel names left-aligned beside their icons ", () => {
    render(<DiscordApp serverId="holberton" channelId="need-help" />);
    for (const id of ["need-help"]) {
      const name = screen.getByTestId(`discord-channel-name-${id}`);
      expect(name).toHaveClass("text-left");
      expect(name).not.toHaveClass("text-right", "text-start");
      expect(name).toHaveAttribute("dir", "ltr");
      expect(name.querySelector("bdi")).toHaveAttribute("dir", "auto");
    }
    expect(screen.getByTestId("discord-active-channel")).toHaveClass("text-left");
    expect(screen.getByTestId("discord-active-channel")).toHaveAttribute("dir", "ltr");
  });

  it("keeps the line break in the holberton announcements topic and hides internal fields", () => {
    const holberton = rawData.discord.servers.find((s) => s.id === "holberton");
    const announcements = holberton?.channels.find((c) => c.id === "announcements");
    if (!announcements || !("topic" in announcements)) {
      throw new Error("Populated holberton/announcements topic required");
    }

    const { container } = render(<DiscordApp serverId="holberton" channelId="announcements" />);
    const topic = screen.getByTestId("discord-channel-topic");
    expect(topic.textContent).toBe(announcements.topic.text);
    expect(topic.className).toContain("whitespace-pre-line");
    expect(topic).toHaveAttribute("dir", "auto");
    expect(container.textContent).not.toContain("draft:");
    expect(container.textContent).not.toContain("file:لا تفتح");
    expect(container.querySelector("input, textarea")).toBeNull();
  });

  it("suppresses invite buttons on servers with invite: null and handles empty data", () => {
    const parsed = parseDiscordData({
      lock: { owner: "سعود" },
      discord: {
        servers: [
          {
            id: "no-invite",
            name: "تست",
            invite: null,
            channels: [
              {
                id: "announce",
                name: "الإعلان",
                unlocked: {
                  messages: [{ text: "سجّل هنا 👇" }],
                  copyInvite: { label: "انسخ", url: "https://example.com" },
                },
              },
            ],
          },
        ],
      },
    });
    expect(parsed.servers[0]?.channels[0]?.copyInvite).toBeNull();
    expect(parseDiscordData({})).toEqual({ owner: "", servers: [] });
  });
});
