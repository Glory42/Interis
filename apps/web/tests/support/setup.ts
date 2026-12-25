import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { resetLocaleRuntimeForTests } from "@/features/locale/locale-runtime";
import { server } from "./msw/server";

// The default 1s query timeout is too tight under CI load (coverage
// instrumentation + other jobs on the runner), which produced real flakes.
configure({ asyncUtilTimeout: 5000 });

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  window.localStorage.clear();
  resetLocaleRuntimeForTests();
  document.documentElement.removeAttribute("data-theme-id");
});

afterAll(() => {
  server.close();
});
