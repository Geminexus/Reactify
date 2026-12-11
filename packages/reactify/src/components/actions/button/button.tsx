import { useId, type ComponentProps, type CSSProperties, type ReactNode, type Ref } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";

import {
  buttonBlockTables,
  ButtonSiblings,
  buttonSizeTables,
  LoadingContent,
  SuccessLayers,
  useSuccessAnnounce,
  usePressedLook,
  useSuccessVisible,
  type ReasonTooltipProps,
} from "./button-parts";
import { buttonHeights, buttonPillRadiusTables, type ButtonSizeName } from "./button-sizes";
import {
  useButtonFeedback,
  type ButtonFeedback,
  type ButtonFeedbackEffectVars,
} from "./button-feedback";
import { cn } from "../../../lib/utils";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { warnOnce } from "../../../lib/dev-warning";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import {
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { resolveResponsive, withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { LoadingBorder, loadingRadiusClass } from "../../../lib/loading-border";
import type { WithoutAnchorProps, WithoutFormProps } from "../../../lib/element-exclusive-props";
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

const sizeClasses: Record<ButtonSizeName, string> = {
  sm: `${buttonHeights.sm.height} px-3`,
  md: `${buttonHeights.md.height} px-4`,
  lg: `${buttonHeights.lg.height} px-5 text-title`,
  icon: "size-(--density-control-height)",
};

type ButtonSize = ButtonSizeName;

// Raio do traço da borda de carregamento na pílula no tamanho fixo: a base da
// tabela por breakpoint (metade da altura, a do celular e a de mesa).
const pillLoadingRadiusClasses = buttonPillRadiusTables.screen.base;

// `plain` é o texto solto, com a cara de link: o sublinhado do link do kit
// (token `--link-decoration`, 1px, afastamento `var(--spacing)`, 2px no hover),
// sem caixa. Não usa o utilitário `link`, que fixa a cor em `--link`: aqui a
// cor é o tom do `color`, sem depender da ordem dos utilitários no CSS. O
// desabilitado não engrossa o traço. No celular, o `after` estende a área de
// toque a 44px sem mudar a altura do texto; a partir de `sm:` volta ao tamanho
// do rótulo.
const plainClass =
  "h-auto! px-0! underline decoration-link-decoration decoration-1 underline-offset-(--spacing) hover:not-data-disabled:decoration-2 after:absolute after:inset-x-0 after:-inset-y-3 sm:after:hidden";

/**
 * Classes e `style` (a variável `--kit-color` da cor livre) do visual do
 * botão. Serve ao `Button` e a quem precisa de um link com a cara do botão
 * (o `ActionBar`).
 */
export function buttonStyle({
  variant = "outlined",
  color = "neutral",
  size = "md",
  sizeClassName,
  rounded,
}: {
  variant?: KitVariant;
  color?: KitColor;
  size?: ButtonSize;
  /** As classes de tamanho no lugar das do `size` (o tamanho por breakpoint). */
  sizeClassName?: string;
  rounded?: KitRounded;
}): { className: string; style?: CSSProperties } {
  const surface = surfaceProps(variant, color);
  return {
    className: cn(
      baseClass,
      sizeClassName || sizeClasses[size],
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
 * carregamento), `success` (a camada do ✓ e do rótulo de sucesso) e, só com
 * `feedback`, `feedbackContent` (o invólucro do conteúdo, que remonta a cada
 * disparo) e `feedbackEffect` (a camada do `slots.feedbackEffect`). A raiz é
 * o `className`.
 */
export const buttonParts = [
  "prependIcon",
  "appendIcon",
  "spinner",
  "success",
  "feedbackContent",
  "feedbackEffect",
] as const;
export type ButtonPart = (typeof buttonParts)[number];

/**
 * Os atributos `data-*` estáveis do Button (`StateAttribute`), para o CSS e
 * os testes de quem usa. `data-disabled` vem do Base UI.
 */
export const buttonStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["flat", "tonal", "outlined", "text", "plain", "solo"],
    when: "O estilo da superfície em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-color",
    when: "O papel em vigor (`color`): um tom do kit ou a cor livre dada.",
  },
  { part: "root", attr: "data-loading", when: "Em andamento (`loading`)." },
  { part: "root", attr: "data-success", when: "O sucesso à vista (`success`)." },
  {
    part: "root",
    attr: "data-pressed",
    when: "Botão de alternância marcado (`pressed` ou `defaultPressed`); o `aria-pressed` diz o mesmo.",
  },
  {
    part: "root",
    attr: "data-disabled",
    when: "Bloqueado: `disabled` (com ou sem motivo) ou carregando.",
  },
  {
    part: "root",
    attr: "data-feedback",
    values: ["odd", "even"],
    when: "Cada disparo do `feedback` (nunca na montagem): `odd` no 1º, `even` no 2º e assim alternado, para a animação da raiz recomeçar (o mesmo `@keyframes` sob dois nomes, um por valor). Ausente antes do 1º disparo.",
  },
  {
    part: "feedbackContent",
    attr: "data-feedback",
    when: "A parte remontou num disparo do `feedback`: a animação dela (`data-feedback:` no `classNames.feedbackContent`) começa do zero a cada disparo, com um nome só.",
  },
] as const satisfies readonly StateAttribute<ButtonPart>[];

/**
 * As props do Button que aceitam valor por breakpoint (`{ base, sm, md, lg,
 * xl }` ou `{ mobile }`). As outras de forma (`variant`, `color`, `disabled`,
 * `loading`) recebendo objeto geram `console.error` em dev e ficam no padrão.
 */
export const buttonResponsiveProps = ["size", "block"] as const;

/**
 * O estado que a função de cada parte em `classNames` recebe: carregando, o
 * sucesso à vista e desabilitado. `loading` e `success` são os mesmos de
 * `data-loading` e `data-success` na raiz; `disabled` é só a prop `disabled`
 * (com ou sem motivo), enquanto o `data-disabled` da raiz também vale
 * carregando.
 */
export interface ButtonClassState {
  loading: boolean;
  success: boolean;
  disabled: boolean;
  /** Botão de alternância marcado (`data-pressed`); `false` fora da alternância. */
  pressed: boolean;
}

/** As subpeças do kit que o Button desenha, para o `slotProps`. */
export interface ButtonSlotProps {
  /**
   * A dica do motivo do desabilitado (`disabled` em texto): lado, alinhamento
   * e classes do balão (`side`, `align`, `className`, `classNames`).
   */
  tooltip: ReasonTooltipProps;
}

/** As partes que o Button deixa trocar por `slots`, com o que cada uma recebe. */
export interface ButtonSlotVars {
  /**
   * A camada de efeito de cada disparo do `feedback` (partículas, um brilho):
   * desenhada sobre o botão (`absolute inset-0`, `pointer-events: none`,
   * `aria-hidden`), fora do layout e do nome acessível, sem recorte (pode
   * sair da caixa). Monta de novo a cada disparo, então a animação começa do
   * zero; fica até o próximo disparo ou até o `done()`. Nunca na montagem.
   */
  feedbackEffect: ButtonFeedbackEffectVars;
}

// As props do kit, comuns ao botão e ao link (`href`).
interface ButtonOwnProps extends KitCommonProps {
  /**
   * Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado,
   * mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a
   * descrição acessível. Prefira o motivo a um botão mudo sempre que a
   * pessoa puder resolver o bloqueio ("Sem estoque no depósito").
   *
   * Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado
   * do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`,
   * `last:`, `space-x-*`): o irmão conta como filho.
   */
  disabled?: boolean | string;
  /**
   * Ocupa a largura toda do contêiner (`w-full`). Aceita valor por breakpoint,
   * resolvido por CSS (sem esperar a hidratação): `block={{ mobile: true }}` é a
   * largura toda só no celular, como no rodapé de um formulário.
   */
  block?: Responsive<boolean>;
  /**
   * Estilo da superfície (vocabulário do kit). `outlined`: as ações
   * comuns. `flat`: a ação principal da área, uma por vez. `text`: ação
   * discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação
   * dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem
   * borda, com o `color` só no texto e no ícone. Padrão: `outlined`.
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
   * Como o `loading` aparece. `spinner`: o indicador girando, como descrito
   * em `loading`. `border`: um traço percorre a borda do botão e o conteúdo
   * fica como está, à vista; o botão segue bloqueado, focável e com
   * `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto
   * corre. Padrão: `spinner`.
   */
  loadingVariant?: "spinner" | "border";
  /**
   * A ação terminou bem: o conteúdo dá lugar ao ✓ e ao `successLabel` (no
   * `size="icon"`, só o ✓; o `aria-label` continua sendo o nome), e o rótulo é
   * anunciado ao leitor de tela. O sucesso volta sozinho ao normal depois de
   * `Timing.success` (padrão 2000 ms) e chama o `onSuccessEnd`. Para um novo sucesso, o app
   * passa `success` a `false` e depois a `true`: um novo ciclo de `loading`
   * com `success` parado em `true` não o mostra de novo. Montar já com `true`
   * mostra o sucesso, mas não anuncia (o sucesso veio antes do botão existir).
   * `loading` vence se os dois vierem, e o tempo só conta depois.
   *
   * O anúncio sai pela região viva única do kit (`useAnnounce`), sem nó extra
   * ao lado do `<button>`.
   *
   * Passe `success={false}` desde a montagem, nunca `undefined` até o
   * sucesso: a prop presente liga o estado, com as camadas normal e de sucesso
   * sempre montadas na mesma célula (a maior define a largura, que não muda
   * na troca nem na volta). Ir de `undefined` para `true` remonta o conteúdo e
   * a largura salta (o anúncio sai igual).
   */
  success?: boolean;
  /**
   * Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso
   * aparecer (`success` em `true` e sem `loading`).
   */
  onSuccessEnd?: () => void;
  /** Rótulo curto do sucesso. Padrão: o `saved` das mensagens do kit ("Salvo"). */
  successLabel?: string;
  /** Classes extras no botão; vencem as do kit no merge. */
  className?: string;
  /**
   * Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada
   * parte aceita texto ou função do estado (`ButtonClassState`):
   * `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<ButtonPart, ButtonClassState>;
  /**
   * Props das subpeças do kit (`ButtonSlotProps`): `tooltip`, a dica do
   * motivo do desabilitado. Somam às do kit e às dos padrões (`KitDefaults`,
   * chave `Button`); a instância vence.
   *
   * @example
   * <Button disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Vender</Button>
   */
  slotProps?: SlotProps<ButtonSlotProps>;
  /**
   * Retorno a cada disparo (`ButtonFeedback`): a vibração (`haptic`), a
   * animação `pop` do kit e as portas da animação do app: o `data-feedback`
   * da raiz (`odd`/`even`, alternado), a parte `feedbackContent` (remonta a
   * cada disparo) e o `slots.feedbackEffect`. Nunca dispara na montagem. Roda
   * depois do `onClick`; o `event.preventDefault()` nele cancela o disparo.
   *
   * @example
   * <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />} feedback={{ haptic: "tap", animation: "pop" }}><HeartIcon aria-hidden /></Button>
   */
  feedback?: ButtonFeedback;
  /**
   * Conteúdo trocável por parte (`ButtonSlotVars`): `feedbackEffect`, a
   * camada de efeito de cada disparo do `feedback`.
   *
   * @example
   * slots={{ feedbackEffect: ({ reducedMotion, done }) => (reducedMotion ? null : <Burst onEnd={done} />) }}
   */
  slots?: Slots<ButtonSlotVars>;
}

interface TextButtonProps extends ButtonOwnProps {
  /**
   * `sm` para listas densas; `lg` para a ação de uma tela vazia. Padrão: `md`.
   * Aceita valor por breakpoint (`{ base: "sm", md: "md" }`), resolvido por CSS.
   */
  size?: Responsive<"sm" | "md" | "lg">;
}

interface IconButtonProps extends ButtonOwnProps {
  /**
   * Só ícone: sempre (`"icon"`) ou num breakpoint (`{ mobile: "icon" }`, a
   * barra de ações que vira ícones no celular). Exige `aria-label`, que vira o
   * nome acessível do botão; por breakpoint, ele contém o texto do rótulo
   * visível (rótulo "Imprimir", `aria-label="Imprimir pedido"`), para quem
   * fala o que vê achar o botão (WCAG 2.5.3). Por breakpoint, o rótulo
   * (`children`) sai só na faixa do `icon` e fica o `prependIcon` (ou o
   * `appendIcon`); a altura
   * segue por CSS, mas a troca do conteúdo é por JS: no servidor vale o da
   * `base`, e a troca acontece na hidratação.
   */
  size: Responsive<ButtonSizeName>;
  "aria-label": string;
}

/** Sem `href`: as props do `<button>` (do `Button` do Base UI) e o `ref` dele. */
interface ButtonElementProps
  extends
    Omit<
      ButtonPrimitive.Props,
      "className" | "color" | "disabled" | "children" | keyof WithoutAnchorProps
    >,
    WithoutAnchorProps {
  /** Conteúdo do botão: o rótulo. */
  children?: ReactNode;
  href?: undefined;
  /**
   * Botão de alternância (favoritar, seguir, silenciar), controlado: marcado
   * ou não. Com `pressed`, `defaultPressed` ou `onPressedChange`, o botão ganha
   * `aria-pressed` e `data-pressed` e o clique alterna o estado (o `onClick`
   * roda antes; `event.preventDefault()` nele não alterna). Marcado, o
   * `outlined` e o `text` ganham o fundo `tonal` da cor, e o `tonal`, o
   * `flat`; o `flat` e o `plain` ficam como estão (use o `pressedIcon`). O
   * rótulo não muda: o estado sai do `aria-pressed`.
   *
   * @example
   * <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}><HeartIcon aria-hidden /></Button>
   */
  pressed?: boolean;
  /** Estado inicial da alternância, sem controlar. Ver `pressed`. */
  defaultPressed?: boolean;
  /** Chamado a cada alternância pedida, com o estado novo. */
  onPressedChange?: (pressed: boolean) => void;
  /**
   * O ícone do estado marcado (o coração cheio): toma o lugar do
   * `prependIcon` (ou, sem ele, do `appendIcon`; no `size="icon"` sem os
   * dois, do conteúdo). Sem ícone nenhum, entra antes do rótulo.
   */
  pressedIcon?: ReactNode;
}

/**
 * Com `href`: as props de `<a>` (`target`, `rel`, `download`, `hrefLang`,
 * `referrerPolicy`) e o `ref` dele, sem as de formulário (`type`, `form`,
 * `formAction`). Desabilitado ou carregando, o elemento volta a ser um
 * `<button>` desabilitado: o `ref` recebe o que estiver na tela.
 */
interface ButtonAnchorProps
  extends
    Omit<ComponentProps<"a">, "className" | "color" | "href" | "type" | "ref" | "children">,
    Pick<ButtonPrimitive.Props, "render" | "nativeButton" | "focusableWhenDisabled">,
    WithoutFormProps {
  /** Conteúdo do link: o rótulo. */
  children?: ReactNode;
  /**
   * Destino: o botão vira o link do app (`linkRenderer` do kit), com a cara de
   * botão e o papel de link. Desabilitado ou carregando, volta a ser um
   * `<button>` desabilitado, que não navega. Com `render`, vale o `render`.
   */
  href: string;
  /** Alvo do link. Em `_blank`, o `rel` ganha `noopener noreferrer`. */
  target?: string;
  /**
   * Relação do link com o destino. Só vale com `href` (no `<a>`; o link
   * desabilitado ou carregando volta a `<button>` sem ele). Em `_blank`, soma
   * `noopener noreferrer` aos tokens dados, sem repetir: `"external"` vira
   * `"external noopener noreferrer"`.
   */
  rel?: string;
  /** Ref do `<a>` (do `<button>` desabilitado, quando volta a ser botão). */
  ref?: Ref<HTMLAnchorElement>;
  /** Link não alterna: a alternância (`pressed`) é só do `<button>`. */
  pressed?: never;
  defaultPressed?: never;
  onPressedChange?: never;
  pressedIcon?: never;
}

/**
 * As props do Button sem `href`: o tamanho (com `icon`, exige `aria-label`:
 * sem ele, não compila) e as props e o `ref` de `<button>`.
 */
export type ButtonProps = (TextButtonProps | IconButtonProps) & ButtonElementProps;

/**
 * As props do Button com `href`: as de `<a>` e o `ref` dele; as de formulário
 * (`type`, `form`, `formAction`) não compilam.
 */
export type ButtonLinkProps = (TextButtonProps | IconButtonProps) & ButtonAnchorProps;

// O que o corpo do Button lê, sem a separação por elemento do tipo público:
// as props seguem ao Base UI (botão) ou ao `linkRenderer` (link) como vieram.
type ButtonAnyProps = ButtonOwnProps &
  Omit<ButtonPrimitive.Props, "className" | "color" | "disabled"> & {
    size?: Responsive<ButtonSizeName>;
    href?: string;
  } & Pick<ComponentProps<"a">, AnchorOnlyProp> &
  Pick<ButtonElementProps, "pressed" | "defaultPressed" | "onPressedChange" | "pressedIcon">;

// As props só de `<a>`: vão ao `linkRenderer` e nunca ao `<button>` (o link
// desabilitado ou carregando volta a ser botão).
type AnchorOnlyProp = "target" | "rel" | "download" | "hrefLang" | "referrerPolicy";

// As props da dica do motivo que as peças deixam trocar (`slotProps.tooltip`);
// mora com as peças internas do botão e sai pela peça pública.
export type { ReasonTooltipProps };
// Os tipos do retorno (`feedback`) moram com a lógica dele e saem pela peça.
export type { ButtonFeedback, ButtonFeedbackEffectVars };

/**
 * Botão do kit, sobre o `Button` do Base UI. Para navegar, use `href`: o botão
 * vira o link do app (`linkRenderer`) e volta a `<button>` quando desabilitado
 * ou carregando. `render` troca o elemento em casos fora disso (passe
 * `nativeButton={false}` quando não for `<button>`); com `href` e `render`,
 * vale o `render`.
 *
 * `variant`, `color`, `rounded` e `size` (sem `icon`) aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `Button`); `className` e
 * `classNames` também, e as classes somam às da instância.
 *
 * `size` e `block` aceitam valor por breakpoint (`buttonResponsiveProps`). A
 * raiz traz `data-loading` e `data-success` quando verdadeiros, para o CSS.
 *
 * @example
 * <Button variant="flat" color="primary" block={{ mobile: true }}>Salvar pedido</Button>
 */
export function Button(publicProps: ButtonProps | ButtonLinkProps) {
  // O tipo público separa as props por elemento; o corpo as lê juntas.
  const allProps = publicProps as ButtonAnyProps;
  // O padrão de tamanho nunca traz `icon` (o tipo da chave o exclui): o `icon`
  // fixo passa por fora de `useKitDefaults`. O por breakpoint (mesmo com
  // `icon`) passa por ele, que aplica a precedência (`{ mobile: v }` compõe).
  const iconSize = allProps.size === "icon";
  const kitProps = { ...allProps, size: iconSize ? undefined : (allProps.size as TextSizes) };
  const defaults = useKitDefaults("Button", kitProps, { size: "md", block: false });
  const {
    variant: variantProp,
    color: colorProp,
    size: resolvedSize,
    rounded,
    prependIcon,
    appendIcon,
    loading: loadingProp,
    loadingVariant = "spinner",
    success,
    onSuccessEnd,
    successLabel,
    disabled: disabledProp,
    block = false,
    focusableWhenDisabled,
    className,
    classNames,
    slotProps,
    feedback,
    slots,
    style,
    children,
    href,
    target,
    rel,
    download,
    hrefLang,
    referrerPolicy,
    render,
    nativeButton,
    onKeyUp,
    onClick,
    // A alternância sai do `usePressedLook` (que lê `defaults`): fora do `props`.
    pressed: _pressed,
    defaultPressed: _defaultPressed,
    onPressedChange: _onPressedChange,
    pressedIcon: _pressedIcon,
    "aria-describedby": describedBy,
    ...props
  } = defaults;
  // As de forma sem breakpoint: objeto avisa em dev e fica no padrão.
  const accepted = buttonResponsiveProps;
  const variant = withoutBreakpoints(variantProp, "Button.variant", accepted) ?? "outlined";
  const color = withoutBreakpoints(colorProp, "Button.color", accepted) ?? "neutral";
  const loading = withoutBreakpoints(loadingProp, "Button.loading", accepted) ?? false;
  const disabledValue = withoutBreakpoints(disabledProp, "Button.disabled", accepted);
  const size = useButtonSize(allProps, iconSize ? "icon" : resolvedSize, prependIcon, appendIcon);
  const blockClassName = useResponsiveClasses(block, buttonBlockTables, false, "Button.block");
  const { messages, linkRenderer: renderLink } = useKit();
  const reasonId = useId();
  // O sucesso escondido pelo carregando só conta o tempo quando aparece.
  const showSuccess = useSuccessVisible(success === true, loading, onSuccessEnd);
  if (href !== undefined && render !== undefined) {
    warnOnce("Button: `href` e `render` juntos; vale o `render` e o `href` é ignorado.");
  }
  const disabled = Boolean(disabledValue);
  const reason = disabledReasonText(disabledValue);
  const look = usePressedLook({ ...defaults, variant, size: size.fixed });
  const { toggle, pressed } = look;
  const state: ButtonClassState = { loading, success: showSuccess, disabled, pressed };
  const reaction = useButtonFeedback({
    feedback,
    toggle,
    pressed,
    effectSlot: slots?.feedbackEffect,
    contentClassName: resolvePartClass(classNames?.feedbackContent, state),
    effectClassName: resolvePartClass(classNames?.feedbackEffect, state),
  });
  // Link só habilitado e parado: desabilitado ou carregando, o botão não navega.
  const asLink = href !== undefined && render === undefined && !disabled && !loading;
  const savedLabel = successLabel ?? messages.saved;
  useSuccessAnnounce(showSuccess, savedLabel);
  const borderLoading = loading && loadingVariant === "border";
  const content = reaction.wrap(
    <ButtonContent
      collapsed={size.collapsed}
      prependIcon={look.prependIcon}
      appendIcon={look.appendIcon}
      classNames={classNames}
      state={state}
      spinner={loading && !borderLoading}
      inline={variant === "text" || variant === "plain"}
    >
      {look.children}
    </ButtonContent>,
  );
  const surface = buttonStyle({
    variant: look.variant,
    color,
    size: size.fixed,
    sizeClassName: size.className,
    rounded,
  });
  const button = (
    <ButtonPrimitive
      // As props do app (e as que o gatilho de uma dica ou de um menu junta)
      // vêm antes: o `data-slot` e os `data-*` de estado são do kit.
      {...props}
      data-slot="button"
      data-variant={variant}
      data-color={color}
      data-loading={loading || undefined}
      data-success={showSuccess || undefined}
      data-pressed={pressed || undefined}
      data-feedback={reaction.rootValue}
      // Só quando a peça decide: senão vale o `aria-pressed`/`aria-busy` do app.
      {...(toggle ? { "aria-pressed": pressed } : {})}
      {...(loading ? { "aria-busy": true } : {})}
      aria-describedby={
        [describedBy, reason === undefined ? undefined : reasonId].filter(Boolean).join(" ") ||
        undefined
      }
      disabled={disabled || loading}
      // Carregando continua focável: o foco não some do meio do formulário.
      // Com motivo, também: o tooltip abre no teclado e no mouse.
      focusableWhenDisabled={loading || reason !== undefined || focusableWhenDisabled}
      nativeButton={asLink ? false : nativeButton}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        look.flip();
        // O retorno do clique que marca (ou de todo clique, no `press`).
        reaction.trigger(toggle && !pressed);
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        // Com `nativeButton={false}` o Base UI clica no Space; link nativo só
        // ativa com Enter, então o Space não passa para o clique.
        if (asLink && event.key === " ") event.preventBaseUIHandler();
      }}
      render={
        asLink
          ? linkRender(renderLink, href, { target, rel, download, hrefLang, referrerPolicy })
          : render
      }
      className={cn(
        surface.className,
        borderLoading && borderLoadingClass(rounded, size, variant),
        blockClassName,
        className,
      )}
      style={mergeStyle(surface.style, style)}
    >
      {borderLoading && <LoadingBorder shape="box" />}
      {success === undefined ? (
        content
      ) : (
        <SuccessLayers
          showSuccess={showSuccess}
          label={savedLabel}
          iconOnly={size.iconOnly}
          successClassName={resolvePartClass(classNames?.success, state)}
        >
          {content}
        </SuccessLayers>
      )}
      {reaction.effect}
    </ButtonPrimitive>
  );
  if (reason === undefined) return button;
  return (
    <ButtonSiblings
      button={button}
      reason={reason}
      reasonId={reasonId}
      tooltipProps={slotProps?.tooltip}
    />
  );
}

