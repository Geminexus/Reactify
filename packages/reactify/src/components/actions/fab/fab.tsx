import {
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type MouseEventHandler,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import type { KitColor } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useElementSize, useResponsiveValue } from "../../../lib/use-container-display";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { type ActionConfig, visibleActions } from "../action-menu/action-config";
import { Button, type ButtonLinkProps, type ButtonProps } from "../button/button";
import { FabMenu } from "./fab-menu";
import { useFabDrag } from "./use-fab-drag";

/**
 * As partes do `Fab` que aceitam classe em `classNames`: `button` (o botão),
 * `backdrop` (o véu atrás da pilha aberta), `menu` (a pilha de ações), `item`
 * (cada ação), `icon` (o ícone da ação) e `reason` (o motivo da ação
 * desabilitada). A raiz (a camada que posiciona o botão) é o `className`.
 */
export const fabParts = ["button", "backdrop", "menu", "item", "icon", "reason"] as const;
export type FabPart = (typeof fabParts)[number];

/** Os atributos `data-*` estáveis do `Fab`. */
export const fabStates = [
  {
    part: "root",
    attr: "data-position",
    values: ["bottom-end", "bottom-start", "bottom-center"],
    when: "O canto em que o botão está (`position`, ou o lado em que foi solto depois de arrastado).",
  },
  {
    part: "root",
    attr: "data-anchor",
    values: ["viewport", "container"],
    when: "A que o botão fica preso (`anchor`).",
  },
  { part: "root", attr: "data-extended", when: "O rótulo está à vista ao lado do ícone." },
  { part: "root", attr: "data-open", when: "A pilha de ações está aberta (com `actions`)." },
  { part: "root", attr: "data-dragging", when: "O botão está sendo arrastado (`draggable`)." },
  {
    part: "item",
    attr: "data-variant",
    values: ["default", "destructive"],
    when: "`destructive`: a ação apaga ou interrompe (`destructive`); `default`: as demais.",
  },
  { part: "item", attr: "data-disabled", when: "A ação está desabilitada ou em andamento." },
] as const satisfies readonly StateAttribute<FabPart | "root">[];

/** As props do `Fab` que aceitam valor por breakpoint. */
export const fabResponsiveProps = ["extended"] as const;

/** O estado que a função de `classNames` recebe (os nomes dos `data-*`). */
export interface FabClassState {
  extended: boolean;
  open: boolean;
  dragging: boolean;
}

/** O canto da tela (ou do contêiner) em que o botão fica. */
export type FabPosition = "bottom-end" | "bottom-start" | "bottom-center";

