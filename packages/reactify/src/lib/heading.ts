import { createElement, type ReactElement } from "react";

import type { HeadingLevel } from "../foundations/vocabulary";

/** O elemento do nível pedido: `headingTag(3)` é `"h3"`. */
export function headingTag(level: HeadingLevel): `h${HeadingLevel}` {
  return `h${level}`;
}

/**
 * O `render` do título de uma peça do Base UI: o `h{n}` do nível, ou
 * `undefined` sem nível (o título segue o elemento padrão da peça).
 */
export function headingRender(level: HeadingLevel | undefined): ReactElement | undefined {
  return level ? createElement(headingTag(level)) : undefined;
}
