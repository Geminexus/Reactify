import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { useRender } from "@base-ui/react/use-render";

import { mergeSlotProps, type ClassNames, type SlotProps } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../primitives/tooltip";
import { TooltipGroupContext, useTooltipDelay } from "../../overlay/tooltip/tooltip-group";
import { useIsClipped } from "./use-is-clipped";

const GroupContext = createContext(false);

/**
 * Um provider para vários textos cortados (as células de uma tabela): os
 * tooltips dividem o atraso, e passar de um ao outro abre na hora. Sem ele,
 * cada `TruncatedText` traz o próprio provider.
 */
export function TruncatedTextGroup({ children }: { children: ReactNode }) {
  const delay = useTooltipDelay();
  return (
    <TooltipProvider delay={delay}>
      <GroupContext.Provider value>{children}</GroupContext.Provider>
    </TooltipProvider>
  );
}

/**
 * A subpeça do kit que o texto desenha, para o `slotProps`. Soma às props do
 * texto e vence os padrões do `Tooltip`.
 */
export interface TruncatedTextSlotProps {
  /** O balão com o texto inteiro: `align` e `className` (some à `classNames.tooltip`). */
  tooltip: {
    align?: "start" | "center" | "end";
    className?: string;
  };
}

export interface TruncatedTextProps
  extends Omit<ComponentProps<"span">, "children">, KitCommonProps {
  /**
   * O texto inteiro: é o que aparece no tooltip e, sem `children`, o que se
   * desenha e se mede.
   */
  text: string;
  /**
   * Conteúdo desenhado no lugar do texto (o termo da busca em destaque, um
   * trecho em negrito). É ele que o leitor de tela lê (o elemento não tem nome
   * próprio), e o `text` segue no tooltip e na medida: precisa dizer o mesmo
   * que `text`, só com formatação (como `<mark>`). Trocar `children` exige
   * trocar `text` junto.
   */
  children?: ReactNode;
  /**
   * Quantas linhas mostrar antes de cortar com reticências. Padrão `1`; com
   * mais, o texto quebra e o corte é na altura (descrição num cartão).
   */
  lines?: number;
  /** Classes extras no elemento que trunca (largura máxima, tipografia). */
  className?: string;
  /**
   * Elemento a desenhar no lugar do `<span>` (um link, o título de uma peça):
   * ele é que trunca, recebe o foco quando cortado e abre o tooltip.
   */
  render?: ReactElement;
  /** Classes por parte (`truncatedTextParts`): `tooltip`, o balão com o texto inteiro. */
  classNames?: ClassNames<TruncatedTextPart>;
  /**
   * Props da subpeça `tooltip` (`TruncatedTextSlotProps`), somadas às do
   * texto: o alinhamento do balão e a classe dele.
   *
   * @example
   * <TruncatedText text={nome} slotProps={{ tooltip: { align: "start" } }} />
   */
  slotProps?: SlotProps<TruncatedTextSlotProps>;
}

/** As partes do TruncatedText que aceitam classe em `classNames`. */
export const truncatedTextParts = ["tooltip"] as const;
export type TruncatedTextPart = (typeof truncatedTextParts)[number];

/**
 * Texto que trunca quando não cabe: em uma linha (padrão) ou em `lines`
 * linhas. Cortado, o tooltip com o texto inteiro abre no mouse e no foco (o
 * `<span>` vira parada de Tab só quando cortado); inteiro, nada muda. O texto
 * completo fica sempre no DOM para o leitor de tela. Funciona solto ou dentro
 * de um `TruncatedTextGroup`. As props nativas do `<span>` seguem para ele.
 *
 * `className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `TruncatedText`) e somam às da instância. A parte
 * `tooltip` (`truncatedTextParts`) é o balão; o texto fica no `className`.
 *
 * @example
 * <TruncatedText text={produto.descricao} lines={2} />
 */