export interface FabProps
  extends
    Omit<
      ComponentPropsWithRef<"div">,
      "className" | "children" | "color" | "onClick" | "draggable"
    >,
    KitCommonProps {
  /** O ícone do botão. */
  icon: ReactNode;
  /**
   * O que o botão faz ("Novo pedido"): o nome acessível, sempre, e o texto ao
   * lado do ícone quando `extended`.
   */
  label: string;
  /** A ação do botão. Com `actions`, o clique abre a pilha e as ações moram nela. */
  onClick?: MouseEventHandler<HTMLElement> | undefined;
  /** O botão leva a outra página: vira link, pelo `linkRenderer`. */
  href?: string | undefined;
  /** O alvo do link (`_blank` abre em nova aba). Só com `href`. */
  target?: string | undefined;
  /**
   * Com ações, o botão abre uma pilha delas acima dele (o "speed dial"): cada
   * uma é uma pílula com o ícone e o rótulo. São `ActionConfig`: `id`,
   * `label`, `icon`, `onSelect` (ou `href`), `disabled?` (texto vira o
   * motivo), `destructive?`, `confirm?` e `dialog?`. Sem nenhuma à vista, o
   * botão não aparece.
   */
  actions?: ReadonlyArray<ActionConfig> | undefined;
  /** Pilha aberta (controlado). Sem ele, a peça guarda o próprio estado. */
  open?: boolean | undefined;
  /** Começa aberta (não controlado). Padrão: `false`. */
  defaultOpen?: boolean | undefined;
  /** Pedido de abrir ou fechar a pilha (o botão, uma ação escolhida, Esc, clique fora). */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** O ícone do botão com a pilha aberta. Padrão: o `close` dos ícones do kit. */
  openIcon?: ReactNode;
  /**
   * Um véu escurece o que está atrás da pilha aberta, para as ações lerem
   * sobre qualquer conteúdo. Padrão: `false`.
   */
  backdrop?: boolean | undefined;
  /**
   * Mostra o rótulo ao lado do ícone. Aceita valor por breakpoint
   * (`{ base: false, md: true }`): a troca é por JS, e no servidor vale a
   * `base`. Padrão: `false`.
   */
  extended?: Responsive<boolean> | undefined;
  /** O canto em que o botão fica. Padrão: `"bottom-end"`. */
  position?: FabPosition | undefined;
  /**
   * A que o botão fica preso. `viewport` (padrão): à janela, acima da área
   * segura do aparelho e do que a casca prende no pé (a `BottomNav`).
   * `container`: ao ancestral posicionado mais próximo (`relative`), para o
   * botão de um painel. Dentro de um ancestral com `transform` ou `filter`, o
   * navegador prende o `fixed` a ele: ponha o botão fora desse ancestral.
   */
  anchor?: "viewport" | "container" | undefined;
  /**
   * A pessoa pode arrastar o botão: ele encaixa na borda lateral mais próxima,
   * na altura em que foi solto, sem sair da área livre. O toque curto segue
   * acionando. Padrão: `false`.
   */
  draggable?: boolean | undefined;
  /**
   * Guarda no aparelho (`localStorage`) onde o botão arrastado ficou, sob esta
   * chave. Só com `draggable`.
   */
  storageKey?: string | undefined;
  /** O papel do botão: um tom do kit ou uma cor livre. Padrão: `"primary"`. */
  color?: KitColor | undefined;
  /** O tamanho: `sm` 40px, `md` 56px (padrão) e `lg` 64px. */
  size?: "sm" | "md" | "lg" | undefined;
  /**
   * Bloqueia o botão. Texto não vazio é o motivo: abre numa dica (mouse, foco
   * e toque) e vira a descrição acessível.
   */
  disabled?: boolean | string | undefined;
  /** Em andamento: o indicador entra no lugar do ícone e o botão não aciona. */
  loading?: boolean | undefined;
  /**
   * Classes da raiz, a camada que posiciona o botão: o respiro dela é a
   * distância das bordas (`pb-24` sobe o botão).
   */
  className?: string | undefined;
  /** Classes por parte (`fabParts`); a função recebe o estado. */
  classNames?: ClassNames<FabPart, FabClassState> | undefined;
}

type FabSize = NonNullable<FabProps["size"]>;

// O lado da tela de cada posição, e a classe que o alinha na camada.
const sideOf = { "bottom-start": "start", "bottom-center": "center", "bottom-end": "end" } as const;
const justifyClass = { start: "justify-start", center: "justify-center", end: "justify-end" };

// A altura em px de cada tamanho: o limite de quanto o botão arrastado sobe.
const sizePixels: Record<FabSize, number> = { sm: 40, md: 56, lg: 64 };

// O botão só com o ícone: um círculo. O `sm` (40px) ganha 44px de área de toque.
const circleClasses: Record<FabSize, string> = {
  sm: "size-10 after:absolute after:-inset-0.5",
  md: "size-14",
  lg: "size-16",
};

// O botão com o rótulo: uma pílula na mesma altura do círculo, em toda largura de tela.
const pillClasses: Record<FabSize, string> = {
  sm: "h-10 gap-2 ps-3.5 pe-4 sm:h-10",
  md: "h-14 gap-2.5 ps-4 pe-5 sm:h-14",
  lg: "h-16 gap-3 ps-5 pe-6 sm:h-16",
};

const iconClasses: Record<FabSize, string> = {
  sm: "[&_svg:not([class*='size-'])]:size-5",
  md: "[&_svg:not([class*='size-'])]:size-6",
  lg: "[&_svg:not([class*='size-'])]:size-7",
};

