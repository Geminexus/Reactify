import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";

import { Tooltip } from "../../overlay/tooltip/tooltip";
import { cn } from "../../../lib/utils";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { warnOnce } from "../../../lib/dev-warning";
import { KitIcon } from "../../../lib/kit-icon";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import type { ClassNames } from "../../../lib/customization";
import { LoadingBorder, loadingRadiusClass } from "../../../lib/loading-border";
import {
  roundedClass,
  surfaceProps,
  type KitColor,
  type KitRounded,
  type KitVariant,
} from "../../../foundations/vocabulary";

/**
 * Classes do botão que não dependem de estilo nem de cor: forma, tipografia,
 * foco, estados e movimento. A cor vem de `surfaceProps` (vocabulário do kit);
 * o `primitives/button.tsx` (vocabulário do shadcn) segue só para os
 * primitivos e as telas antigas.
 *
 * No celular, `md`, `lg` e `icon` têm 44px de altura (alvo de toque); a partir
 * de `sm:` (640px) voltam à altura de mesa. O `plain` mantém a altura do texto
 * e ganha 44px só de área de toque. `sm` é para listas densas e não
 * serve como alvo principal no celular.
 */
const baseClass = [
  "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent",
  "font-sans text-ui whitespace-nowrap select-none",
  // Afunda 3% ao pressionar (`motion-press`). Esta lista vence a do
  // `motion-press` na cascata, então repete a duração dele para a escala
  // (entra e volta em `--duration-press`); a troca de cor segue na rápida.
  "motion-press transition-[background-color,border-color,color,scale] ease-enter",
  "duration-[var(--duration-fast),var(--duration-fast),var(--duration-fast),var(--duration-press)]",
  "focus-visible:focus-outline",
  // Carregando não esmaece: o rótulo precisa seguir legível (contraste AA).
  "data-disabled:cursor-not-allowed data-disabled:not-aria-busy:opacity-55 aria-busy:cursor-progress",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
].join(" ");

const sizeClasses = {
  sm: "h-8 px-3",
  md: "h-11 px-4 sm:h-9",
  lg: "h-12 px-5 text-title sm:h-10",
  icon: "size-11 sm:size-9",
} as const;

type ButtonSize = keyof typeof sizeClasses;

// Raio do traço da borda de carregamento na pílula: metade da altura de cada
// tamanho (a do celular e a de mesa, como em `sizeClasses`).
const pillLoadingRadiusClasses: Record<ButtonSize, string> = {
  sm: "[--loading-radius:calc(var(--spacing)*4)]",
  md: "[--loading-radius:calc(var(--spacing)*5.5)] sm:[--loading-radius:calc(var(--spacing)*4.5)]",
  lg: "[--loading-radius:calc(var(--spacing)*6)] sm:[--loading-radius:calc(var(--spacing)*5)]",
  icon: "[--loading-radius:calc(var(--spacing)*5.5)] sm:[--loading-radius:calc(var(--spacing)*4.5)]",
};

// `plain` é o texto solto, com a cara de link: sublinhado da marca, sem caixa.
// No celular, o `after` estende a área de toque a 44px sem mudar a altura do
// texto; a partir de `sm:` volta ao tamanho do rótulo.
const plainClass =
  "h-auto! px-0! underline decoration-brand decoration-1 underline-offset-4 hover:not-data-disabled:decoration-2 after:absolute after:inset-x-0 after:-inset-y-3 sm:after:hidden";

/**
 * Classes e `style` (a variável `--kit-color` da cor livre) do visual do
 * botão. Serve ao `Button` e a quem precisa de um link com a cara do botão
 * (o `ActionBar`).
 */
export function buttonStyle({
  variant = "outlined",
  color = "neutral",
  size = "md",
  rounded,
}: {
  variant?: KitVariant;
  color?: KitColor;
  size?: ButtonSize;
  rounded?: KitRounded;
}): { className: string; style?: CSSProperties } {
  const surface = surfaceProps(variant, color);
  return {
    className: cn(
      baseClass,
      sizeClasses[size],
      rounded && roundedClass(rounded),
      surface.className,
      variant === "plain" && plainClass,
    ),
    style: surface.style,
  };
}

