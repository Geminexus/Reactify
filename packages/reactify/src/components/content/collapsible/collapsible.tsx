import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import {
  Collapsible as CollapsibleRoot,
  CollapsibleContent as CollapsiblePanel,
  CollapsibleTrigger,
} from "../../../primitives/collapsible";

/**
 * As partes do `Collapsible` que aceitam classe em `classNames`: `trigger` (o
 * botão que abre e fecha), `label` (o texto do botão), `chevron` (a seta),
 * `panel` (a caixa que anima a altura e recorta) e `content` (o bloco de
 * dentro, onde vai o respiro). A raiz é o `className`.
 */
export const collapsibleParts = ["trigger", "label", "chevron", "panel", "content"] as const;
export type CollapsiblePart = (typeof collapsibleParts)[number];

/** Os atributos `data-*` estáveis do `Collapsible`. */
export const collapsibleStates = [
  { part: ["root", "panel"], attr: "data-open", when: "O trecho está aberto." },
  { part: ["root", "panel"], attr: "data-closed", when: "O trecho está fechado." },
  { part: "trigger", attr: "data-panel-open", when: "O trecho que o botão controla está aberto." },
  { part: ["root", "trigger"], attr: "data-disabled", when: "O trecho não abre nem fecha." },
  { part: "root", attr: "data-block", when: "O botão ocupa a largura toda (`block`)." },
] as const satisfies readonly StateAttribute<CollapsiblePart>[];

/** O que o conteúdo (e quem chama `useCollapsible()`) recebe para agir no trecho. */
export interface CollapsibleApi {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  close: () => void;
}

const CollapsibleContext = createContext<CollapsibleApi | null>(null);

/**
 * O trecho em volta: `{ open, setOpen, toggle, close }`, para um botão do
 * conteúdo fechá-lo ou uma peça de dentro saber se está à vista. Fora de um
 * `Collapsible`, devolve `null`.
 *
 * @example
 * const section = useCollapsible();
 * <Button onClick={section?.close}>Aplicar</Button>
 */
export function useCollapsible(): CollapsibleApi | null {
  return useContext(CollapsibleContext);
}

export interface CollapsibleProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /**
   * O texto (ou nó) do botão que abre e fecha. Sem ele, a peça é só o trecho:
   * quem abre é o app (`open`) ou o conteúdo (`useCollapsible()`), e o botão
   * de fora aponta o trecho com `aria-controls` (o `panelId`).
   */
  trigger?: ReactNode;
  /** O conteúdo. Em função, recebe `{ open, setOpen, toggle, close }`. */
  children: ReactNode | ((api: CollapsibleApi) => ReactNode);
  /** Aberto, controlado pelo app. Use com `onOpenChange`. */
  open?: boolean | undefined;
  /** Aberto de início, sem controlar. Padrão: `false`. */
  defaultOpen?: boolean | undefined;
  /** Recebe o novo estado a cada abrir e fechar. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Não abre nem fecha: o botão fica apagado e fora do clique. */
  disabled?: boolean | undefined;
  /** O botão ocupa a largura toda, com a seta no fim. Padrão: `false` (do tamanho do texto). */
  block?: boolean | undefined;
  /** A seta que gira ao abrir. Padrão: `true`. */
  chevron?: boolean | undefined;
  /**
   * Mantém o conteúdo no DOM enquanto fechado (escondido): preserva o que foi
   * digitado num campo de dentro. Padrão: `false` (o conteúdo sai ao fechar).
   */
  keepMounted?: boolean | undefined;
  /** O `id` do trecho, para o `aria-controls` de um botão de fora. Sem ele, o kit gera um. */
  panelId?: string | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`collapsibleParts`). */
  classNames?: ClassNames<CollapsiblePart> | undefined;
}