// O respiro da camada. Presa à janela, soma o que cobre cada borda (a área
// segura do aparelho, a app bar e a `BottomNav` da casca).
const layerPadding = {
  viewport:
    "fixed pt-[calc(var(--shell-top,0px)+--spacing(4))] pr-[calc(var(--shell-right,0px)+--spacing(4))] pb-[calc(var(--shell-bottom,0px)+--spacing(4))] pl-[calc(var(--shell-left,0px)+--spacing(4))]",
  container: "absolute p-4",
} as const;

/**
 * O ícone do botão com pilha: o da peça sai girando e o de fechar entra, na
 * duração base ao abrir e na rápida ao fechar (o gatilho do menu marca
 * `aria-expanded`). Com movimento reduzido, a troca é direta.
 */
function ToggleIcon({ icon, openIcon }: { icon: ReactNode; openIcon: ReactNode }) {
  const layer =
    "col-start-1 row-start-1 flex transition-[opacity,rotate] duration-(--duration-fast) ease-(--ease-exit) group-aria-expanded/fab:duration-(--duration-base) group-aria-expanded/fab:ease-(--ease-enter)";
  return (
    <span className="grid place-items-center">
      <span
        className={cn(layer, "group-aria-expanded/fab:rotate-90 group-aria-expanded/fab:opacity-0")}
      >
        {icon}
      </span>
      <span
        className={cn(
          layer,
          "-rotate-90 opacity-0 group-aria-expanded/fab:rotate-0 group-aria-expanded/fab:opacity-100",
        )}
      >
        {openIcon}
      </span>
    </span>
  );
}

/**
 * O botão de ação flutuante: a ação principal da tela, presa a um canto, por
 * cima do conteúdo. Com `actions`, abre uma pilha de ações acima dele (o
 * "speed dial"), que é um menu: setas, Esc e clique fora funcionam como no
 * `ActionMenu`, e cada ação confirma antes de rodar quando há `confirm`.
 *
 * Presa à janela, fica acima da área segura do aparelho e da `BottomNav` da
 * casca. Uma tela tem um só: para várias ações de mesmo peso, use a
 * `ActionBar`.
 *
 * @example
 * <Fab icon={<PlusIcon aria-hidden />} label="Novo pedido" onClick={create} />
 */
