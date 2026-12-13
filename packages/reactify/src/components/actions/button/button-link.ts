import type { ComponentProps, CSSProperties } from "react";
import type { Button as ButtonPrimitive } from "@base-ui/react/button";

import { warnOnce } from "../../../lib/dev-warning";
import type { LinkRenderProps, useKit } from "../../../lib/kit-provider";

/*
 * Peças internas do `Button` em volta do elemento: o link (`href`), o `rel`, o
 * `style` composto e a descrição acessível. Nada daqui sai pela raiz.
 */

/** As props só de `<a>`: vão ao `linkRenderer` e nunca ao `<button>`. */
export type AnchorOnlyProp = "target" | "rel" | "download" | "hrefLang" | "referrerPolicy";

/** Avisa em dev que `href` e `render` vieram juntos (vale o `render`). */
export function warnLinkAndRender(href: string | undefined, render: unknown): void {
  if (href !== undefined && render !== undefined) {
    warnOnce("Button: `href` e `render` juntos; vale o `render` e o `href` é ignorado.");
  }
}

/** Os ids da descrição acessível (o do app e o do motivo), juntos; nada sem eles. */
export function describedByIds(...ids: (string | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(" ") || undefined;
}

// O `render` do botão que é link: o `linkRenderer` do app com as props do
// Base UI e as só de `<a>`, que chegam só aqui, nunca ao `<button>`.
export function linkRender(
  renderLink: ReturnType<typeof useKit>["linkRenderer"],
  href: string,
  anchor: Pick<ComponentProps<"a">, AnchorOnlyProp>,
): NonNullable<ButtonPrimitive.Props["render"]> {
  const { target, rel, download, hrefLang, referrerPolicy } = anchor;
  return (linkProps) =>
    // As props do Base UI são as de um elemento HTML; o cast duplo ajusta o
    // tipo ao `LinkRenderProps`, como nas abas.
    renderLink(href, linkProps.children, {
      ...(linkProps as unknown as LinkRenderProps),
      role: undefined,
      ...(target ? { target } : {}),
      rel: linkRel(rel, target),
      download,
      hrefLang,
      referrerPolicy,
    });
}

// O `rel` do link: em `_blank`, os tokens dados mais `noopener noreferrer`, sem
// repetir; fora dele, o dado.
function linkRel(rel: string | undefined, target: string | undefined): string | undefined {
  if (target !== "_blank") return rel;
  const tokens = new Set(rel?.split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return [...tokens].join(" ");
}

type ButtonStyle = ButtonPrimitive.Props["style"];

// O `style` do Base UI também pode ser função do estado; a cor livre do kit
// entra por baixo, e o que quem usa passa vence.
export function mergeStyle(base: CSSProperties | undefined, own: ButtonStyle): ButtonStyle {
  if (!base) return own;
  if (typeof own === "function") return (state) => ({ ...base, ...own(state) });
  return { ...base, ...own };
}
