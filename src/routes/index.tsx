import { createFileRoute } from "@tanstack/react-router";

import { GuardianAngelApp } from "@/components/GuardianAngelApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Guardian Angel Test" },
      {
        name: "description",
        content: "This 30-second test reveals your Guardian Angel and tunes you in to him.",
      },
      { property: "og:title", content: "Guardian Angel Test" },
      {
        property: "og:description",
        content: "This 30-second test reveals your Guardian Angel and tunes you in to him.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <GuardianAngelApp />;
}
