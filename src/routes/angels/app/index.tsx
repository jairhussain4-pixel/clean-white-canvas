import { createFileRoute } from "@tanstack/react-router";

import { MemberApp } from "@/components/app/MemberApp";

export const Route = createFileRoute("/angels/app/")({
  component: () => <MemberApp />,
});
