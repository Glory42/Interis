import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";
import { queryClient } from "./lib/query-client";
import { installSafeViewTransitions } from "./lib/view-transition";
import { bootstrapStoredTheme } from "@/features/theme/theme-runtime";
import { LocaleProvider } from "@/features/locale/LocaleProvider";
import { initializeLocaleRuntime } from "@/features/locale/locale-runtime";
import { installProjectionBoothConsoleHint } from "@/features/easter-eggs/console-hint";
import "@fontsource-variable/sora";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/playfair-display";
import "@fontsource/instrument-serif";
import "./index.css";

const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  // No hover preloading: route loaders hit DB-backed endpoints, so sweeping the
  // cursor across a poster grid fired a detail fetch per poster.
  defaultPreload: false,
  defaultStructuralSharing: true,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

bootstrapStoredTheme();
initializeLocaleRuntime();
installSafeViewTransitions();
installProjectionBoothConsoleHint();

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <RouterProvider router={router} />
      </LocaleProvider>
    </QueryClientProvider>
  </StrictMode>,
);