/**
 * As partes internas do botão, para `classNames`: `prependIcon` e
 * `appendIcon` (a casa de cada ícone), `spinner` (o indicador de
 * carregamento) e `success` (a camada do ✓ e do rótulo de sucesso). A raiz é
 * o `className`.
 */
export const buttonParts = ["prependIcon", "appendIcon", "spinner", "success"] as const;
export type ButtonPart = (typeof buttonParts)[number];

interface ButtonOwnProps extends Omit<ButtonPrimitive.Props, "className" | "color" | "disabled"> {
  /**
   * Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado,
   * mas focável, e o motivo abre num tooltip (mouse e foco) e vira a
   * descrição acessível. Prefira o motivo a um botão mudo sempre que a
   * pessoa puder resolver o bloqueio ("Sem estoque no depósito").
   */
  disabled?: boolean | string;
  /** Ocupa a largura toda do contêiner (`w-full`), como no rodapé de um formulário no celular. */
  block?: boolean;
  /**
   * Estilo da superfície (vocabulário do kit). `outlined` (padrão): as ações
   * comuns. `flat`: a ação principal da área, uma por vez. `text`: ação
   * discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação
   * dentro do texto, com o sublinhado da marca.
   */
  variant?: KitVariant;
  /**
   * Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação
   * principal; `destructive` apaga ou interrompe (sempre com ícone e texto).
   * Padrão: `neutral`.
   */
  color?: KitColor;
  /** Raio no lugar do raio do papel do botão. */
  rounded?: KitRounded;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  prependIcon?: ReactNode;
  /** Ícone depois do rótulo. Decorativo: fica fora do nome acessível. */
  appendIcon?: ReactNode;
  /**
   * Em andamento: bloqueia novos cliques sem tirar o foco do botão. Só o
   * `prependIcon` (ou um `<svg>` que seja filho direto) cede o lugar ao
   * indicador; sem ele, o indicador cobre o conteúdo, que fica transparente no
   * lugar, e a largura e o nome acessível não mudam. Em `text` e `plain` sem
   * ícone, que não têm caixa, o indicador entra antes do rótulo, que continua
   * visível.
   *
   * O rótulo fica o mesmo enquanto carrega: trocar o texto ("Salvar" →
   * "Salvando") muda a largura do botão. O indicador e o `aria-busy` dizem que
   * a ação está em andamento; o resultado se anuncia depois (`success` ou o
   * erro da tela).
   */
  loading?: boolean;
  /**
   * Como o `loading` aparece. `spinner` (padrão): o indicador girando, como
   * descrito em `loading`. `border`: um traço percorre a borda do botão e o
   * conteúdo fica como está, à vista; o botão segue bloqueado, focável e com
   * `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto
   * corre.
   */
  loadingVariant?: "spinner" | "border";
  /**
   * A ação terminou bem: o conteúdo dá lugar ao ✓ e ao `successLabel` (no
   * `size="icon"`, só o ✓; o `aria-label` continua sendo o nome), e o rótulo é
   * anunciado ao leitor de tela. O sucesso volta sozinho ao normal depois de
   * `SUCCESS_VISIBLE_MS` e chama o `onSuccessEnd`; para mostrar de novo, passe
   * `false` e depois `true`. Montar já com `true` funciona. `loading` vence se
   * os dois vierem.
   *
   * Passe `success={false}` desde a montagem, nunca `undefined` até o
   * sucesso: a prop presente liga o estado, com as camadas normal e de sucesso
   * sempre montadas na mesma célula (a maior define a largura, que não muda
   * na troca nem na volta) e a região de anúncio montada vazia, condição para
   * o leitor de tela perceber a mudança. Ir de `undefined` para `true`
   * remonta o conteúdo e a largura salta.
   *
   * Com `success` definido, o Button renderiza um irmão `sr-only` (a região de
   * anúncio) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos
   * (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho.
   */
  success?: boolean;
  /** Chamado quando o sucesso some, `SUCCESS_VISIBLE_MS` depois de `success` passar a `true`. */
  onSuccessEnd?: () => void;
  /** Rótulo curto do sucesso. Padrão: o `saved` das mensagens do kit ("Salvo"). */
  successLabel?: string;
  /**
   * Destino: o botão vira o link do app (`linkRenderer` do kit), com a cara de
   * botão e o papel de link. Desabilitado ou carregando, volta a ser um
   * `<button>` desabilitado, que não navega. Com `render`, vale o `render`.
   */
  href?: string;
  /** Alvo do link (`href`). Em `_blank`, o link leva `rel="noopener noreferrer"`. */
  target?: string;
  /** Classes extras no botão; vencem as do kit no merge. */
  className?: string;
  /** Classes por parte (`buttonParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ButtonPart>;
}

interface TextButtonProps extends ButtonOwnProps {
  /** `sm` para listas densas; `md` é o padrão; `lg` para a ação de uma tela vazia. */
  size?: "sm" | "md" | "lg";
}

