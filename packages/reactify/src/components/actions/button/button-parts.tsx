import {
  Children,
  cloneElement,
  type ComponentProps,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type PointerEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";

import { Tooltip, type TooltipProps } from "../../overlay/tooltip/tooltip";
import { mergeSlotProps } from "../../../lib/customization";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useControllableState } from "../../../lib/use-controllable-state";
import { warnOnce } from "../../../lib/dev-warning";
import { useAnnounce } from "../../../lib/announcer";
import type { KitVariant } from "../../../foundations/vocabulary";
import { DEFAULT_SUCCESS_MS } from "../../../lib/timing-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import type { ResponsiveTables } from "../../../lib/responsive-classes";
import { buttonHeights, buttonPillRadiusTables, type ButtonSizeName } from "./button-sizes";

/*
 * Peças internas do `Button`: o motivo do desabilitado, o sucesso que volta
 * sozinho e o conteúdo carregando. Nada daqui sai pela raiz do pacote.
 */

/**
 * As classes de cada tamanho num breakpoint, para o `size` por breakpoint (o
 * tamanho fixo usa as classes do `Button`). A base repete as do tamanho fixo,
 * com a altura de toque no celular; cada breakpoint acima reescreve altura,
 * respiro, proporção e texto, para valer sobre o que veio antes. O `icon` aqui
 * é quadrado pela proporção (`aspect-square`), não pela largura, para não
 * brigar com o `block`. Texto inteiro no fonte: o Tailwind só gera o que lê.
 */
export const buttonSizeTables: ResponsiveTables<ButtonSizeName> = {
  screen: {
    base: {
      sm: "h-8 px-3",
      md: "h-(--density-control-height) px-4",
      lg: "h-12 sm:h-10 px-5 text-title",
      xl: "h-14 sm:h-12 px-6 text-title",
      icon: "h-(--density-control-height) aspect-square px-0",
    },
    sm: {
      sm: "sm:h-8 sm:px-3 sm:aspect-auto sm:text-ui",
      md: "sm:h-(--density-control-height) sm:px-4 sm:aspect-auto sm:text-ui",
      lg: "sm:h-10 sm:px-5 sm:aspect-auto sm:text-title",
      xl: "sm:h-12 sm:px-6 sm:aspect-auto sm:text-title",
      icon: "sm:h-(--density-control-height) sm:px-0 sm:aspect-square",
    },
    md: {
      sm: "md:h-8 md:px-3 md:aspect-auto md:text-ui",
      md: "md:h-(--density-control-height) md:px-4 md:aspect-auto md:text-ui",
      lg: "md:h-10 md:px-5 md:aspect-auto md:text-title",
      xl: "md:h-12 md:px-6 md:aspect-auto md:text-title",
      icon: "md:h-(--density-control-height) md:px-0 md:aspect-square",
    },
    lg: {
      sm: "lg:h-8 lg:px-3 lg:aspect-auto lg:text-ui",
      md: "lg:h-(--density-control-height) lg:px-4 lg:aspect-auto lg:text-ui",
      lg: "lg:h-10 lg:px-5 lg:aspect-auto lg:text-title",
      xl: "lg:h-12 lg:px-6 lg:aspect-auto lg:text-title",
      icon: "lg:h-(--density-control-height) lg:px-0 lg:aspect-square",
    },
    xl: {
      sm: "xl:h-8 xl:px-3 xl:aspect-auto xl:text-ui",
      md: "xl:h-(--density-control-height) xl:px-4 xl:aspect-auto xl:text-ui",
      lg: "xl:h-10 xl:px-5 xl:aspect-auto xl:text-title",
      xl: "xl:h-12 xl:px-6 xl:aspect-auto xl:text-title",
      icon: "xl:h-(--density-control-height) xl:px-0 xl:aspect-square",
    },
  },
  // No contêiner, a altura de toque da base segue a tela (é o dedo, não a
  // coluna); os breakpoints acima seguem o contêiner.
  container: {
    base: {
      sm: "h-8 px-3",
      md: "h-(--density-control-height) px-4",
      lg: "h-12 sm:h-10 px-5 text-title",
      xl: "h-14 sm:h-12 px-6 text-title",
      icon: "h-(--density-control-height) aspect-square px-0",
    },
    sm: {
      sm: "@kit-sm:h-8 @kit-sm:px-3 @kit-sm:aspect-auto @kit-sm:text-ui",
      md: "@kit-sm:h-(--density-control-height) @kit-sm:px-4 @kit-sm:aspect-auto @kit-sm:text-ui",
      lg: "@kit-sm:h-10 @kit-sm:px-5 @kit-sm:aspect-auto @kit-sm:text-title",
      xl: "@kit-sm:h-12 @kit-sm:px-6 @kit-sm:aspect-auto @kit-sm:text-title",
      icon: "@kit-sm:h-(--density-control-height) @kit-sm:px-0 @kit-sm:aspect-square",
    },
    md: {
      sm: "@kit-md:h-8 @kit-md:px-3 @kit-md:aspect-auto @kit-md:text-ui",
      md: "@kit-md:h-(--density-control-height) @kit-md:px-4 @kit-md:aspect-auto @kit-md:text-ui",
      lg: "@kit-md:h-10 @kit-md:px-5 @kit-md:aspect-auto @kit-md:text-title",
      xl: "@kit-md:h-12 @kit-md:px-6 @kit-md:aspect-auto @kit-md:text-title",
      icon: "@kit-md:h-(--density-control-height) @kit-md:px-0 @kit-md:aspect-square",
    },
    lg: {
      sm: "@kit-lg:h-8 @kit-lg:px-3 @kit-lg:aspect-auto @kit-lg:text-ui",
      md: "@kit-lg:h-(--density-control-height) @kit-lg:px-4 @kit-lg:aspect-auto @kit-lg:text-ui",
      lg: "@kit-lg:h-10 @kit-lg:px-5 @kit-lg:aspect-auto @kit-lg:text-title",
      xl: "@kit-lg:h-12 @kit-lg:px-6 @kit-lg:aspect-auto @kit-lg:text-title",
      icon: "@kit-lg:h-(--density-control-height) @kit-lg:px-0 @kit-lg:aspect-square",
    },
    xl: {
      sm: "@kit-xl:h-8 @kit-xl:px-3 @kit-xl:aspect-auto @kit-xl:text-ui",
      md: "@kit-xl:h-(--density-control-height) @kit-xl:px-4 @kit-xl:aspect-auto @kit-xl:text-ui",
      lg: "@kit-xl:h-10 @kit-xl:px-5 @kit-xl:aspect-auto @kit-xl:text-title",
      xl: "@kit-xl:h-12 @kit-xl:px-6 @kit-xl:aspect-auto @kit-xl:text-title",
      icon: "@kit-xl:h-(--density-control-height) @kit-xl:px-0 @kit-xl:aspect-square",
    },
  },
};

