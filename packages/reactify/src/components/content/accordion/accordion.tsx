import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { densityClass, type KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useShallowStable } from "../../../lib/use-shallow-stable";
import { cn } from "../../../lib/utils";

/** As partes do `Accordion` que aceitam classe em `classNames`. */
export const accordionParts = [
  "item",
  "header",
  "trigger",
  "icon",
  "text",
  "title",
  "description",
  "append",
  "chevron",
  "panel",
  "content",
] as const;
export type AccordionPart = (typeof accordionParts)[number];

/** Os atributos `data-*` estáveis do `Accordion`. */
export const accordionStates = [
  { part: "root", attr: "data-separated", when: "Cada item é um bloco próprio (`separated`)." },
  { part: "item", attr: "data-open", when: "O item está aberto." },
  { part: "item", attr: "data-disabled", when: "O item (ou o acordeão) está desabilitado." },
] as const satisfies readonly StateAttribute<AccordionPart | "root">[];

/** O estilo do acordeão: só fios, moldura ou fundo tonal. */
export type AccordionVariant = "plain" | "outlined" | "tonal";

/** O que o conteúdo em função recebe para agir no próprio item. */
export interface AccordionItemState {
  /** Se o item está aberto. */
  open: boolean;
  /** Fecha o item (o botão "Concluir" de dentro do painel, por exemplo). */
  close: () => void;
  /** Abre ou fecha o item. */
  toggle: () => void;
}

/** Um item do acordeão: o cabeçalho que se clica e o conteúdo que abre. */
export interface AccordionItemConfig {
  /** Chave estável do item: é o que `value` e `defaultValue` guardam. */
  id: string;
  /** O título, sempre à vista. */
  title: ReactNode;
  /** Linha de apoio abaixo do título, também sempre à vista. */
  description?: ReactNode | undefined;
  /** Ícone antes do título. */
  prependIcon?: ReactNode | undefined;
  /**
   * Conteúdo depois do título, antes da seta (um `Chip` de status, uma
   * contagem). Fica dentro do botão do cabeçalho: não ponha nada clicável.
   */
  append?: ReactNode | undefined;
  /** Não abre nem fecha. */
  disabled?: boolean | undefined;
  /**
   * O conteúdo do painel. Em função, recebe `{ open, close, toggle }` para
   * agir no item de dentro dele.
   */
  content: ReactNode | ((state: AccordionItemState) => ReactNode);
  /** Classes do item (a raiz dele), só nesta instância. */
  className?: string | undefined;
}

export interface AccordionItemProps
  extends
    Omit<AccordionItemConfig, "content">,
    Omit<ComponentPropsWithRef<"div">, "id" | "title" | "children" | "content"> {
  /** O conteúdo do painel; em função, recebe `{ open, close, toggle }`. */
  children: AccordionItemConfig["content"];
}

interface AccordionSharedProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "className" | "defaultValue" | "onChange">,
    KitCommonProps {
  /** Os itens, em configuração. Alternativa a `children` com `AccordionItem`. */
  items?: readonly AccordionItemConfig[] | undefined;
  /** Os itens, como `AccordionItem`. Alternativa a `items`. */
  children?: ReactNode | undefined;
  /**
   * O estilo: `plain` (só os fios entre os itens), `outlined` (moldura) ou
   * `tonal` (fundo suave). Padrão: `"plain"`.
   */
  variant?: AccordionVariant | undefined;
  /** Cada item vira um bloco próprio, com espaço entre eles. Padrão: `false`. */
  separated?: boolean | undefined;
  /**
   * A altura do cabeçalho; aceita valor por breakpoint. Sem ela, vale a
   * densidade da subárvore.
   */
  density?: Responsive<KitDensity> | undefined;
  /** O lado da seta. Padrão: `"end"`. */
  chevron?: "start" | "end" | undefined;
  /** O nível do título de cada item (`h2` a `h6`). Padrão: 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Desabilita todos os itens. */
  disabled?: boolean | undefined;
  /** Mantém o conteúdo fechado no DOM (para a busca do site, ou estado de formulário). Padrão: `false`. */
  keepMounted?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`accordionParts`). */
  classNames?: ClassNames<AccordionPart> | undefined;
}

