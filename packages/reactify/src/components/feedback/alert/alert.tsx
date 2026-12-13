import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";

import { Button } from "../../actions/button/button";
import { progressToneTokens } from "../../../foundations/progress-colors";
import {
  isKitTone,
  roundedClass,
  surfaceProps,
  type KitColor,
  type DensityStep,
  type HeadingLevel,
  type KitDensity,
  type KitRounded,
} from "../../../foundations/vocabulary";
import { IconSlot } from "../../../lib/icon-slot";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { headingTag } from "../../../lib/heading";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useControllableState } from "../../../lib/use-controllable-state";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";

import { useAlertDismiss } from "./alert-dismiss";

export type AlertTone = "info" | "success" | "warning" | "danger";

/**
 * Superfície do aviso (vocabulário do kit, sem tinta de hover: o aviso não é
 * clicável). `tonal` (padrão): fundo suave do tom com o fio de estrutura.
 * `outlined`: sem fundo, contorno e texto no tom. `flat`: fundo sólido do tom.
 * `solo`: fundo da superfície neutra (`muted`), sem fio, texto no tom.
 */
export type AlertVariant = "tonal" | "outlined" | "flat" | "solo";

// Largura do contorno fixa em toda variante (a peça não muda de tamanho); só
// a cor do fio muda. O `tonal` mantém o fio de estrutura; o `flat` e o `solo` o escondem.
const variantBorder: Record<AlertVariant, string> = {
  tonal: "border-border",
  outlined: "",
  flat: "border-transparent",
  solo: "border-transparent",
};

// Respiro e vão por densidade, com a margem negativa do X que o encaixa no
// respiro (alvo de 44px no celular, 36px a partir de `sm`) sem crescer o
// aviso. Sem `density` (nem padrão do `KitDefaults`), o `inherit` lê as variáveis
// da subárvore (`--density-alert-*`), que seguem o `data-density` do ancestral e
// o `data-kit-density` do `<html>`; o `default` delas repete o degrau `default`.
// No compacto o alvo de 44px não cabe no respiro de 8px: o aviso cresce para
// 44px no celular e o X fica rente à borda, sem passar dela. Cada breakpoint
// repete a densidade com a variante dele (`md:`, `@kit-md:`), com a margem do
// X de mesa (a partir de `sm` o alvo é de 36px); a base segue a tela, porque o
// alvo de toque é do dedo, não da coluna.
const alertBoxTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit:
        "gap-(--density-alert-gap) px-(--density-alert-padding-x) py-(--density-alert-padding-y)",
      compact: "gap-2 px-3 py-2",
      default: "gap-3 px-4 py-3",
      comfortable: "gap-4 px-5 py-4",
    },
    sm: {
      inherit:
        "sm:gap-(--density-alert-gap) sm:px-(--density-alert-padding-x) sm:py-(--density-alert-padding-y)",
      compact: "sm:gap-2 sm:px-3 sm:py-2",
      default: "sm:gap-3 sm:px-4 sm:py-3",
      comfortable: "sm:gap-4 sm:px-5 sm:py-4",
    },
    md: {
      inherit:
        "md:gap-(--density-alert-gap) md:px-(--density-alert-padding-x) md:py-(--density-alert-padding-y)",
      compact: "md:gap-2 md:px-3 md:py-2",
      default: "md:gap-3 md:px-4 md:py-3",
      comfortable: "md:gap-4 md:px-5 md:py-4",
    },
    lg: {
      inherit:
        "lg:gap-(--density-alert-gap) lg:px-(--density-alert-padding-x) lg:py-(--density-alert-padding-y)",
      compact: "lg:gap-2 lg:px-3 lg:py-2",
      default: "lg:gap-3 lg:px-4 lg:py-3",
      comfortable: "lg:gap-4 lg:px-5 lg:py-4",
    },
    xl: {
      inherit:
        "xl:gap-(--density-alert-gap) xl:px-(--density-alert-padding-x) xl:py-(--density-alert-padding-y)",
      compact: "xl:gap-2 xl:px-3 xl:py-2",
      default: "xl:gap-3 xl:px-4 xl:py-3",
      comfortable: "xl:gap-4 xl:px-5 xl:py-4",
    },
  },
  container: {
    base: {
      inherit:
        "gap-(--density-alert-gap) px-(--density-alert-padding-x) py-(--density-alert-padding-y)",
      compact: "gap-2 px-3 py-2",
      default: "gap-3 px-4 py-3",
      comfortable: "gap-4 px-5 py-4",
    },
    sm: {
      inherit:
        "@kit-sm:gap-(--density-alert-gap) @kit-sm:px-(--density-alert-padding-x) @kit-sm:py-(--density-alert-padding-y)",
      compact: "@kit-sm:gap-2 @kit-sm:px-3 @kit-sm:py-2",
      default: "@kit-sm:gap-3 @kit-sm:px-4 @kit-sm:py-3",
      comfortable: "@kit-sm:gap-4 @kit-sm:px-5 @kit-sm:py-4",
    },
    md: {
      inherit:
        "@kit-md:gap-(--density-alert-gap) @kit-md:px-(--density-alert-padding-x) @kit-md:py-(--density-alert-padding-y)",
      compact: "@kit-md:gap-2 @kit-md:px-3 @kit-md:py-2",
      default: "@kit-md:gap-3 @kit-md:px-4 @kit-md:py-3",
      comfortable: "@kit-md:gap-4 @kit-md:px-5 @kit-md:py-4",
    },
    lg: {
      inherit:
        "@kit-lg:gap-(--density-alert-gap) @kit-lg:px-(--density-alert-padding-x) @kit-lg:py-(--density-alert-padding-y)",
      compact: "@kit-lg:gap-2 @kit-lg:px-3 @kit-lg:py-2",
      default: "@kit-lg:gap-3 @kit-lg:px-4 @kit-lg:py-3",
      comfortable: "@kit-lg:gap-4 @kit-lg:px-5 @kit-lg:py-4",
    },
    xl: {
      inherit:
        "@kit-xl:gap-(--density-alert-gap) @kit-xl:px-(--density-alert-padding-x) @kit-xl:py-(--density-alert-padding-y)",
      compact: "@kit-xl:gap-2 @kit-xl:px-3 @kit-xl:py-2",
      default: "@kit-xl:gap-3 @kit-xl:px-4 @kit-xl:py-3",
      comfortable: "@kit-xl:gap-4 @kit-xl:px-5 @kit-xl:py-4",
    },
  },
};

const alertCloseTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "-my-(--density-alert-close-my) -me-(--density-alert-close-me)",
      compact: "-my-2 -me-2",
      default: "-my-3 -me-3 sm:-my-2 sm:-me-2",
      comfortable: "-my-3 -me-4 sm:-my-2 sm:-me-3",
    },
    sm: {
      inherit: "sm:-my-(--density-alert-close-my) sm:-me-(--density-alert-close-me)",
      compact: "sm:-my-2 sm:-me-2",
      default: "sm:-my-2 sm:-me-2",
      comfortable: "sm:-my-2 sm:-me-3",
    },
    md: {
      inherit: "md:-my-(--density-alert-close-my) md:-me-(--density-alert-close-me)",
      compact: "md:-my-2 md:-me-2",
      default: "md:-my-2 md:-me-2",
      comfortable: "md:-my-2 md:-me-3",
    },
    lg: {
      inherit: "lg:-my-(--density-alert-close-my) lg:-me-(--density-alert-close-me)",
      compact: "lg:-my-2 lg:-me-2",
      default: "lg:-my-2 lg:-me-2",
      comfortable: "lg:-my-2 lg:-me-3",
    },
    xl: {
      inherit: "xl:-my-(--density-alert-close-my) xl:-me-(--density-alert-close-me)",
      compact: "xl:-my-2 xl:-me-2",
      default: "xl:-my-2 xl:-me-2",
      comfortable: "xl:-my-2 xl:-me-3",
    },
  },
  container: {
    base: {
      inherit: "-my-(--density-alert-close-my) -me-(--density-alert-close-me)",
      compact: "-my-2 -me-2",
      default: "-my-3 -me-3 sm:-my-2 sm:-me-2",
      comfortable: "-my-3 -me-4 sm:-my-2 sm:-me-3",
    },
    sm: {
      inherit: "@kit-sm:-my-(--density-alert-close-my) @kit-sm:-me-(--density-alert-close-me)",
      compact: "@kit-sm:-my-2 @kit-sm:-me-2",
      default: "@kit-sm:-my-2 @kit-sm:-me-2",
      comfortable: "@kit-sm:-my-2 @kit-sm:-me-3",
    },
    md: {
      inherit: "@kit-md:-my-(--density-alert-close-my) @kit-md:-me-(--density-alert-close-me)",
      compact: "@kit-md:-my-2 @kit-md:-me-2",
      default: "@kit-md:-my-2 @kit-md:-me-2",
      comfortable: "@kit-md:-my-2 @kit-md:-me-3",
    },
    lg: {
      inherit: "@kit-lg:-my-(--density-alert-close-my) @kit-lg:-me-(--density-alert-close-me)",
      compact: "@kit-lg:-my-2 @kit-lg:-me-2",
      default: "@kit-lg:-my-2 @kit-lg:-me-2",
      comfortable: "@kit-lg:-my-2 @kit-lg:-me-3",
    },
    xl: {
      inherit: "@kit-xl:-my-(--density-alert-close-my) @kit-xl:-me-(--density-alert-close-me)",
      compact: "@kit-xl:-my-2 @kit-xl:-me-2",
      default: "@kit-xl:-my-2 @kit-xl:-me-2",
      comfortable: "@kit-xl:-my-2 @kit-xl:-me-3",
    },
  },
};

