import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicThemeRegistryJs, buildThemeTokensCss } from "./theme-generation";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

export const THEME_CSS_PATH = "apps/web/src/theme-tokens.css";
export const PUBLIC_THEME_REGISTRY_PATH = "apps/web/public/theme-registry.js";

writeFileSync(resolve(ROOT, THEME_CSS_PATH), buildThemeTokensCss());
writeFileSync(resolve(ROOT, PUBLIC_THEME_REGISTRY_PATH), buildPublicThemeRegistryJs());

console.info(`Generated ${THEME_CSS_PATH} and ${PUBLIC_THEME_REGISTRY_PATH}.`);