interface AccordionSingleProps extends AccordionSharedProps {
  /** Vários itens abertos ao mesmo tempo. Padrão: `false` (abrir um fecha o outro). */
  multiple?: false | undefined;
  /** O item aberto, controlado pelo app (`null`: nenhum). Use com `onValueChange`. */
  value?: string | null | undefined;
  /** O item aberto de início, sem controlar. */
  defaultValue?: string | null | undefined;
  /** Recebe o `id` do item aberto, ou `null` quando fecha. */
  onValueChange?: ((value: string | null) => void) | undefined;
}

interface AccordionMultipleProps extends AccordionSharedProps {
  /** Vários itens abertos ao mesmo tempo. */
  multiple: true;
  /** Os itens abertos, controlados pelo app. Use com `onValueChange`. */
  value?: readonly string[] | undefined;
  /** Os itens abertos de início, sem controlar. */
  defaultValue?: readonly string[] | undefined;
  /** Recebe os `id` dos itens abertos. */
  onValueChange?: ((value: string[]) => void) | undefined;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

interface AccordionContextValue {
  variant: AccordionVariant;
  separated: boolean;
  density: Responsive<KitDensity> | undefined;
  chevron: "start" | "end";
  headingLevel: 2 | 3 | 4 | 5 | 6;
  keepMounted: boolean;
  classNames: ClassNames<AccordionPart> | undefined;
  open: readonly string[];
  setItemOpen: (id: string, open: boolean) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

/** As props do `Accordion` que aceitam valor por breakpoint. */
export const accordionResponsiveProps = ["density"] as const;

const emptyValue: readonly string[] = [];

/** `value` de fora (texto, lista ou `null`) na lista que o acordeão guarda. */
function toList(value: string | readonly string[] | null | undefined) {
  if (value === undefined) return undefined;
  if (value === null) return emptyValue;
  return typeof value === "string" ? [value] : value;
}

const focusKeys = ["ArrowDown", "ArrowUp", "Home", "End"];

/**
 * Setas, Home e End levam o foco de um cabeçalho ao outro (o padrão de
 * acordeão do WAI-ARIA), pulando os desabilitados. O Tab segue parando em
 * cada cabeçalho.
 */
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (!focusKeys.includes(event.key)) return;
  const current = event.target as HTMLElement;
  if (current.dataset.slot !== "accordion-trigger") return;
  // Só os cabeçalhos deste acordeão: um acordeão dentro do painel cuida dos dele.
  const triggers = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      '[data-slot="accordion-trigger"]:not([data-disabled])',
    ),
  ).filter((trigger) => trigger.closest('[data-slot="accordion"]') === event.currentTarget);
  const index = triggers.indexOf(current);
  if (index === -1) return;
  const last = triggers.length - 1;
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? last
        : event.key === "ArrowDown"
          ? (index + 1) % triggers.length
          : (index + last) % triggers.length;
  event.preventDefault();
  triggers[next]?.focus();
}

const rootClasses: Record<AccordionVariant, string> = {
  plain: "divide-y divide-border",
  outlined: "divide-y divide-border rounded-lg border border-border bg-card",
  tonal: "divide-y divide-border rounded-lg bg-muted",
};

// Separado, a superfície sai da raiz e vai para cada item.
const separatedItemClasses: Record<AccordionVariant, string> = {
  plain: "border-b border-border",
  outlined: "rounded-lg border border-border bg-card",
  tonal: "rounded-lg bg-muted",
};

/**
 * Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas
 * frequentes, grupos de configuração, detalhes de uma etapa. Por padrão,
 * abrir um item fecha o outro; `multiple` deixa vários abertos. Os itens
 * entram por `items` (configuração) ou por `AccordionItem` nos `children`.
 *
 * Cada cabeçalho é um botão dentro de um título (`headingLevel`), com
 * `aria-expanded`; as setas, Home e End levam o foco de um cabeçalho ao outro. O conteúdo
 * em função recebe `{ open, close, toggle }` e age no próprio item.
 *
 * @example
 * <Accordion
 *   items={[
 *     { id: "prazo", title: "Qual o prazo de entrega?", content: "Até 5 dias úteis." },
 *     { id: "troca", title: "Como peço uma troca?", content: "Pelo pedido, em até 30 dias." },
 *   ]}
 * />
 */