export function Fab(props: FabProps) {
  const {
    icon,
    label,
    onClick,
    href,
    target,
    actions,
    open: openProp,
    defaultOpen,
    onOpenChange,
    openIcon,
    backdrop = false,
    extended: extendedProp,
    position = "bottom-end",
    anchor = "viewport",
    draggable = false,
    storageKey,
    color = "primary",
    size = "md",
    disabled = false,
    loading = false,
    className,
    classNames,
    ref,
    ...rest
  } = useKitDefaults("Fab", props, { extended: false });
  const layerRef = useRef<HTMLDivElement | null>(null);
  const extended =
    useResponsiveValue(extendedProp ?? false, { fallback: false, label: "Fab.extended" }) ?? false;
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "Fab.open",
  });
  const drag = useFabDrag({ enabled: draggable, layerRef, storageKey });
  const layerSize = useElementSize(draggable ? layerRef : null);
  // O ponteiro do gesto em curso e se a pilha estava aberta quando ele desceu.
  const press = useRef({ mouse: false, wasOpen: false });

  if (typeof label !== "string" || label.trim() === "") {
    warnOnce(
      'Fab: sem `label`, o botão fica sem nome para o leitor de tela. Passe o que ele faz (`label="Novo pedido"`); o texto só aparece com `extended`.',
    );
  }
  const hasMenu = actions !== undefined;
  if (hasMenu && href !== undefined) {
    warnOnce(
      "Fab: com `actions`, o botão abre a pilha e o `href` fica de fora. Ponha o destino numa ação (`{ id, label, href }`) ou tire as `actions`.",
    );
  }
  if (storageKey !== undefined && !draggable) {
    warnOnce("Fab: `storageKey` só vale com `draggable`; sem ele, não há posição para guardar.");
  }

  // Sem ação à vista, não há o que abrir: o botão some, como o `ActionMenu`.
  if (hasMenu && visibleActions(actions).length === 0) return null;

  const side = drag.placement?.side ?? sideOf[position];
  // O botão arrastado não sobe além da área livre, também depois de a tela encolher.
  const lift = Math.min(
    drag.placement?.lift ?? 0,
    Math.max(0, (layerSize?.height ?? Number.POSITIVE_INFINITY) - sizePixels[size]),
  );
  const isOpen = hasMenu && open;
  const state: FabClassState = { extended, open: isOpen, dragging: drag.dragging };
  const part = (name: FabPart) => resolvePartClass(classNames?.[name], state);

  const shownIcon = hasMenu ? (
    <ToggleIcon icon={icon} openIcon={openIcon ?? <KitIcon name="close" />} />
  ) : (
    icon
  );
  const dragHandlers = draggable ? drag.handlers : undefined;
  const shared = {
    variant: "flat",
    color,
    rounded: "full",
    disabled,
    loading,
    ...dragHandlers,
    style: (lift > 0 ? { translate: `0px ${-lift}px` } : undefined) as CSSProperties | undefined,
    className: cn(
      "group/fab pointer-events-auto shadow-md",
      extended ? pillClasses[size] : circleClasses[size],
      iconClasses[size],
      // Arrastável: o toque não rola a página a partir do botão, e o texto
      // não é selecionado no meio do gesto.
      draggable && "touch-none select-none",
      drag.dragging && "cursor-grabbing",
      part("button"),
    ),
  };
  // Com a pilha, o clique do mouse só abre no soltar quando o botão é
  // arrastável (o menu abriria já no apertar, antes de saber se é arrasto).
  const menuPress = {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      press.current = { mouse: event.pointerType === "mouse", wasOpen: open };
      dragHandlers?.onPointerDown(event);
    },
    onClick: (event: ReactMouseEvent<HTMLElement>) => {
      onClick?.(event);
      if (draggable && press.current.mouse && !press.current.wasOpen && event.detail > 0) {
        setOpen(true);
      }
      press.current = { mouse: false, wasOpen: false };
    },
  };
  const action = hasMenu
    ? menuPress
    : { onClick, ...(href === undefined ? {} : { href, ...(target ? { target } : {}) }) };
  const button = extended ? (
    <Button {...({ ...shared, ...action, size: "lg", prependIcon: shownIcon } as ButtonProps)}>
      {label}
    </Button>
  ) : (
    <Button
      {...({ ...shared, ...action, size: "icon", "aria-label": label } as
        ButtonProps | ButtonLinkProps)}
    >
      {shownIcon}
    </Button>
  );

  return (
    <div
      {...rest}
      ref={(node) => {
        layerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-slot="fab"
      data-position={`bottom-${side}`}
      data-anchor={anchor}
      data-extended={extended || undefined}
      data-open={isOpen || undefined}
      data-dragging={drag.dragging || undefined}
      className={cn(
        // A camada cobre a área e não recebe o ponteiro: só o botão recebe.
        "pointer-events-none inset-0 z-40 flex items-end",
        layerPadding[anchor],
        justifyClass[side],
        className,
      )}
    >
      {hasMenu && backdrop && (
        <div
          data-slot="fab-backdrop"
          aria-hidden
          className={cn(
            // Só o desenho: o clique fora já é do menu. Entra na base, sai na rápida.
            "absolute inset-0 -z-10 bg-black/10 transition-opacity supports-backdrop-filter:backdrop-blur-xs",
            isOpen
              ? "opacity-100 duration-(--duration-base) ease-(--ease-enter)"
              : "opacity-0 duration-(--duration-fast) ease-(--ease-exit)",
            part("backdrop"),
          )}
        />
      )}
      {hasMenu ? (
        <FabMenu
          actions={actions}
          open={open}
          onOpenChange={(next, details) => {
            // Arrastável, o apertar do mouse ainda não decide: quem abre é o clique.
            if (draggable && next && details.event?.type === "mousedown") {
              details.cancel?.();
              return;
            }
            setOpen(next);
          }}
          trigger={button}
          side={side}
          part={part}
        />
      ) : (
        button
      )}
    </div>
  );
}
