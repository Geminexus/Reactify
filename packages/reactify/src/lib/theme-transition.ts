import { flushSync } from "react-dom";

/** Como o tema troca na tela: na hora, com fade ou abrindo em círculo a partir de um ponto. */
export type ThemeTransition = "none" | "fade" | "circle";

export interface ThemeTransitionOptions {
  /** O desenho da troca. Padrão: `"fade"`. */
  transition?: ThemeTransition | undefined;
  /** De onde o círculo abre (o centro do botão que trocou), em px da janela. */
  origin?: { x: number; y: number } | undefined;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

/**
 * Roda a troca de tema dentro de uma transição de página (View Transitions),
 * quando o navegador tem e a pessoa não pediu movimento reduzido; senão, a
 * troca é direta. A foto do tema antigo fica parada e a do novo entra por
 * cima, em 220 ms (fade) ou 320 ms (círculo): nenhum componente anima cor por
 * conta própria.
 */
export function runThemeTransition(apply: () => void, options: ThemeTransitionOptions = {}): void {
  const { transition = "fade", origin } = options;
  const doc = typeof document === "undefined" ? undefined : (document as ViewTransitionDocument);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  if (!doc?.startViewTransition || transition === "none" || reduced) {
    apply();
    return;
  }
  const root = doc.documentElement;
  root.dataset.themeTransition = transition;
  // O React precisa pintar o tema novo dentro do retorno: a foto "depois" é
  // tirada quando a função volta.
  const view = doc.startViewTransition(() => flushSync(apply));
  if (transition === "circle") {
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    void view.ready
      .then(() => {
        const style = getComputedStyle(root);
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: parseFloat(style.getPropertyValue("--duration-slow")) || 320,
            easing: style.getPropertyValue("--ease-enter").trim() || "ease-out",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      // Transição pulada (outra começou, aba escondida): o tema já trocou.
      .catch(() => {});
  }
  void view.finished
    .catch(() => {})
    .then(() => {
      delete root.dataset.themeTransition;
    });
}
