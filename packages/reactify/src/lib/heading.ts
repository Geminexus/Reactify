import type { HeadingLevel } from "../foundations/vocabulary";

/** O elemento do nível pedido: `headingTag(3)` é `"h3"`. */
export function headingTag(level: HeadingLevel): `h${HeadingLevel}` {
  return `h${level}`;
}
