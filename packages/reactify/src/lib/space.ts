/**
 * A escala de espaço do kit em vezes o `--spacing`: 0, 1, 2, 4, 6 e 10. Fonte
 * única do número, usada pela `Row` e pela `Stack`.
 */
export const spaceScale = { none: 0, xs: 1, sm: 2, md: 4, lg: 6, xl: 10 } as const;

/** Token da escala de espaço do kit: `none`, `xs`, `sm`, `md`, `lg` ou `xl`. */
export type SpaceToken = keyof typeof spaceScale;