/** As classes do `block` por breakpoint: largura toda ou a do conteúdo. */
export const buttonBlockTables: ResponsiveTables<boolean> = {
  screen: {
    base: { true: "w-full", false: "" },
    sm: { true: "sm:w-full", false: "sm:w-auto" },
    md: { true: "md:w-full", false: "md:w-auto" },
    lg: { true: "lg:w-full", false: "lg:w-auto" },
    xl: { true: "xl:w-full", false: "xl:w-auto" },
  },
  container: {
    base: { true: "w-full", false: "" },
    sm: { true: "@kit-sm:w-full", false: "@kit-sm:w-auto" },
    md: { true: "@kit-md:w-full", false: "@kit-md:w-auto" },
    lg: { true: "@kit-lg:w-full", false: "@kit-lg:w-auto" },
    xl: { true: "@kit-xl:w-full", false: "@kit-xl:w-auto" },
  },
};

/**
 * O sucesso à vista: aparece quando `success` está em `true` e não há
 * `loading`, e some sozinho `Timing.success` (padrão 2000 ms) depois de aparecer, chamando
 * o `onEnd`. Só a subida do próprio `success` (de `false` para `true`) rearma:
 * um novo ciclo de `loading` com `success` parado em `true` não o mostra de
 * novo (o segundo envio pode ter falhado). O sucesso que chega durante o
 * carregando só começa a contar quando aparece; o que já está à vista
 * termina quando um novo `loading` começa (chama o `onEnd` e não volta).
 */
export function useSuccessVisible(
  success: boolean,
  loading: boolean,
  onEnd: (() => void) | undefined,
): boolean {
  // `"loading"`: o sucesso à vista foi encerrado por um novo carregando.
  const [ended, setEnded] = useState<false | "timer" | "loading">(false);
  const [previous, setPrevious] = useState(success);
  const [previousLoading, setPreviousLoading] = useState(loading);
  if (previous !== success) {
    // Cada novo `true` recomeça: o fim do anterior não vale mais.
    setPrevious(success);
    setPreviousLoading(loading);
    setEnded(false);
  } else if (previousLoading !== loading) {
    setPreviousLoading(loading);
    // Estava à vista no render anterior: o novo carregando o encerra.
    if (loading && success && !previousLoading && !ended) setEnded("loading");
  }
  const successMs = useKitDefaults("Timing", { success: undefined }).success ?? DEFAULT_SUCCESS_MS;
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  });
  useEffect(() => {
    if (ended === "loading") onEndRef.current?.();
  }, [ended]);
  const visible = success && !loading && !ended;
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setEnded("timer");
      onEndRef.current?.();
    }, successMs);
    return () => clearTimeout(timer);
  }, [visible, successMs]);
  return visible;
}