export function Accordion(props: AccordionProps) {
  const {
    items,
    children,
    variant = "plain",
    separated = false,
    density,
    chevron = "end",
    headingLevel = 3,
    disabled,
    keepMounted = false,
    multiple = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Accordion", props);
  if (items !== undefined && children !== undefined && children !== null) {
    warnOnce(
      "Accordion: recebeu `items` e `children` ao mesmo tempo. Os dois são desenhados, `items` primeiro; escolha um.",
    );
  }
  // A mesma lista enquanto o valor de fora é o mesmo: o id em texto vira uma
  // lista nova a cada desenho, e o estado controlado a tomaria por mudança.
  const controlledValue = useShallowStable(toList(valueProp));
  const [open, setOpen] = useControllableState<readonly string[]>({
    value: controlledValue,
    defaultValue: toList(defaultValue) ?? emptyValue,
    onChange: (next) => {
      if (multiple) (onValueChange as AccordionMultipleProps["onValueChange"])?.([...next]);
      else (onValueChange as AccordionSingleProps["onValueChange"])?.(next[0] ?? null);
    },
    name: "Accordion.value",
  });
  const setItemOpen = useCallback(
    (id: string, next: boolean) => {
      const without = open.filter((current) => current !== id);
      if (!next) setOpen(without);
      else setOpen(multiple ? [...without, id] : [id]);
    },
    [multiple, open, setOpen],
  );
  const context = useMemo<AccordionContextValue>(
    () => ({
      variant,
      separated,
      density,
      chevron,
      headingLevel,
      keepMounted,
      classNames,
      open,
      setItemOpen,
    }),
    [
      variant,
      separated,
      density,
      chevron,
      headingLevel,
      keepMounted,
      classNames,
      open,
      setItemOpen,
    ],
  );
  return (
    <AccordionContext.Provider value={context}>
      <AccordionPrimitive.Root
        {...rest}
        data-slot="accordion"
        data-separated={separated || undefined}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          if (!event.defaultPrevented) moveFocus(event);
        }}
        multiple={multiple}
        value={open as string[]}
        onValueChange={(next) => setOpen(next as string[])}
        disabled={disabled}
        keepMounted={keepMounted}
        className={cn(
          "flex w-full min-w-0 flex-col",
          separated ? "gap-2" : rootClasses[variant],
          className,
        )}
      >
        {items?.map(({ content, ...item }) => (
          <AccordionItem key={item.id} {...item}>
            {content}
          </AccordionItem>
        ))}
        {children}
      </AccordionPrimitive.Root>
    </AccordionContext.Provider>
  );
}

/**
 * Um item do `Accordion`, para escrever os itens como `children` em vez de
 * `items`. Só funciona dentro de um `Accordion`.
 *
 * @example
 * <Accordion defaultValue="entrega">
 *   <AccordionItem id="entrega" title="Entrega">
 *     Enviamos em até 2 dias úteis.
 *   </AccordionItem>
 * </Accordion>
 */
