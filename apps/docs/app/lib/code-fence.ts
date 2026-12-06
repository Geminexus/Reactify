import { isValidElement, type ReactNode } from "react";

/** O bloco de código de um `pre` do MDX: o texto e a linguagem da cerca. */
export interface CodeFence {
  source: string;
  /**
   * A linguagem da cerca (` ```sh `), como o realce do kit a lê (`sh` é
   * `bash`); fora da lista dele, o bloco sai sem cor. Vazia quando a cerca
   * não diz: sem realce e sem rótulo no cabeçalho.
   */
  language: string;
}

/**
 * O bloco de código dentro de um `pre` do MDX, que chega como um `code` com
 * a classe `language-<x>` e o texto como filho. `undefined` quando o `pre`
 * não traz um `code` só de texto (um `pre` escrito à mão em JSX).
 *
 * @example codeFence(<code className="language-sh">pnpm add x{"\n"}</code>)
 * // { source: "pnpm add x", language: "sh" }
 */
export function codeFence(children: ReactNode): CodeFence | undefined {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return undefined;
  const { className, children: text } = children.props;
  if (typeof text !== "string") return undefined;
  const language = /(?:^|\s)language-(\S+)/.exec(className ?? "")?.[1] ?? "";
  return { source: text.replace(/\n+$/, ""), language };
}
