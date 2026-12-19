import { createContext, useContext } from "react";

export type EasterEggContextValue = {
  showIntermission: () => void;
  isIntermissionOpen: boolean;
};

export const EasterEggContext = createContext<EasterEggContextValue>({
  showIntermission: () => undefined,
  isIntermissionOpen: false,
});

export const useEasterEggs = (): EasterEggContextValue => useContext(EasterEggContext);
