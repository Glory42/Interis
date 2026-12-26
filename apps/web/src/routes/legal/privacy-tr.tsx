import { createFileRoute } from "@tanstack/react-router";
import { legalRouteOptions } from "@/features/legal/route";

export const Route = createFileRoute("/legal/privacy-tr")(legalRouteOptions("privacy-tr"));