/**
 * As props do Alert que aceitam valor por breakpoint. `variant` e `color`
 * recebendo objeto geram `console.error` em dev e ficam no padrão.
 */
export const alertResponsiveProps = ["density"] as const;

// Cor da faixa lateral: o traço sólido do tom, o mesmo do `Progress`; cor
// livre passa direto.
function accentColor(color: KitColor): string {
  return isKitTone(color) ? `var(--${progressToneTokens[color]})` : color;
}

/** As partes do Alert que aceitam classe em `classNames`. */
export const alertParts = ["icon", "title", "content", "actions", "close"] as const;
export type AlertPart = (typeof alertParts)[number];

/** Os `data-*` de estado do Alert, para estilo por CSS. */
export const alertStates = [
  {
    part: "root",
    attr: "data-tone",
    values: ["info", "success", "warning", "danger"],
    when: "O tom em vigor (`tone`).",
  },
  {
    part: "root",
    attr: "data-variant",
    values: ["tonal", "outlined", "flat", "solo"],
    when: "A superfície em vigor (`variant`).",
  },
] as const satisfies readonly StateAttribute<AlertPart>[];

/** O que cada slot do Alert recebe (`slots`). */
export interface AlertSlotMap {
  /** O conteúdo da casa do ícone: o ícone em vigor (o do tom, ou o `icon`). */
  icon: { tone: AlertTone; icon: ReactNode };
  /** O conteúdo do título, dentro do elemento do kit (o do `headingLevel`). */
  title: { title: ReactNode };
  /**
   * O X inteiro (com `closable`): `close` pede fechar como o X do kit (a
   * saída, o `onOpenChange`), e `label` é o nome acessível padrão dele.
   */
  close: { close: () => void; label: string };
}

// O que a raiz (`motion.div`) controla: o arrasto e a animação são do kit, e
// `title`, `color` e `children` são props do aviso, não atributos nativos.
type AlertNativeProps = Omit<
  ComponentPropsWithRef<"div">,
  | "title"
  | "color"
  | "children"
  | "className"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
>;

/**
 * As props do Alert. As nativas de `div` (`id`, `data-*`, `aria-*`, eventos,
 * `ref`) chegam à raiz; o arrasto e a animação ficam com o kit.
 */