// O conteúdo: ícones, rótulo e, carregando, o indicador. Cada parte passa
// pelo `resolvePartClass` com o estado. Na faixa do `icon` por breakpoint
// (`collapsed`), o rótulo sai e fica um ícone só (o `prependIcon` ou, sem ele,
// o `appendIcon`).
function ButtonContent({
  collapsed,
  prependIcon,
  appendIcon,
  classNames,
  state,
  spinner,
  inline,
  children,
}: {
  collapsed: boolean;
  prependIcon: ReactNode;
  appendIcon: ReactNode;
  classNames: ButtonOwnProps["classNames"];
  state: ButtonClassState;
  spinner: boolean;
  inline: boolean;
  children: ReactNode;
}) {
  const leadIcon = prependIcon ?? (collapsed ? appendIcon : undefined);
  const leadPart = prependIcon ? "prependIcon" : "appendIcon";
  const prepend = leadIcon ? (
    <IconSlot className={resolvePartClass(classNames?.[leadPart], state)}>{leadIcon}</IconSlot>
  ) : null;
  const append =
    appendIcon && !collapsed ? (
      <IconSlot className={resolvePartClass(classNames?.appendIcon, state)}>{appendIcon}</IconSlot>
    ) : null;
  const label = collapsed ? null : children;
  if (!spinner) {
    return (
      <>
        {prepend}
        {label}
        {append}
      </>
    );
  }
  return (
    <LoadingContent
      inline={inline}
      hasPrepend={prepend !== null}
      append={append}
      spinnerClassName={resolvePartClass(classNames?.spinner, state)}
    >
      {label}
    </LoadingContent>
  );
}

