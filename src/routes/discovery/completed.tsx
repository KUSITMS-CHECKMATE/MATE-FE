import { createFileRoute } from "@tanstack/react-router";
import { CompletedTestsPage } from "@/features/discovery/ui";

export const Route = createFileRoute("/discovery/completed")({
  component: CompletedTestsPage,
});