export function AccordionItem({
  id,
  title,
  description,
  prependIcon,
  append,
  disabled,
  children,
  className,
  ...rest
}: AccordionItemProps) {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error("AccordionItem: use dentro de um <Accordion>.");
  }
  const { variant, separated, density, chevron, headingLevel, classNames, open, setItemOpen } =
    context;
  const isOpen = open.includes(id);
  const Heading = `h${headingLevel}` as const;
  // Sem moldura, o cabeçalho encosta na borda do contêiner; com ela, ganha o
  // respiro lateral do bloco.
  const inset = variant === "plain" ? "px-0" : "px-4";
  const hasIcon = prependIcon !== undefined && prependIcon !== null;
  // O recuo do conteúdo até a coluna do título, em px: a borda do bloco, mais
  // a seta no começo (16 + 12 de espaço) e o ícone (20 + 12).
  const indent =
    chevron === "start" || hasIcon
      ? (variant === "plain" ? 0 : 16) + (chevron === "start" ? 28 : 0) + (hasIcon ? 32 : 0)
      : 0;
  const arrow = (
    <KitIcon
      name="expand"
      data-slot="accordion-chevron"
      className={cn(
        // A seta acompanha o painel: gira na base ao abrir e volta na rápida ao fechar.
        "text-muted-foreground transition-transform duration-(--duration-fast) ease-(--ease-exit) group-data-panel-open/accordion-trigger:rotate-180 group-data-panel-open/accordion-trigger:duration-(--duration-base) group-data-panel-open/accordion-trigger:ease-(--ease-enter) motion-reduce:transition-none [&_svg]:size-4",
        classNames?.chevron,
      )}
    />
  );
  return (
    <AccordionPrimitive.Item
      {...rest}
      value={id}
      disabled={disabled}
      data-slot="accordion-item"
      className={cn(
        "min-w-0",
        separated && separatedItemClasses[variant],
        classNames?.item,
        className,
      )}
    >
      <AccordionPrimitive.Header
        render={<Heading />}
        data-slot="accordion-header"
        className={cn("m-0 flex", classNames?.header)}
      >
        <AccordionPrimitive.Trigger
          data-slot="accordion-trigger"
          className={cn(
            "group/accordion-trigger flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-3 rounded-[inherit] text-start outline-none",
            "transition-colors duration-(--duration-fast) focus-visible:focus-outline-inset",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50",
            variant === "plain"
              ? "hover:text-foreground not-data-disabled:hover:[&_[data-slot=accordion-title]]:underline"
              : "not-data-disabled:hover:bg-accent/60",
            densityClass(density, "row"),
            inset,
            classNames?.trigger,
          )}
        >
          {chevron === "start" && arrow}
          {hasIcon && (
            <IconSlot
              slot="accordion-icon"
              className={cn(
                "text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
                classNames?.icon,
              )}
            >
              {prependIcon}
            </IconSlot>
          )}
          {/* O texto e o `append` quebram entre si: sem largura para os dois, o
              `append` desce para baixo do texto, e a seta fica no lugar. */}
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
            <span
              data-slot="accordion-text"
              className={cn("flex min-w-40 flex-1 flex-col gap-0.5", classNames?.text)}
            >
              <span
                data-slot="accordion-title"
                className={cn("text-title text-foreground underline-offset-4", classNames?.title)}
              >
                {title}
              </span>
              {description !== undefined && description !== null && (
                <span
                  data-slot="accordion-description"
                  className={cn("text-meta text-muted-foreground", classNames?.description)}
                >
                  {description}
                </span>
              )}
            </span>
            {append !== undefined && append !== null && (
              <span
                data-slot="accordion-append"
                className={cn("flex shrink-0 items-center gap-2", classNames?.append)}
              >
                {append}
              </span>
            )}
          </span>
          {chevron === "end" && arrow}
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Panel
        data-slot="accordion-panel"
        // O Base UI faz de cada painel uma região (landmark). Num acordeão com
        // muitos itens, ou em dois acordeões com títulos iguais na página, isso
        // enche a lista de regiões do leitor de tela: o painel é um grupo com
        // o nome do cabeçalho.
        role="group"
        className={cn("motion-height", classNames?.panel)}
      >
        <div
          data-slot="accordion-content"
          className={cn(
            "pb-4 text-body text-muted-foreground",
            inset,
            // Com a seta ou o ícone no começo, o conteúdo alinha com o título.
            indent > 0 && "ps-(--accordion-indent)",
            classNames?.content,
          )}
          style={
            indent > 0
              ? ({ "--accordion-indent": `${indent / 16}rem` } as CSSProperties)
              : undefined
          }
        >
          {typeof children === "function"
            ? children({
                open: isOpen,
                close: () => setItemOpen(id, false),
                toggle: () => setItemOpen(id, !isOpen),
              })
            : children}
        </div>
      </AccordionPrimitive.Panel>
    </AccordionPrimitive.Item>
  );
}
