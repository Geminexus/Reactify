import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { type StateAttribute } from "../../../lib/customization";
import { observeIntersection } from "../../../lib/intersection-store";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useShellState } from "../../../lib/shell-geometry";
import { cn } from "../../../lib/utils";

/** Como o conteúdo chega: sobe, só aparece, cresce ou ganha foco. */
export type RevealEffect = "rise" | "fade" | "scale" | "blur";

/** Os atributos `data-*` estáveis do `Reveal`. */
export const revealStates = [
  {
    part: "root",
    attr: "data-reveal",
    values: ["pending", "shown"],
    when: "`pending` enquanto o conteúdo espera fora da tela; `shown` depois de entrar. Sem o atributo, o conteúdo já estava à vista ao carregar e não animou.",
  },
  {
    part: "root",
    attr: "data-effect",
    values: ["rise", "fade", "scale", "blur"],
    when: "O efeito em vigor (`effect`).",
  },
  { part: "root", attr: "data-stagger", when: "Os filhos entram em sequência (`stagger`)." },
] as const satisfies readonly StateAttribute<"root">[];

// Teto da cascata: do nono filho em diante, todos entram com o oitavo. A
// sequência nunca passa de 8 passos, por maior que seja a lista.
const MAX_STAGGER_STEPS = 8;

export interface RevealProps
  extends Omit<ComponentPropsWithRef<"div">, "className">, KitCommonProps {
  /** O conteúdo que entra. Com `stagger`, cada filho direto entra na sua vez. */
  children: ReactNode;
  /**
   * Como o conteúdo chega: `rise` (sobe 12px com fade), `fade`, `scale`
   * (cresce de 96%) ou `blur` (ganha foco). Padrão: `"rise"`.
   */
  effect?: RevealEffect | undefined;
  /** Espera antes de entrar, em ms. Padrão: 0. */
  delay?: number | undefined;
  /**
   * Os filhos diretos entram em sequência: `true` usa 40 ms entre um e
   * outro; um número, esse intervalo em ms. A cascata para no oitavo passo.
   * Padrão: `false` (o bloco entra inteiro).
   */
  stagger?: boolean | number | undefined;
  /**
   * Anima só na primeira vez à vista. Com `false`, o conteúdo volta a
   * esperar quando sai da tela e entra de novo. Padrão: `true`.
   */
  once?: boolean | undefined;
  /** Fração do bloco que precisa estar à vista para entrar (0 a 1). Padrão: 0.15. */
  threshold?: number | undefined;
  /** Chamada quando o conteúdo entra (para começar um contador, um vídeo). */
  onReveal?: (() => void) | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
}

/**
 * Conteúdo que entra com movimento quando a rolagem chega nele: seções de
 * uma página de apresentação, cartões de um painel, itens de uma grade. O
 * que já está à vista ao carregar não anima (nada pisca), e o que está
 * abaixo só espera escondido depois que o navegador assume: no HTML do
 * servidor, o conteúdo está inteiro e visível. No movimento reduzido, nada
 * se esconde nem se move.
 *
 * @example
 * <Reveal stagger>
 *   <Card title="Pedidos" />
 *   <Card title="Clientes" />
 *   <Card title="Estoque" />
 * </Reveal>
 */
export function Reveal(props: RevealProps) {
  const {
    children,
    effect = "rise",
    delay = 0,
    stagger = false,
    once = true,
    threshold = 0.15,
    onReveal,
    className,
    style,
    ...rest
  } = useKitDefaults("Reveal", props);
  const { scroller } = useShellState();
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  // `idle`: nunca saiu da vista (não anima). `pending`: espera fora da tela.
  const [state, setState] = useState<"idle" | "pending" | "shown">("idle");
  // O estado fora do render, para o aviso do observer decidir sem esperar o
  // desenho; e o `onReveal` mais novo, sem refazer a observação ao trocá-lo.
  const current = useRef<"idle" | "pending" | "shown">("idle");
  const onRevealRef = useRef(onReveal);
  useLayoutEffect(() => {
    onRevealRef.current = onReveal;
  });
  const step = stagger === true ? 40 : stagger === false ? 0 : Math.max(0, stagger);

  useEffect(() => {
    if (!element) return;
    let done = false;
    const root = scroller?.contains(element) ? scroller : null;
    const unsubscribe = observeIntersection(
      element,
      (entry) => {
        if (done) return;
        if (entry.isIntersecting) {
          // Só quem esperou escondido entra com movimento.
          if (current.current === "pending") {
            current.current = "shown";
            setState("shown");
            onRevealRef.current?.();
          }
          if (once) done = true;
          return;
        }
        // Fora da tela: espera (depois de mostrado, só chega aqui sem `once`).
        current.current = "pending";
        setState("pending");
      },
      { root, threshold },
    );
    return unsubscribe;
  }, [element, scroller, once, threshold]);

  // A posição de cada filho na cascata vai no próprio elemento: o CSS ainda
  // não conta irmãos em todos os navegadores.
  useLayoutEffect(() => {
    if (!element || step === 0) return;
    Array.from(element.children).forEach((child, index) => {
      (child as HTMLElement).style.setProperty(
        "--reveal-index",
        String(Math.min(index, MAX_STAGGER_STEPS - 1)),
      );
    });
  });

  return (
    <div
      {...rest}
      ref={(node) => {
        setElement(node);
        const { ref } = rest;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      // A `Grid` com `reveal` desenha por aqui e mantém o `data-slot` dela.
      data-slot={(rest as { "data-slot"?: string })["data-slot"] ?? "reveal"}
      data-reveal={state === "idle" ? undefined : state}
      data-effect={effect}
      data-stagger={step > 0 || undefined}
      className={cn("motion-reveal", className)}
      style={
        {
          ...style,
          "--reveal-delay": `${Math.max(0, delay)}ms`,
          ...(step > 0 && { "--reveal-stagger": `${step}ms` }),
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
