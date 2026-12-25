import { useSyncExternalStore } from "react";
import type { Locale } from "@interis/contracts";
import { getActiveLocale, subscribeLocale } from "./locale-store";

export const useLocale = (): Locale =>
  useSyncExternalStore(subscribeLocale, getActiveLocale, getActiveLocale);