export interface AlertProps extends AlertNativeProps, KitCommonProps {
  /**
   * Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (`danger` e
   * `warning` são anunciados na hora). Padrão: `info`.
   */
  tone?: AlertTone;
  /**
   * Cor no lugar da cor do tom: outro tom do kit (`primary`, `neutral`,
   * `progress`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do
   * `tone`. Com cor livre, o contraste AA do texto fica com quem passa a cor.
   */
  color?: KitColor;
  /** Superfície. Padrão: `tonal`. */
  variant?: AlertVariant;
  /**
   * Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou
   * `false` para tirar o ícone. Sem ícone, o título carrega o tom sozinho:
   * escreva-o de modo que o sentido não dependa da cor.
   */
  icon?: ReactNode | false;
  /** Frase curta do que aconteceu, em destaque. */
  title?: ReactNode;
  /** Nível do título (`h1`…`h6`). Sem ele, o título é um `div`. */
  headingLevel?: HeadingLevel;
  /** Detalhe e próximo passo. */
  children?: ReactNode;
  /**
   * Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar
   * a cor do aviso em qualquer variante, use `color="currentColor"` no Button.
   */
  actions?: ReactNode | ((api: { close: () => void }) => ReactNode);
  /**
   * Respiro e vão do aviso. Sem a prop nem padrão (`KitDefaults`), segue a
   * densidade da subárvore (`data-density` num ancestral, `data-kit-density` do
   * `<html>`; `default` sem nenhum). Aceita valor por breakpoint
   * (`{ base: "compact", md: "default" }`), resolvido por CSS; com
   * `{ mobile: v }`, acima do celular volta à da subárvore.
   */
  density?: Responsive<KitDensity>;
  /** Raio dos cantos. Padrão: `xl`. */
  rounded?: KitRounded;
  /**
   * `start`: faixa de 4px na cor sólida do tom (a do traço do `Progress`) na
   * borda inicial. Sem ela, o aviso só tem o contorno da variante.
   */
  border?: "start";
  /** Classes extras na raiz do aviso (margem, largura). */
  className?: string;
  /**
   * Classes por parte (`alertParts`): `icon` (a casa do ícone), `title`,
   * `content` (o detalhe), `actions` e `close` (o X). O `close` já tem classes
   * responsivas de margem (`sm:-my-2 sm:-me-2`): para trocá-las, use o mesmo
   * prefixo (`sm:my-0`).
   */
  classNames?: ClassNames<AlertPart>;
  /**
   * Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou
   * mouse) além de 80px pede o fechamento; abaixo disso, volta ao lugar.
   * Espace os avisos com `gap` no contêiner: o vão recolhe junto; com
   * `space-y-*`, os vizinhos saltam esse espaço.
   */
  closable?: boolean;
  /** Aviso visível (controlado). Padrão: aberto, sem estado no app. */
  open?: boolean;
  /** Estado inicial do modo não controlado. Padrão: `true`. */
  defaultOpen?: boolean;
  /**
   * Chamado quando o X, o arrasto ou o `close` de `actions` pedem fechar
   * (`false`). Controlado, quem usa decide: se o `open` não mudar, o aviso
   * fica e o X segue valendo.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Chamado uma vez, ao fim da saída (depois de deslizar e de a altura
   * recolher): é onde o app tira o aviso da lista.
   */
  onExited?: () => void;
  /** Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. */
  dismissLabel?: string;
  /**
   * Conteúdo das partes, com o padrão em `renderDefault`: `icon` (o que vai
   * na casa do ícone, que o kit mantém com a medida e o alinhamento), `title`
   * (o texto, dentro do elemento do título) e `close` (o X inteiro, com o
   * `close` do kit). O slot desenha a parte mesmo sem a prop (`icon` com
   * `false`, sem `title`); `null` a tira. Aceita padrão pelo `KitDefaults`
   * (chave `Alert`): um ícone próprio por tom em todo o app, por exemplo.
   * Atenção ao `title` no padrão: ele roda em todo aviso da subárvore, também
   * nos sem `title`; devolva `renderDefault()` (vazio sem título) quando não
   * houver o que acrescentar.
   *
   * @example
   * slots={{ icon: ({ tone }, renderDefault) => (tone === "danger" ? <ShieldAlertIcon /> : renderDefault()) }}
   */
  slots?: Slots<AlertSlotMap>;
}

/**
 * Aviso fixo na página. Todo tom tem ícone e texto (a cor nunca é a única
 * pista). `danger` e `warning` são anunciados na hora (`role="alert"`).
 *
 * `variant`, `color`, `density`, `rounded`, `border` e `closable` aceitam padrão
 * pelo `KitProvider` e pelo `KitDefaults` (chave `Alert`). Um `color` padrão vale como a prop: troca a cor de todo
 * tom da subárvore, e o ícone e o anúncio continuam os do `tone`.
 *
 * Partes (`alertParts`): `icon`, `title`, `content`, `actions` e `close`.
 * `className` é o aviso; `className` e `classNames` somam aos dos padrões.
 * `slots` troca o conteúdo do ícone, do título e o X, com `renderDefault`.
 * As props nativas de `div` e a `ref` chegam à raiz; estados em `alertStates`.
 */