interface IconButtonProps extends ButtonOwnProps {
  /** Só ícone. Exige `aria-label`, que vira o nome acessível do botão. */
  size: "icon";
  "aria-label": string;
}

/** Botão só de ícone exige `aria-label` no tipo: sem ele, não compila. */
export type ButtonProps = TextButtonProps | IconButtonProps;

/** Quanto tempo o sucesso fica à vista antes de o botão voltar ao normal. */
export const SUCCESS_VISIBLE_MS = 1600;

/**
 * Botão do kit, sobre o `Button` do Base UI. `render` troca o elemento
 * (um `<a>` de navegação, por exemplo; nesse caso passe `nativeButton={false}`).
 *
 * `variant`, `color`, `rounded` e `size` (sem `icon`) aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `Button`); `className` e
 * `classNames` também, e as classes somam às da instância.
 */
export function Button(allProps: ButtonProps) {
  // O padrão de tamanho nunca traz `icon` (o tipo da chave o exclui): só a
  // instância só de ícone o usa, então ele passa por fora de `useKitDefaults`.
  const defaults = useKitDefaults("Button", {
    ...allProps,
    size: allProps.size === "icon" ? undefined : allProps.size,
  });
  const {
    variant = "outlined",
    color = "neutral",
    size: _size,
    rounded,
    prependIcon,
    appendIcon,
    loading = false,
    loadingVariant = "spinner",
    success,
    onSuccessEnd,
    successLabel,
    disabled: disabledProp,
    block = false,
    focusableWhenDisabled,
    className,
    classNames,
    style,
    children,
    href,
    target,
    render,
    nativeButton,
    onKeyUp,
    "aria-describedby": describedBy,
    ...props
  } = defaults;
  const size: ButtonSize = allProps.size ?? defaults.size ?? "md";
  const { messages, linkRenderer: renderLink } = useKit();
  const reasonId = useId();
  const successVisible = useSuccessVisible(success === true, onSuccessEnd);
  if (href !== undefined && render !== undefined) {
    warnOnce("Button: `href` e `render` juntos; vale o `render` e o `href` é ignorado.");
  }
  const disabled = Boolean(disabledProp);
  const reason = typeof disabledProp === "string" && disabledProp !== "" ? disabledProp : undefined;
  // Link só habilitado e parado: desabilitado ou carregando, o botão não navega.
  const asLink = href !== undefined && render === undefined && !disabled && !loading;
  const savedLabel = successLabel ?? messages.saved;
  const prepend = prependIcon ? (
    <IconSlot className={classNames?.prependIcon}>{prependIcon}</IconSlot>
  ) : null;
  const append = appendIcon ? (
    <IconSlot className={classNames?.appendIcon}>{appendIcon}</IconSlot>
  ) : null;
  const borderLoading = loading && loadingVariant === "border";
  const content =
    loading && !borderLoading ? (
      <LoadingContent
        inline={variant === "text" || variant === "plain"}
        hasPrepend={prepend !== null}
        append={append}
        spinnerClassName={classNames?.spinner}
      >
        {children}
      </LoadingContent>
    ) : (
      <>
        {prepend}
        {children}
        {append}
      </>
    );
  const showSuccess = successVisible && !loading;
  const look = buttonStyle({ variant, color, size, rounded });
  const button = (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-color={color}
      aria-busy={loading || undefined}
      aria-describedby={
        [describedBy, reason === undefined ? undefined : reasonId].filter(Boolean).join(" ") ||
        undefined
      }
      disabled={disabled || loading}
      // Carregando continua focável: o foco não some do meio do formulário.
      // Com motivo, também: o tooltip abre no teclado e no mouse.
      focusableWhenDisabled={loading || reason !== undefined || focusableWhenDisabled}
      nativeButton={asLink ? false : nativeButton}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        // Com `nativeButton={false}` o Base UI clica no Space; link nativo só
        // ativa com Enter, então o Space não passa para o clique.
        if (asLink && event.key === " ") event.preventBaseUIHandler();
      }}
      render={
        asLink
          ? (linkProps) =>
              // As props do Base UI são as de um elemento HTML; o cast duplo
              // ajusta o tipo ao `LinkRenderProps`, como nas abas.
              renderLink(href, linkProps.children, {
                ...(linkProps as unknown as LinkRenderProps),
                role: undefined,
                ...(target ? { target } : {}),
                ...(target === "_blank" ? { rel: "noopener noreferrer" } : {}),
              })
          : render
      }
      className={cn(
        look.className,
        borderLoading && [
          "motion-loading-border",
          rounded === "full" ? pillLoadingRadiusClasses[size] : loadingRadiusClass(rounded ?? "md"),
          // No `flat` o fio recolorido some sobre o preenchimento sólido: no
          // movimento reduzido, um contorno interno na cor do texto marca o
          // carregamento. Só no `flat`; o `outlined` já tem o fio visível.
          variant === "flat" && "motion-reduce:shadow-[inset_0_0_0_1px_currentColor]",
        ],
        block && "w-full",
        className,
      )}
      style={mergeStyle(look.style, style)}
      {...props}
    >
      {borderLoading && <LoadingBorder shape="box" />}
      {success === undefined ? (
        content
      ) : (
        <SuccessLayers
          showSuccess={showSuccess}
          label={savedLabel}
          iconOnly={size === "icon"}
          successClassName={classNames?.success}
        >
          {content}
        </SuccessLayers>
      )}
    </ButtonPrimitive>
  );
  return withSiblings(button, {
    reason,
    reasonId,
    announcement: success === undefined ? undefined : showSuccess ? savedLabel : "",
  });
}