export function TruncatedText(allProps: TruncatedTextProps) {
  const {
    text,
    children,
    lines: linesProp = 1,
    className,
    classNames,
    slotProps,
    render,
    ref,
    style,
    ...rest
  } = useKitDefaults("TruncatedText", allProps);
  // Dentro do grupo de dicas do kit (ou de um `TruncatedTextGroup`) não monta
  // provider próprio; fora, o atraso é o do `Tooltip.delay`.
  const inTruncatedGroup = useContext(GroupContext);
  const inTooltipGroup = useContext(TooltipGroupContext) !== null;
  const grouped = inTruncatedGroup || inTooltipGroup;
  const delay = useTooltipDelay();
  const [element, setElement] = useState<HTMLElement | null>(null);
  const lines = Number.isInteger(linesProp) && linesProp >= 1 ? linesProp : 1;
  // Mudar o texto ou o número de linhas muda o corte: os dois entram na medida.
  const clipped = useIsClipped(element, `${lines}\n${text}`);
  const [open, setOpen] = useState(false);
  if (lines !== linesProp) {
    warnOnce(
      `TruncatedText: \`lines\` deve ser um inteiro a partir de 1 (recebeu ${String(linesProp)}). Usando 1.`,
    );
  }
  // O ref de quem usa e o da medida, no mesmo elemento.
  const setRef = useCallback(
    (node: HTMLSpanElement | null) => {
      setElement(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // As props do elemento que trunca, iguais com e sem o tooltip em volta.
  const textProps = {
    ...rest,
    // Quem desenha o texto dentro de outra peça pode dar o `data-slot` dela.
    "data-slot": (rest as { "data-slot"?: string })["data-slot"] ?? "truncated-text",
    // Cortado, vira parada de Tab (o link já é; o `<span>` passa a ser).
    tabIndex: clipped ? 0 : undefined,
    style: lines > 1 ? { ...style, WebkitLineClamp: lines } : style,
    className: cn(
      // O recuo inicial com margem negativa deixa espaço para a cauda de
      // "j" e afins, que passa da borda à esquerda e o `overflow` cortaria;
      // o texto fica no mesmo lugar.
      "-ms-[0.125em] min-w-0 rounded-sm ps-[0.125em] focus-visible:focus-outline",
      // Em mais de uma linha, o texto quebra e o corte é na altura (o
      // número de linhas vem no `style`).
      lines > 1
        ? "[display:-webkit-box] overflow-hidden break-words [-webkit-box-orient:vertical]"
        : "block truncate",
      className,
    ),
  };
  // Inteiro, o texto sai sem o `Tooltip`, que nunca abriria: numa tabela cheia,
  // cada célula que cabe deixa de montar a raiz do tooltip a cada render. O
  // `render` (link) recebe as props pela mesma mescla do gatilho.
  const plain = useRender({
    defaultTagName: "span",
    render,
    ref: setRef,
    props: { ...textProps, children: children ?? text },
  });
  // Deixou de cortar com a dica aberta: ela não volta aberta sozinha quando
  // o texto cortar de novo (ajuste de estado no render).
  if (!clipped && open) setOpen(false);
  if (!clipped) return plain;

  const tooltipLayer = mergeSlotProps<TruncatedTextSlotProps["tooltip"]>(
    { className: cn("text-meta break-words", classNames?.tooltip) },
    slotProps?.tooltip,
  );
  const tooltip = (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger
        {...textProps}
        ref={setRef}
        render={render ?? <span />}
        // O atraso vale também dentro do grupo (um `KitDefaults` aninhado muda o do grupo).
        delay={delay}
      >
        {children ?? text}
      </TooltipTrigger>
      <TooltipContent align={tooltipLayer.align} className={tooltipLayer.className}>
        {text}
      </TooltipContent>
    </Tooltip>
  );

  return grouped ? tooltip : <TooltipProvider delay={delay}>{tooltip}</TooltipProvider>;
}
