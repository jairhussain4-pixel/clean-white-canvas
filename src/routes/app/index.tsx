import { createFileRoute } from "@tanstack/react-router";

import { MemberApp } from "@/components/app/MemberApp";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "Guardian Angel sanctuary" }],
  }),
  component: MemberApp,
});
