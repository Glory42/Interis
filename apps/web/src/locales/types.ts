export type WidenStrings<T> = T extends string
  ? string
  : { readonly [K in keyof T]: WidenStrings<T[K]> };