type ButtonElement = ReactElement<{ onPointerUp?: PointerEventHandler<HTMLElement> }>;

/** As props do tooltip do motivo que quem desenha o item deixa trocar (`slotProps.tooltip`). */
export type ReasonTooltipProps = Pick<TooltipProps, "side" | "align" | "className" | "classNames">;

/**
 * O tooltip do motivo, controlado. Abre no mouse e no foco (como todo
 * tooltip) e também no toque, onde não há hover: o Base UI barra o
 * `click`, o `pointerdown` e as teclas do botão desabilitado, mas deixa
 * passar o `pointerup`. O toque fora fecha. Serve também ao item com motivo
 * do `ButtonToggle`.
 */
export function ReasonTooltip({
  reason,
  children,
  side,
  disabled,
  touch = true,
  tooltipProps,
}: {
  reason: string;
  children: ButtonElement;
  /** Lado da dica; sem ele, o padrão do `Tooltip`. */
  side?: ComponentProps<typeof Tooltip>["side"];
  /** Desliga a dica sem tirar o invólucro da árvore (o elemento não é recriado). */
  disabled?: boolean;
  /** `false`: o toque não abre a dica (dica só de mouse e foco). */
  touch?: boolean;
  /** Props da dica (`slotProps.tooltip` da peça); vencem o lado dado e somam as classes. */
  tooltipProps?: Partial<ReasonTooltipProps>;
}) {
  const [open, setOpen] = useState(false);
  const trigger = cloneElement(children, {
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      children.props.onPointerUp?.(event);
      if (touch && event.pointerType !== "mouse") setOpen(true);
    },
  });
  // `text-balance`: o motivo longo quebra em linhas parelhas, sem viúva.
  const look = mergeSlotProps<ReasonTooltipProps>(
    { side, className: "text-meta text-balance" },
    tooltipProps,
  );
  return (
    <Tooltip
      {...look}
      content={reason}
      disabled={disabled}
      open={disabled ? false : open}
      onOpenChange={setOpen}
    >
      {trigger}
    </Tooltip>
  );
}

/**
 * Props do item com motivo num grupo com setas (`ButtonToggle`, `ChipGroup`):
 * a descrição ("Indisponível: <motivo>", da `ReasonItem`) e o
 * `data-disabled`, que tira o hover. Sem `aria-disabled`, de propósito: no
 * Base UI 1.9.0, o composite do `ToggleGroup` pula nas setas (e nas pontas,
 * `Home`/`End` e a volta) o item `aria-disabled`, porque o grupo não repassa
 * `disabledIndices`; o item com motivo precisa seguir alcançável para o
 * tooltip abrir no teclado. O estado vai na descrição, sempre presente, e
 * quem usa recusa a mudança no `onPressedChange`. Sem motivo, devolve nada.
 */
export function reasonItemProps(reason: string | undefined, reasonId: string) {
  if (reason === undefined) return {};
  return { "aria-describedby": reasonId, "data-disabled": "" };
}

/**
 * A cara do item com motivo num grupo: borda tracejada (o sinal que não é
 * cor, em toda variante) e, solto, o rótulo em `muted-foreground`, que passa
 * AA (sem `aria-disabled`, o `opacity-55` do desabilitado reprovaria). O
 * marcado mantém o tom dele.
 */
export function reasonItemClass(pressed: boolean): string {
  return cn(
    "cursor-not-allowed border-dashed border-input data-disabled:not-aria-busy:opacity-100",
    !pressed && "text-muted-foreground",
  );
}

/**
 * O item com motivo de um grupo: o tooltip do motivo (mouse, foco e toque) e
 * a descrição `sr-only` "Indisponível: <motivo>" (`unavailableReason` das
 * mensagens), ao lado do item.
 */