type TextSize = Exclude<ButtonSizeName, "icon">;
// O `size` da instância como a chave do `KitDefaults` o aceita: o por
// breakpoint com `icon` passa por ele também (o tipo só não o descreve).
type TextSizes = Responsive<TextSize> | undefined;

interface ButtonSizeState {
  /** O tamanho fixo; com breakpoint, o da base. */
  fixed: ButtonSizeName;
  /** As classes por breakpoint; `""` no tamanho fixo. */
  className: string;
  /** O raio da borda de carregamento na pílula por breakpoint; `""` no tamanho fixo. */
  pillRadiusClassName: string;
  /** Só ícone agora (sempre ou na faixa do `icon`). */
  iconOnly: boolean;
  /** Na faixa do `icon` por breakpoint: o rótulo sai. */
  collapsed: boolean;
}

// O tamanho: as classes por breakpoint (CSS) e, quando algum breakpoint é
// `icon`, a faixa atual por JS. Sem `icon` no objeto, a tela não é assinada.
// `resolved` já vem com a precedência do `useKitDefaults` (o `{ mobile: v }`
// composto com o padrão); o `fallback` é o padrão da peça.
function useButtonSize(
  props: ButtonAnyProps,
  resolved: Responsive<ButtonSizeName> | undefined,
  prependIcon: ReactNode,
  appendIcon: ReactNode,
): ButtonSizeState {
  const { mobileBreakpoint } = useKit().display;
  const fallback: TextSize = "md";
  const size = resolved ?? fallback;
  const byBreakpoint = typeof size === "object" && size !== null;
  const responsiveSize = byBreakpoint ? size : undefined;
  const className = useResponsiveClasses(responsiveSize, buttonSizeTables, fallback, "Button.size");
  const pillRadiusClassName = useResponsiveClasses(
    responsiveSize,
    buttonPillRadiusTables,
    fallback,
    "Button.size",
  );
  const iconSomewhere = byBreakpoint ? Object.values(size).includes("icon") : size === "icon";
  const current = useResponsiveValue<ButtonSizeName>(
    byBreakpoint && iconSomewhere ? size : fallback,
    {
      fallback,
      label: "Button.size",
    },
  );
  if (iconSomewhere && !props["aria-label"] && !props["aria-labelledby"]) {
    warnOnce(
      "Button.size: `icon` tira o rótulo e o botão fica sem nome; passe `aria-label` com o nome da ação.",
    );
  }
  if (byBreakpoint && iconSomewhere && !prependIcon && !appendIcon) {
    warnOnce(
      "Button.size: `icon` por breakpoint pede `prependIcon` (ou `appendIcon`): na faixa do ícone, " +
        "o rótulo sai e só o ícone fica.",
    );
  }
  const iconOnly = byBreakpoint ? current === "icon" : size === "icon";
  return {
    fixed: byBreakpoint
      ? (resolveResponsive(size, "base", { mobileBreakpoint, fallback }) ?? fallback)
      : size,
    className,
    pillRadiusClassName,
    iconOnly,
    collapsed: byBreakpoint && iconOnly,
  };
}

