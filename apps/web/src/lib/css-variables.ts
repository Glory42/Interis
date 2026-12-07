import type { CSSProperties } from "react";

/**
 * React's CSSProperties rejects custom properties (`--foo`). This preserves
 * their literal keys instead of casting the whole style object to CSSProperties.
 */
export type CSSVariables = CSSProperties & {
  [key: `--${string}`]: string | number | undefined;
};

export const cssVariables = (variables: CSSVariables): CSSVariables => variables;