export function ReasonItem({
  reason,
  reasonId,
  children,
  tooltipProps,
}: {
  reason: string;
  reasonId: string;
  children: ButtonElement;
  /** Props da dica (`slotProps.tooltip` da peça). */
  tooltipProps?: Partial<ReasonTooltipProps>;
}) {
  const { messages } = useKit();
  return (
    <>
      <ReasonTooltip reason={reason} tooltipProps={tooltipProps}>
        {children}
      </ReasonTooltip>
      <span id={reasonId} className="sr-only">
        {messages.unavailableReason(reason)}
      </span>
    </>
  );
}

/**
 * O botão com o que fica ao lado dele: o tooltip e a descrição do motivo do
 * desabilitado.
 */
export function ButtonSiblings({
  button,
  reason,
  reasonId,
  tooltipProps,
}: {
  button: ButtonElement;
  reason: string | undefined;
  reasonId: string;
  tooltipProps?: Partial<ReasonTooltipProps>;
}) {
  return (
    <>
      {reason === undefined ? (
        button
      ) : (
        <ReasonTooltip reason={reason} tooltipProps={tooltipProps}>
          {button}
        </ReasonTooltip>
      )}
      {/* O tooltip só existe aberto; a descrição acessível fica sempre. */}
      {reason !== undefined && (
        <span id={reasonId} className="sr-only">
          {reason}
        </span>
      )}
    </>
  );
}

/**
 * Camadas do botão com estado de sucesso. A que entra usa a duração base e
 * `--ease-enter`; a que sai, a rápida e `--ease-exit` (sair é mais curto).
 * A que entra só começa na metade da saída: juntas, as duas camadas somariam
 * quase o dobro da opacidade no meio da troca e o rótulo pareceria duplicado.
 */
const layerClass =
  "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity";
const layerIn = "duration-(--duration-base) delay-[calc(var(--duration-fast)/2)] ease-enter";
const layerOut = "opacity-0 duration-(--duration-fast) ease-exit";

/**
 * Conteúdo de botão com estado de sucesso. O normal (ou carregando) e o
 * sucesso ocupam a mesma célula da grade, então a largura é a da maior camada
 * e não pula na troca. A camada inativa fica transparente e `aria-hidden`; a
 * ativa dá o nome ao botão (no `size="icon"`, o `aria-label` segue valendo).
 */
export function SuccessLayers({
  showSuccess,
  label,
  iconOnly,
  successClassName,
  children,
}: {
  showSuccess: boolean;
  label: string;
  iconOnly: boolean;
  successClassName?: string;
  children: ReactNode;
}) {
  const { icons } = useKit();
  return (
    <span className="grid">
      <span
        aria-hidden={showSuccess || undefined}
        className={cn(layerClass, showSuccess ? layerOut : layerIn)}
      >
        {children}
      </span>
      <span
        data-slot="button-success"
        aria-hidden={!showSuccess || undefined}
        className={cn(
          layerClass,
          showSuccess ? cn(layerIn, "motion-fade-in") : layerOut,
          successClassName,
        )}
      >
        {icons.check}
        {iconOnly ? null : label}
      </span>
    </span>
  );
}

const spinnerClass = "animate-spin motion-reduce:animate-none";

/** Um `<svg>` escrito direto (não um componente nem um `<span>` com o rótulo). */
function isSvgElement(node: ReactNode): boolean {
  return isValidElement(node) && node.type === "svg";
}

/**
 * Conteúdo do botão carregando. O `prependIcon` ou, sem ele, um `<svg>` que
 * seja o primeiro filho direto dá lugar ao indicador. Outro conteúdo (texto,
 * `<span>`, um componente de ícone) nunca sai: fica no lugar, transparente,
 * sob o indicador, e a largura e o nome acessível não mudam.
 *
 * `inline` (text e plain): sem caixa para dar forma ao botão, o indicador
 * sozinho não diz o que acontece; ele entra antes do rótulo, que segue visível.
 */
export function LoadingContent({
  children,
  inline,
  hasPrepend,
  append,
  spinnerClassName,
}: {
  children: ReactNode;
  inline: boolean;
  hasPrepend: boolean;
  append: ReactNode;
  spinnerClassName?: string;
}) {
  const [first, ...rest] = Children.toArray(children);
  if (hasPrepend || (inline && !isSvgElement(first))) {
    return (
      <>
        <KitIcon
          name="loading"
          data-slot="button-spinner"
          className={cn(spinnerClass, spinnerClassName)}
        />
        {children}
        {append}
      </>
    );
  }
  if (isSvgElement(first)) {
    return (
      <>
        <KitIcon
          name="loading"
          data-slot="button-spinner"
          className={cn(spinnerClass, spinnerClassName)}
        />
        {rest}
        {append}
      </>
    );
  }
  return (
    <>
      {/* `contents` não cria caixa: o `gap` do botão segue valendo. A cor
          transparente herdada esconde o texto mantendo a largura; `invisible`
          tiraria o rótulo do nome acessível. */}
      <span className="contents text-transparent">
        {children}
        {append}
      </span>
      <KitIcon
        name="loading"
        data-slot="button-spinner"
        className={cn(spinnerClass, "absolute inset-0 m-auto size-fit", spinnerClassName)}
      />
    </>
  );
}