// O traço da borda de carregamento: o raio do botão (o da pílula por
// breakpoint) e, no `flat`, o contorno interno do movimento reduzido.
function borderLoadingClass(
  rounded: KitRounded | undefined,
  size: ButtonSizeState,
  variant: KitVariant,
): string {
  return cn(
    "motion-loading-border",
    rounded === "full"
      ? size.pillRadiusClassName || pillLoadingRadiusClasses[size.fixed]
      : loadingRadiusClass(rounded ?? "md"),
    // No `flat` o fio recolorido some sobre o preenchimento sólido: no
    // movimento reduzido, um contorno interno na cor do texto marca o
    // carregamento. Só no `flat`; o `outlined` já tem o fio visível.
    variant === "flat" && "motion-reduce:shadow-[inset_0_0_0_1px_currentColor]",
  );
}

// O `render` do botão que é link: o `linkRenderer` do app com as props do
// Base UI e as só de `<a>`, que chegam só aqui, nunca ao `<button>`.
function linkRender(
  renderLink: ReturnType<typeof useKit>["linkRenderer"],
  href: string,
  anchor: Pick<ButtonAnyProps, AnchorOnlyProp>,
): NonNullable<ButtonPrimitive.Props["render"]> {
  const { target, rel, download, hrefLang, referrerPolicy } = anchor;
  return (linkProps) =>
    // As props do Base UI são as de um elemento HTML; o cast duplo ajusta o
    // tipo ao `LinkRenderProps`, como nas abas.
    renderLink(href, linkProps.children, {
      ...(linkProps as unknown as LinkRenderProps),
      role: undefined,
      ...(target ? { target } : {}),
      rel: linkRel(rel, target),
      download,
      hrefLang,
      referrerPolicy,
    });
}

// O `rel` do link: em `_blank`, os tokens dados mais `noopener noreferrer`, sem
// repetir; fora dele, o dado.
function linkRel(rel: string | undefined, target: string | undefined): string | undefined {
  if (target !== "_blank") return rel;
  const tokens = new Set(rel?.split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return [...tokens].join(" ");
}

type ButtonStyle = ButtonPrimitive.Props["style"];

// O `style` do Base UI também pode ser função do estado; a cor livre do kit
// entra por baixo, e o que quem usa passa vence.
function mergeStyle(base: CSSProperties | undefined, own: ButtonStyle): ButtonStyle {
  if (!base) return own;
  if (typeof own === "function") return (state) => ({ ...base, ...own(state) });
  return { ...base, ...own };
}