/**
 * Um trecho que abre e fecha no lugar: filtros avançados, detalhes de um
 * pedido, opções que quase ninguém mexe. A altura anima e recorta o conteúdo,
 * sem salto, na duração base ao abrir e na rápida ao fechar; com movimento
 * reduzido, troca direto. O botão leva `aria-expanded` e aponta o trecho.
 * Estado controlado (`open` + `onOpenChange`) ou não (`defaultOpen`).
 *
 * Para vários trechos em que abrir um fecha o outro, use o `Accordion`; para
 * um texto longo cortado em linhas, o `ExpandableText`.
 *
 * @example
 * <Collapsible trigger="Filtros avançados">
 *   <FiltrosDoPedido />
 * </Collapsible>
 */
export function Collapsible(allProps: CollapsibleProps) {
  const {
    trigger,
    children,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
    block = false,
    chevron = true,
    keepMounted = false,
    panelId: panelIdProp,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Collapsible", allProps);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "Collapsible.open",
  });
  const generatedId = useId();
  const panelId = panelIdProp ?? generatedId;
  const hasTrigger = hasContent(trigger);
  if (!hasTrigger && openProp === undefined && typeof children !== "function") {
    warnOnce(
      "Collapsible: sem `trigger` e sem `open`, nada abre o trecho. Passe `trigger` (o botão do kit), controle com `open` + `onOpenChange`, ou abra pelo conteúdo com `useCollapsible()`.",
    );
  }
  const api = useMemo<CollapsibleApi>(
    () => ({
      open,
      setOpen: (next) => setOpen(next),
      toggle: () => setOpen((current) => !current),
      close: () => setOpen(false),
    }),
    [open, setOpen],
  );
  return (
    <CollapsibleRoot
      {...rest}
      open={open}
      onOpenChange={(next) => setOpen(next)}
      disabled={disabled}
      data-slot="collapsible"
      data-disabled={disabled || undefined}
      data-block={block || undefined}
      className={cn("flex min-w-0 flex-col", block ? "items-stretch" : "items-start", className)}
    >
      {hasTrigger && (
        <CollapsibleTrigger
          data-slot="collapsible-trigger"
          className={cn(
            "group/collapsible-trigger flex min-h-9 max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-md text-start text-ui text-foreground outline-none pointer-coarse:min-h-11",
            "transition-colors duration-(--duration-fast) focus-visible:focus-outline",
            "not-data-disabled:hover:[&_[data-slot=collapsible-label]]:underline",
            "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
            block && "w-full justify-between",
            classNames?.trigger,
          )}
        >
          <span
            data-slot="collapsible-label"
            className={cn("min-w-0 [overflow-wrap:anywhere]", classNames?.label)}
          >
            {trigger}
          </span>
          {chevron && (
            <KitIcon
              name="expand"
              data-slot="collapsible-chevron"
              className={cn(
                // A seta acompanha o painel: gira na base ao abrir e volta na rápida ao fechar.
                "text-muted-foreground transition-transform duration-(--duration-fast) ease-(--ease-exit) group-data-panel-open/collapsible-trigger:rotate-180 group-data-panel-open/collapsible-trigger:duration-(--duration-base) group-data-panel-open/collapsible-trigger:ease-(--ease-enter) motion-reduce:transition-none [&_svg]:size-4",
                classNames?.chevron,
              )}
            />
          )}
        </CollapsibleTrigger>
      )}
      <CollapsiblePanel
        id={panelId}
        keepMounted={keepMounted}
        data-slot="collapsible-panel"
        className={cn("w-full min-w-0", classNames?.panel)}
      >
        {/* O respiro vai neste bloco, e não no painel: o painel anima a altura
            até zero, e padding nele sobraria no fim do fechar. */}
        <div data-slot="collapsible-content" className={cn("min-w-0", classNames?.content)}>
          <CollapsibleContext.Provider value={api}>
            {typeof children === "function" ? children(api) : children}
          </CollapsibleContext.Provider>
        </div>
      </CollapsiblePanel>
    </CollapsibleRoot>
  );
}