export function Alert(allProps: AlertProps) {
  const {
    tone = "info",
    color: colorProp,
    variant: variantProp,
    icon,
    title,
    headingLevel,
    children,
    actions,
    className,
    classNames,
    density,
    rounded = "xl",
    border,
    closable = false,
    open: openProp,
    defaultOpen,
    onOpenChange,
    onExited,
    dismissLabel,
    slots,
    ref,
    style,
    onPointerDown,
    ...rest
  } = useKitDefaults("Alert", allProps, { density: SUBTREE_DENSITY });
  const accepted = alertResponsiveProps;
  const variant = withoutBreakpoints(variantProp, "Alert.variant", accepted) ?? "tonal";
  const color = withoutBreakpoints(colorProp, "Alert.color", accepted);
  const boxDensity = useResponsiveClasses(
    density ?? "inherit",
    alertBoxTables,
    "inherit",
    "Alert.density",
  );
  const closeDensity = useResponsiveClasses(
    density ?? "inherit",
    alertCloseTables,
    "inherit",
    "Alert.density",
  );
  const { messages, icons } = useKit();
  const surface = surfaceProps(variant, color ?? tone, { interactive: false });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? true,
    onChange: onOpenChange,
    name: "Alert.open",
  });
  const {
    mounted,
    rootRef,
    dragging,
    dragControls,
    requestClose,
    startDrag,
    handleDragEnd,
    onDragStart,
  } = useAlertDismiss({ open, setOpen, closable, onExited, onPointerDown, ref });
  // Ícone padrão de cada tom (`icons` do kit): a cor nunca é a única pista do tom.
  const iconNode = icon === false ? null : (icon ?? icons[tone]);
  const iconContent = renderSlot(slots?.icon, { tone, icon: iconNode }, () => iconNode);
  const titleContent =
    title || slots?.title !== undefined ? renderSlot(slots?.title, { title }, () => title) : null;

  const Title = headingLevel ? headingTag(headingLevel) : "div";

  if (!mounted) return null;

  // A cor da faixa vai inline: as classes de cor de borda da variante (`border-border`,
  // `border-<tom>-foreground`) vêm depois de `border-s-*` no CSS e a venceriam.
  const accent: CSSProperties | undefined =
    border === "start" ? { borderInlineStartColor: accentColor(color ?? tone) } : undefined;

  return (
    <motion.div
      {...rest}
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      data-slot="alert"
      data-tone={tone}
      data-variant={variant}
      ref={rootRef}
      style={{ ...surface.style, ...accent, ...style }}
      className={cn(
        "flex w-full items-start border text-ui",
        boxDensity,
        roundedClass(rounded),
        variantBorder[variant],
        border === "start" && "border-s-4",
        surface.className,
        // `pan-y`: o arrasto é só horizontal e a rolagem vertical segue livre.
        closable && "touch-pan-y",
        // Com `dragListener={false}` o motion não bloqueia a seleção: só
        // durante o arrasto o texto deixa de ser selecionável.
        dragging && "select-none",
        className,
      )}
      drag={closable ? "x" : false}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      onPointerDown={closable || onPointerDown ? startDrag : undefined}
      onDragStart={onDragStart}
      onDragEnd={handleDragEnd}
    >
      {hasContent(iconContent) && (
        <IconSlot slot="alert-icon" className={cn("h-5", classNames?.icon)}>
          {iconContent}
        </IconSlot>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {hasContent(titleContent) && (
          <Title
            data-slot="alert-title"
            className={cn("font-semibold break-words", classNames?.title)}
          >
            {titleContent}
          </Title>
        )}
        {children && (
          <div data-slot="alert-content" className={cn("break-words", classNames?.content)}>
            {children}
          </div>
        )}
        {actions && (
          <div
            data-slot="alert-actions"
            className={cn("mt-2 flex flex-wrap items-center gap-2", classNames?.actions)}
          >
            {typeof actions === "function" ? actions({ close: () => requestClose() }) : actions}
          </div>
        )}
      </div>
      {closable &&
        renderSlot(
          slots?.close,
          { close: () => requestClose(), label: dismissLabel ?? messages.dismissAlert },
          () => (
            // A margem negativa encaixa o alvo de toque (44px no celular) no
            // respiro do aviso, sem aumentar a altura dele.
            <Button
              variant="text"
              color="neutral"
              size="icon"
              aria-label={dismissLabel ?? messages.dismissAlert}
              className={cn("text-current", closeDensity, classNames?.close)}
              onClick={() => requestClose()}
            >
              {icons.close}
            </Button>
          ),
        )}
    </motion.div>
  );
}
