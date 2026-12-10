/**
 * A família de um papel tipográfico lida pelo token dele, para o elemento que
 * já leva uma família fixa de utilitário (o `font-mono` de um primitivo, o
 * `font-sans` do `Button`). A regra de base do papel (`typography.css`) perde
 * para o utilitário; esta classe entra no `cn` no lugar dele, e o token
 * `--text-<papel>--font-family` do app volta a chegar ao elemento. Sem o token,
 * vale a família de antes.
 */

/** Família do papel `code`: `--text-code--font-family`, senão a mono. */
export const codeFamilyClass = "font-[family-name:var(--text-code--font-family,var(--font-mono))]";

/** Família do papel `label`: `--text-label--font-family`, senão a sans. */
export const labelFamilyClass =
  "font-[family-name:var(--text-label--font-family,var(--font-sans))]";

/**
 * O parágrafo de dentro de uma peça, sem papel próprio, no tamanho e na
 * entrelinha da peça. A camada base opcional (`styles/base.css`) põe o `p` sem
 * papel no `body`; esta classe o devolve à herança. Vai antes das classes do
 * app no `cn`: escrita como utilitário de tamanho e de entrelinha (não como
 * propriedade arbitrária), o `cn` a troca pelo tamanho que o app passar
 * (`text-lg`, `text-meta`), em vez de deixar a ordem do CSS decidir.
 */
export const inheritTextClass = "text-[length:inherit] leading-[inherit]";