/**
 * O botão com o que fica ao lado dele: o tooltip e a descrição do motivo do
 * desabilitado, e a região de anúncio do sucesso. Sem nenhum, o botão sozinho.
 */
function withSiblings(
  button: ReactElement,
  {
    reason,
    reasonId,
    announcement,
  }: { reason: string | undefined; reasonId: string; announcement: string | undefined },
): ReactElement {
  if (reason === undefined && announcement === undefined) return button;
  return (
    <>
      {reason === undefined ? (
        button
      ) : (
        // `text-balance`: o motivo longo quebra em linhas parelhas, sem viúva.
        <Tooltip content={reason} className="text-meta text-balance">
          {button}
        </Tooltip>
      )}
      {/* O tooltip só existe aberto; a descrição acessível fica sempre. */}
      {reason !== undefined && (
        <span id={reasonId} className="sr-only">
          {reason}
        </span>
      )}
      {/* A região de anúncio fica fora do botão: dentro dele seria filho
          apresentacional e o leitor de tela não a anunciaria. */}
      {announcement !== undefined && (
        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
      )}
    </>
  );
}

/**
 * O sucesso à vista: liga quando `success` passa a `true` (ou monta assim) e
 * desliga sozinho depois de `SUCCESS_VISIBLE_MS`, chamando o `onEnd`.
 */
function useSuccessVisible(success: boolean, onEnd: (() => void) | undefined): boolean {
  const [ended, setEnded] = useState(false);
  const [previous, setPrevious] = useState(success);
  // Cada novo `true` recomeça: o fim do anterior não vale mais.
  if (previous !== success) {
    setPrevious(success);
    setEnded(false);
  }
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  });
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => {
      setEnded(true);
      onEndRef.current?.();
    }, SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [success]);
  return success && !ended;
}

type ButtonStyle = ButtonPrimitive.Props["style"];

// O `style` do Base UI também pode ser função do estado; a cor livre do kit
// entra por baixo, e o que quem usa passa vence.
function mergeStyle(base: CSSProperties | undefined, own: ButtonStyle): ButtonStyle {
  if (!base) return own;
  if (typeof own === "function") return (state) => ({ ...base, ...own(state) });
  return { ...base, ...own };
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
function SuccessLayers({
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
function LoadingContent({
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