// A superfície do botão de alternância marcado: um degrau acima do estilo
// dado (`outlined`, `text` e `solo` ganham o fundo `tonal`; o `tonal`, o `flat`). O
// `flat` já é o topo e o `plain` é texto: ficam, e o `pressedIcon` marca.
const pressedVariant: Record<KitVariant, KitVariant> = {
  outlined: "tonal",
  text: "tonal",
  tonal: "flat",
  flat: "flat",
  plain: "plain",
  solo: "tonal",
};

/** O que o `usePressedLook` recebe: as props da alternância e do visual. */
export interface PressedLookInput {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  pressedIcon?: ReactNode;
  variant: KitVariant;
  size: ButtonSizeName;
  prependIcon?: ReactNode;
  appendIcon?: ReactNode;
  children?: ReactNode;
}

/** A alternância resolvida: o estado, a troca, a superfície e o conteúdo. */
export interface PressedLook {
  /** Se o botão alterna (veio `pressed`, `defaultPressed` ou `onPressedChange`). */
  toggle: boolean;
  /** O estado em vigor; `false` fora da alternância. */
  pressed: boolean;
  /** Pede a troca (nada fora da alternância). */
  flip: () => void;
  /** A superfície em vigor: um degrau acima marcado. */
  variant: KitVariant;
  prependIcon: ReactNode;
  appendIcon: ReactNode;
  children: ReactNode;
}

/**
 * A alternância do `Button` (`pressed`, `defaultPressed`, `onPressedChange`),
 * pelo `useControllableState`, com o visual do estado: a superfície um degrau
 * acima e o `pressedIcon` no lugar do ícone (o do início, ou o do fim sem
 * ele; no `icon` sem os dois, o conteúdo). Sem ícone nenhum, o `pressedIcon`
 * entra antes do rótulo e, desmarcado, fica invisível no lugar: a largura não
 * muda ao alternar. `flat` e `plain` sem `pressedIcon` não mostram o estado:
 * avisa em dev.
 */
export function usePressedLook(input: PressedLookInput): PressedLook {
  const { pressedIcon, variant, size, prependIcon, appendIcon, children } = input;
  const toggle =
    input.pressed !== undefined ||
    input.defaultPressed !== undefined ||
    input.onPressedChange !== undefined;
  const [value, setValue] = useControllableState({
    value: input.pressed,
    defaultValue: input.defaultPressed ?? false,
    onChange: input.onPressedChange,
    name: "Button.pressed",
  });
  const pressed = toggle && value;
  const invisible = toggle && pressedIcon == null && (variant === "flat" || variant === "plain");
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && invisible) {
      warnOnce(
        `Button: alternância no \`${variant}\` sem \`pressedIcon\` não mostra o estado marcado. Passe o \`pressedIcon\` ou use \`outlined\`, \`text\` ou \`tonal\`.`,
      );
    }
  }, [invisible, variant]);
  const base = { prependIcon, appendIcon, children };
  const icons =
    !toggle || pressedIcon == null
      ? base
      : prependIcon == null && appendIcon != null
        ? { ...base, appendIcon: pressed ? pressedIcon : appendIcon }
        : prependIcon == null && size === "icon"
          ? { ...base, children: pressed ? pressedIcon : children }
          : {
              ...base,
              prependIcon: pressed
                ? pressedIcon
                : (prependIcon ?? <span className="invisible inline-flex">{pressedIcon}</span>),
            };
  return {
    toggle,
    pressed,
    flip: () => {
      if (toggle) setValue(!value);
    },
    variant: pressed ? pressedVariant[variant] : variant,
    ...icons,
  };
}

/**
 * Anuncia o sucesso pela região viva única do kit (`useAnnounce`), na subida
 * do sucesso à vista (inclusive de `undefined` a `true`). Montar já com
 * sucesso não anuncia.
 */
export function useSuccessAnnounce(showSuccess: boolean, label: string): void {
  const announce = useAnnounce();
  const wasShowing = useRef(showSuccess);
  useEffect(() => {
    if (showSuccess && !wasShowing.current) announce(label);
    wasShowing.current = showSuccess;
  }, [showSuccess, label, announce]);
}
