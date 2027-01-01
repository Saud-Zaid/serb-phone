import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_phone/")({
  head: () => ({
    meta: [
      { title: "سرب | Serb" },
      {
        name: "description",
        content: "سرب | Serb",
      },
      { property: "og:title", content: "سرب | Serb" },
      {
        property: "og:description",
        content: "سرب | Serb",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
