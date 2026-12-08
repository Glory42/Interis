import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import plugin from "../../../../../tools/eslint-plugin-interis/index.js";

type TestableRule = Parameters<RuleTester["run"]>[1];

// The plugin is plain JS, so its inferred `meta.type` is `string` rather than
// ESLint's literal union. One cast at the test boundary keeps every rule call
// type-checked.
const ruleFor = (name: keyof typeof plugin.rules): TestableRule =>
  plugin.rules[name] as unknown as TestableRule;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tsParser,
    ecmaVersion: 2022,
    sourceType: "module",
  },
});

ruleTester.run("no-chained-type-assertions", ruleFor("no-chained-type-assertions"), {
  valid: [
    { code: "const value = input as Foo;" },
    { code: "const value = input as unknown;" },
    { code: "const value = input as const;" },
    {
      code: "// SAFETY: the parser validated every field before this cast.\nconst value = input as unknown as Foo;",
    },
  ],
  invalid: [
    {
      code: "const value = input as unknown as Foo;",
      errors: [{ messageId: "chained" }],
    },
    {
      code: "const value = input as any as Foo;",
      errors: [{ messageId: "chained" }],
    },
  ],
});

ruleTester.run("no-any-assertion", ruleFor("no-any-assertion"), {
  valid: [{ code: "const value = input as Foo;" }, { code: "const value = input as unknown;" }],
  invalid: [
    {
      code: "const value = input as any;",
      errors: [{ messageId: "anyAssertion" }],
    },
  ],
});

ruleTester.run("no-conditional-empty-object-spread", ruleFor("no-conditional-empty-object-spread"), {
  valid: [
    { code: "const value = { a: 1, ...(condition && { b: 2 }) };" },
    { code: "const value = { a: 1, ...(condition ? { b: 2 } : { c: 3 }) };" },
  ],
  invalid: [
    {
      code: "const value = { a: 1, ...(condition ? {} : { b: 2 }) };",
      errors: [{ messageId: "conditionalEmptySpread" }],
    },
    {
      code: "const value = { a: 1, ...(condition ? { b: 2 } : {}) };",
      errors: [{ messageId: "conditionalEmptySpread" }],
    },
  ],
});

ruleTester.run("no-focused-tests", ruleFor("no-focused-tests"), {
  valid: [
    { code: "test('a', () => {});" },
    { code: "describe('a', () => {});" },
    { code: "it.each([1])('a', () => {});" },
  ],
  invalid: [
    {
      code: "test.only('a', () => {});",
      errors: [{ messageId: "focused" }],
    },
    {
      code: "describe.only('a', () => {});",
      errors: [{ messageId: "focused" }],
    },
  ],
});

ruleTester.run("no-skipped-tests", ruleFor("no-skipped-tests"), {
  valid: [{ code: "test('a', () => {});" }, { code: "describe('a', () => {});" }],
  invalid: [
    {
      code: "test.skip('a', () => {});",
      errors: [{ messageId: "skipped" }],
    },
    {
      code: "it.skip('a', () => {});",
      errors: [{ messageId: "skipped" }],
    },
  ],
});

ruleTester.run("no-module-mocking", ruleFor("no-module-mocking"), {
  valid: [
    { code: "const fn = vi.fn();" },
    { code: "const mocked = vi.mocked(fn);" },
    {
      code: 'vi.mock("@/features/push/push-device");',
      filename: "tests/unit/features/push/push-settings.test.tsx",
      options: [{ allowFiles: ["push-settings.test.tsx"] }],
    },
  ],
  invalid: [
    {
      code: 'vi.mock("@/features/push/push-device");',
      errors: [{ messageId: "moduleMock" }],
    },
    {
      code: 'vi.doMock("@/features/media/media-cache");',
      errors: [{ messageId: "moduleMock" }],
    },
    {
      code: 'jest.unstable_mockModule("@/features/media/media-cache", () => ({}));',
      errors: [{ messageId: "moduleMock" }],
    },
    {
      code: 'mock.module("../../../src/modules/films/films.service", () => ({}));',
      errors: [{ messageId: "moduleMock" }],
    },
  ],
});

ruleTester.run("no-refetch-interval", ruleFor("no-refetch-interval"), {
  valid: [{ code: "const options = { refetchOnWindowFocus: true };" }],
  invalid: [
    {
      code: "const options = { refetchInterval: 5000 };",
      errors: [{ messageId: "refetchInterval" }],
    },
    {
      code: "const options = { 'refetchInterval': 5000 };",
      errors: [{ messageId: "refetchInterval" }],
    },
  ],
});

ruleTester.run("no-raw-fetch", ruleFor("no-raw-fetch"), {
  valid: [
    { code: 'const response = await apiRequest("/api/movies");' },
    {
      code: 'const response = await fetch("/api/uploads");',
      filename: "src/features/uploads/api.ts",
      options: [{ allowFiles: ["src/features/uploads/api.ts"] }],
    },
  ],
  invalid: [
    {
      code: 'const response = await fetch("/api/movies");',
      errors: [{ messageId: "rawFetch" }],
    },
    {
      code: 'const response = await window.fetch("/api/movies");',
      errors: [{ messageId: "rawFetch" }],
    },
  ],
});

ruleTester.run("require-async-handler", ruleFor("require-async-handler"), {
  valid: [
    {
      code: `
        const router = Router();
        router.get("/movies", asyncHandler(Controller.list));
        router.post("/movies", requireAuth, asyncHandler(Controller.create));
        router.use(requireAuth);
      `,
    },
    {
      code: `
        const router = express.Router();
        const handler = asyncHandler(Controller.list);
        router.get("/movies", handler);
      `,
    },
  ],
  invalid: [
    {
      code: `
        const router = Router();
        router.get("/movies", Controller.list);
      `,
      errors: [{ messageId: "asyncHandler" }],
    },
    {
      code: `
        const router = Router();
        router.post("/movies", requireAuth, async (request, response) => {
          response.json({});
        });
      `,
      errors: [{ messageId: "asyncHandler" }],
    },
  ],
});
