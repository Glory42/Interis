import { createFileRoute } from "@tanstack/react-router";
import { legalRouteOptions } from "@/features/legal/route";

export const Route = createFileRoute("/legal/terms-tr")(legalRouteOptions("terms-tr"));
