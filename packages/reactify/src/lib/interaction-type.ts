// O tipo do último gesto da pessoa (toque, mouse, caneta ou teclado). O Base
// UI só sabe com que gesto um diálogo abriu quando o gatilho é o dele; o
// `trigger` do kit abre pelo `onClick`, e o `open` controlado, pelo estado do
// app: nos dois o `openType` chega vazio. Este registro cobre a lacuna.

let last: { type: string; at: number } | null = null;
let tracking = false;

/**
 * Liga o registro do último gesto, uma vez por documento (na captura, antes
 * de qualquer tratador da página). Chame num efeito de quem vai ler.
 */
export function trackInteractionType(): void {
  if (tracking || typeof document === "undefined") return;
  tracking = true;
  document.addEventListener(
    "pointerdown",
    (event) => {
      last = { type: event.pointerType || "mouse", at: Date.now() };
    },
    true,
  );
  document.addEventListener(
    "keydown",
    () => {
      last = { type: "keyboard", at: Date.now() };
    },
    true,
  );
}

/**
 * O tipo do gesto feito há pouco (`touch`, `mouse`, `pen` ou `keyboard`), ou
 * `""` se o último foi há mais de `maxAge` ms (padrão 1000): um diálogo que
 * abre sozinho, sem gesto, não herda o toque de um minuto atrás.
 */
export function recentInteractionType(maxAge = 1000): string {
  return last && Date.now() - last.at <= maxAge ? last.type : "";
}
