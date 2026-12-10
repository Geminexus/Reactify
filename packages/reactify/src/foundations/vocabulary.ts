import type { CSSProperties } from "react";

import { cssEntries, type KitBreakpoint, type Responsive } from "../lib/breakpoints";
import { warnOnce } from "../lib/dev-warning";
import { densityTables } from "../lib/density-tables";
import type { ResponsiveScope } from "../lib/responsive-scope";

/**
 * Vocabulário comum de props do kit (spec D2): `variant` diz o estilo, nunca o
 * papel; `color` diz o papel (um tom do kit) ou uma cor livre; `density`, a
 * altura e o espaçamento; `rounded`, o raio. Cada componente documenta quais
 * destas props aceita.
 *
 * As classes vivem em mapas de strings completas, sem montar nome de classe
 * por concatenação: o Tailwind só gera a classe que encontra escrita inteira.
 */

/**
 * Estilo da superfície.
 * - `flat`: fundo sólido do tom, texto na cor própria para ele.
 * - `tonal`: fundo suave tingido, texto no tom.
 * - `outlined`: sem fundo; contorno e texto no tom.
 * - `text`: sem fundo nem contorno; texto no tom e tinta suave no hover.
 * - `plain`: só o texto no tom, sem tinta no hover (mínimo, como um link).
 * - `solo`: fundo da superfície neutra (`muted`), sem borda; o tom tinge só
 *   o texto e o ícone (o fundo tingido é o `tonal`).
 */
export type KitVariant = "flat" | "tonal" | "outlined" | "text" | "plain" | "solo";

/**
 * Tons do kit. `progress` é índigo (andamento) e `info` é rosa; `danger` é o
 * estado de erro e `destructive`, a ação que apaga ou interrompe.
 */
export const kitTones = [
  "primary",
  "neutral",
  "info",
  "progress",
  "success",
  "warning",
  "danger",
  "destructive",
] as const;

export type KitTone = (typeof kitTones)[number];

/**
 * Cor CSS livre, pelos formatos aceitos: hexadecimal, funções de cor
 * (`rgb`, `hsl`, `oklch`, `oklab`, `lab`, `lch`, `color`, `color-mix`) e
 * variável CSS (`var(--x)`). Nome solto (`red`) não compila.
 */
export type KitCssColor =
  | `#${string}`
  | `rgb(${string}`
  | `rgba(${string}`
  | `hsl(${string}`
  | `hsla(${string}`
  | `oklch(${string}`
  | `oklab(${string}`
  | `lab(${string}`
  | `lch(${string}`
  | `color(${string}`
  | `color-mix(${string}`
  | `var(--${string})`
  | "currentColor";

/**
 * Um tom do kit ou uma cor CSS livre (`#3366ff`, `oklch(...)`, `var(--x)`,
 * `currentColor`).
 *
 * Com cor livre, o kit deriva fundo, hover e contorno por `color-mix` a partir
 * dela. No `flat`, o texto vira preto ou branco conforme a luminância relativa
 * da cor (`color(from ... xyz-d65 ...)`: preto acima de Y 0,179, branco abaixo,
 * a mesma regra do `--primary-foreground`); nos outros estilos o texto usa a própria cor, e o
 * contraste AA dela sobre o fundo da página é de quem a passa: o kit não tem
 * como verificá-lo. Valor inválido não quebra a renderização: ele só vira o
 * valor de uma variável CSS, que o navegador ignora.
 */
export type KitColor = KitTone | KitCssColor;

/**
 * Altura e espaçamento. `default` é o tamanho atual do kit.
 *
 * Precedência, da mais forte à mais fraca: a prop `density` da peça; o
 * `KitDefaults` da árvore (e os `defaults` de um `KitProvider` aninhado); a
 * preferência da pessoa (`useKitPreferences`, `data-density` no `<html>`); a
 * `density` do `createKit` e o `defaults.global.density` do `KitProvider` da
 * raiz, que vão só por CSS (`data-kit-density` no `<html>`, sem render).
 * Um `data-density` num ancestral (`foundations/density.css`) troca a
 * subárvore, também sem React.
 *
 * Sem prop nem `KitDefaults`, a peça lê as variáveis da subárvore: campos com
 * moldura, `Card`, `List`, `ListItem`, `DataTable`, `Chip`, `ChipGroup`,
 * `Alert`, `Pagination`, `ButtonToggle` e o `Skeleton` (presets `table`, `list`
 * e `card`). A `List` em linhas, sem densidade nenhuma, fica no `comfortable`.
 *
 * Nas peças, `density` aceita valor por breakpoint (`{ base: "compact", md:
 * "default" }`, `{ mobile: "compact" }`), resolvido por CSS (`densityClass`).
 */
export type KitDensity = "default" | "comfortable" | "compact";

/** Papel da escala de raio (`--radius-*`), `none` (reto) ou `full` (pílula). */
export type KitRounded = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "full";

/**
 * Escala a que a densidade se aplica: campo de formulário, linha de lista ou
 * tabela, bloco, ou a altura de controle. O Button segue o `size`, não a
 * densidade; a `control` é a altura dos tamanhos dele lida pela densidade
 * (`compact` é o `sm`), para o `ButtonToggle` se alinhar aos botões.
 */
export type KitDensityScale = "field" | "row" | "block" | "control";

const toneSet: ReadonlySet<string> = new Set(kitTones);

export function isKitTone(value: string): value is KitTone {
  return toneSet.has(value);
}

// Cada entrada separa a cor de repouso (`base`) do hover, para a superfície
// estática (cartão, chip sem ação) sair sem tinta no hover.
interface SurfaceClasses {
  base: string;
  hover: string;
}

// Hover só onde a peça não está desabilitada (`data-disabled` do Base UI). Os
// hovers de `outlined` e `text` reusam fundos tonais cujo par já passa AA em
// `contrast.test.ts`, assim como o hover do `tonal` da primária e do
// destrutivo; o hover do `tonal` dos estados e o do `flat` são misturas em
// `color-mix`, fora dessa verificação.
// O `solo` é a superfície neutra (`muted`) sem borda em todo tom: o `color`
// tinge só o texto. O hover sobe um degrau, para a `secondary`; o texto de
// cada tom sobre as duas está em `contrast.test.ts` (`soloPairs`).
const SOLO_HOVER = "hover:not-data-disabled:bg-secondary";

const toneClasses: Record<KitTone, Record<KitVariant, SurfaceClasses>> = {
  primary: {
    flat: {
      base: "bg-primary text-primary-foreground",
      hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--primary),black_12%)]",
    },
    tonal: {
      base: "bg-primary/10 text-primary-outline dark:bg-primary/20",
      hover: "hover:not-data-disabled:bg-primary/15 dark:hover:not-data-disabled:bg-primary/25",
    },
    outlined: {
      base: "border-primary-outline text-primary-outline",
      hover: "hover:not-data-disabled:bg-primary/10 dark:hover:not-data-disabled:bg-primary/20",
    },
    text: {
      base: "text-primary-outline",
      hover: "hover:not-data-disabled:bg-primary/10 dark:hover:not-data-disabled:bg-primary/20",
    },
    plain: { base: "text-primary-outline", hover: "" },
    solo: { base: "bg-muted text-primary-outline", hover: SOLO_HOVER },
  },
  neutral: {
    flat: {
      base: "bg-foreground text-background",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--foreground),var(--background)_12%)]",
    },
    tonal: {
      base: "bg-secondary text-secondary-foreground",
      // O hover lê `--tonal-hover` quando a superfície em volta o define (o
      // `Card` tonal, com o `--accent-raised`); fora dela, o `--accent`.
      hover: "hover:not-data-disabled:bg-[color:var(--tonal-hover,var(--accent))]",
    },
    outlined: { base: "border-input text-foreground", hover: "hover:not-data-disabled:bg-accent" },
    text: { base: "text-foreground", hover: "hover:not-data-disabled:bg-accent" },
    plain: { base: "text-foreground", hover: "" },
    solo: { base: "bg-muted text-foreground", hover: SOLO_HOVER },
  },
  info: {
    flat: {
      base: "bg-state-info-solid text-state-info-solid-foreground",
      hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-info-solid),black_12%)]",
    },
    tonal: {
      base: "bg-state-info text-state-info-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-info),var(--state-info-solid)_15%)]",
    },
    outlined: {
      base: "border-state-info-foreground text-state-info-foreground",
      hover: "hover:not-data-disabled:bg-state-info",
    },
    text: { base: "text-state-info-foreground", hover: "hover:not-data-disabled:bg-state-info" },
    plain: { base: "text-state-info-foreground", hover: "" },
    solo: { base: "bg-muted text-state-info-foreground", hover: SOLO_HOVER },
  },
  progress: {
    flat: {
      base: "bg-state-progress-solid text-state-progress-solid-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-progress-solid),black_12%)]",
    },
    tonal: {
      base: "bg-state-progress text-state-progress-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-progress),var(--state-progress-solid)_15%)]",
    },
    outlined: {
      base: "border-state-progress-foreground text-state-progress-foreground",
      hover: "hover:not-data-disabled:bg-state-progress",
    },
    text: {
      base: "text-state-progress-foreground",
      hover: "hover:not-data-disabled:bg-state-progress",
    },
    plain: { base: "text-state-progress-foreground", hover: "" },
    solo: { base: "bg-muted text-state-progress-foreground", hover: SOLO_HOVER },
  },
  success: {
    flat: {
      base: "bg-state-success-solid text-state-success-solid-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-success-solid),black_12%)]",
    },
    tonal: {
      base: "bg-state-success text-state-success-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-success),var(--state-success-solid)_15%)]",
    },
    outlined: {
      base: "border-state-success-foreground text-state-success-foreground",
      hover: "hover:not-data-disabled:bg-state-success",
    },
    text: {
      base: "text-state-success-foreground",
      hover: "hover:not-data-disabled:bg-state-success",
    },
    plain: { base: "text-state-success-foreground", hover: "" },
    solo: { base: "bg-muted text-state-success-foreground", hover: SOLO_HOVER },
  },
  warning: {
    flat: {
      base: "bg-state-warning-solid text-state-warning-solid-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-warning-solid),black_12%)]",
    },
    tonal: {
      base: "bg-state-warning text-state-warning-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-warning),var(--state-warning-solid)_15%)]",
    },
    outlined: {
      base: "border-state-warning-foreground text-state-warning-foreground",
      hover: "hover:not-data-disabled:bg-state-warning",
    },
    text: {
      base: "text-state-warning-foreground",
      hover: "hover:not-data-disabled:bg-state-warning",
    },
    plain: { base: "text-state-warning-foreground", hover: "" },
    solo: { base: "bg-muted text-state-warning-foreground", hover: SOLO_HOVER },
  },
  danger: {
    flat: {
      base: "bg-state-danger-solid text-state-danger-solid-foreground",
      hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-danger-solid),black_12%)]",
    },
    tonal: {
      base: "bg-state-danger text-state-danger-foreground",
      hover:
        "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--state-danger),var(--state-danger-solid)_15%)]",
    },
    outlined: {
      base: "border-state-danger-foreground text-state-danger-foreground",
      hover: "hover:not-data-disabled:bg-state-danger",
    },
    text: {
      base: "text-state-danger-foreground",
      hover: "hover:not-data-disabled:bg-state-danger",
    },
    plain: { base: "text-state-danger-foreground", hover: "" },
    solo: { base: "bg-muted text-state-danger-foreground", hover: SOLO_HOVER },
  },
  destructive: {
    flat: {
      base: "bg-destructive text-destructive-foreground",
      hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--destructive),black_12%)]",
    },
    tonal: {
      base: "bg-destructive/10 text-destructive dark:bg-destructive/20",
      hover:
        "hover:not-data-disabled:bg-destructive/15 dark:hover:not-data-disabled:bg-destructive/25",
    },
    outlined: {
      base: "border-destructive text-destructive",
      hover:
        "hover:not-data-disabled:bg-destructive/10 dark:hover:not-data-disabled:bg-destructive/20",
    },
    text: {
      base: "text-destructive",
      hover:
        "hover:not-data-disabled:bg-destructive/10 dark:hover:not-data-disabled:bg-destructive/20",
    },
    plain: { base: "text-destructive", hover: "" },
    solo: { base: "bg-muted text-destructive", hover: SOLO_HOVER },
  },
};

// Cor livre: tudo deriva de `--kit-color`, que `surfaceProps` põe no `style`.
const freeColorClasses: Record<KitVariant, SurfaceClasses> = {
  flat: {
    // Texto preto ou branco pela luminância relativa (Y) da cor, a mesma regra
    // do `--primary-foreground`: branco abaixo de Y 0,179, preto acima, onde os
    // dois dão ao menos 4,5:1. `color:` evita que o Tailwind leia o valor como
    // tamanho de fonte.
    base: "bg-(--kit-color) text-[color:color(from_var(--kit-color)_xyz-d65_calc(0.9505*clamp(0,(0.179_-_y)*999,1))_clamp(0,(0.179_-_y)*999,1)_calc(1.089*clamp(0,(0.179_-_y)*999,1)))]",
    hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--kit-color),black_12%)]",
  },
  tonal: {
    base: "bg-[color-mix(in_oklch,var(--kit-color)_14%,transparent)] text-(--kit-color)",
    hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--kit-color)_22%,transparent)]",
  },
  outlined: {
    base: "border-(--kit-color) text-(--kit-color)",
    hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--kit-color)_12%,transparent)]",
  },
  text: {
    base: "text-(--kit-color)",
    hover: "hover:not-data-disabled:bg-[color-mix(in_oklch,var(--kit-color)_12%,transparent)]",
  },
  plain: { base: "text-(--kit-color)", hover: "" },
  solo: { base: "bg-muted text-(--kit-color)", hover: SOLO_HOVER },
};

/**
 * Classes de cor da superfície para `variant` e `color` e, para cor livre, a
 * variável `--kit-color` que as classes leem por color-mix.
 *
 * Só cor: a largura do contorno fica com o componente (`border
 * border-transparent` na base, para `outlined` não mudar o tamanho da peça).
 * Cor livre fora dos formatos de `KitCssColor` (só chega por JS) avisa uma vez
 * com os tons aceitos; o AA do texto dela fica com quem passa a cor.
 *
 * `interactive` (padrão `true`) inclui a tinta de hover; superfície estática
 * (cartão, chip sem ação) passa `false` para não parecer clicável.
 */
export function surfaceProps(
  variant: KitVariant,
  color: KitColor,
  { interactive = true }: { interactive?: boolean } = {},
): { className: string; style?: CSSProperties } {
  if (isKitTone(color)) return { className: joinSurface(toneClasses[color][variant], interactive) };
  if (!cssColorPattern.test(color)) {
    warnOnce(
      `Reactify: cor "${color}" não é um tom nem uma cor CSS aceita. Use um dos tons (${kitTones.join(", ")}) ou #hex, rgb(), hsl(), oklch(), color-mix() ou var(--x).`,
    );
  }
  const style: CSSProperties & { "--kit-color": string } = { "--kit-color": color };
  return { className: joinSurface(freeColorClasses[variant], interactive), style };
}

// Espelha `KitCssColor` em tempo de execução, para o que chega por JS.
const cssColorPattern =
  /^(#|(rgba?|hsla?|oklch|oklab|lab|lch|color|color-mix)\(|var\(--[^)]+\)$|currentColor$)/;

// Junta duas strings literais inteiras; nenhum nome de classe é montado.
function joinSurface({ base, hover }: SurfaceClasses, interactive: boolean): string {
  return interactive && hover ? `${base} ${hover}` : base;
}

/**
 * Uma densidade num breakpoint, ou `inherit`: a da subárvore (`data-density`
 * num ancestral), que é o `undefined` do `densityClass` dentro de um objeto.
 */
export type DensityStep = KitDensity | "inherit";

/** Opções do `densityClass` por breakpoint. */
export interface DensityClassOptions {
  /** De onde vêm os breakpoints (padrão `screen`); `container` usa `@kit-md:`. */
  scope?: ResponsiveScope;
  /** O breakpoint de celular do atalho `mobile` (padrão `md`). */
  mobileBreakpoint?: KitBreakpoint;
  /**
   * O padrão da peça: vale acima do breakpoint de celular com `{ mobile: v }`
   * e, num objeto sem `base`, abaixo do primeiro breakpoint dado. Padrão: a
   * densidade da subárvore (`inherit`).
   */
  fallback?: DensityStep;
  /** A origem do valor nos avisos de dev (`"Card.density"`). */
  label?: string;
}

/**
 * Classes de altura e espaçamento da densidade na escala pedida.
 *
 * `undefined` segue a densidade da subárvore (`data-density` num ancestral;
 * `default` sem nenhum): é o que a peça usa quando nem a prop `density` nem um
 * padrão do React (`KitDefaults`) a definem, em toda escala.
 *
 * Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido
 * por CSS: uma classe por breakpoint, lida de tabelas estáticas (`md:` na tela,
 * `@kit-md:` com `scope: "container"`). `{ mobile: v }` vale `v` abaixo do
 * breakpoint de celular e, acima, o `fallback`, sempre pela tela (`mobile` é
 * o aparelho, mesmo no contêiner); num objeto sem `base`, o
 * `fallback` vale abaixo do primeiro breakpoint dado. Nas peças, as opções vêm do
 * escopo e do provider em vigor.
 *
 * @example
 * densityClass({ base: "compact", md: "default" }, "row");
 * // "py-(--density-compact-row-padding-y) md:py-(--density-default-row-padding-y)"
 */
export function densityClass(
  density: Responsive<KitDensity> | undefined,
  scale: KitDensityScale,
  options: DensityClassOptions = {},
): string {
  const { scope = "screen", fallback = "inherit" } = options;
  const tables = densityTables[scale];
  if (density === undefined) return tables[scope].base[fallback] ?? "";
  // O mesmo laço do `responsiveClasses`, sem trazer o módulo dele (que lê o
  // provider) para as fundações. O que vem de `mobile` usa a tabela da tela.
  const entries = cssEntries<DensityStep>(density, {
    scope,
    mobileBreakpoint: options.mobileBreakpoint,
    fallback,
    label: options.label,
  });
  return entries
    .map(([breakpoint, step, at]) => tables[at][breakpoint][step])
    .filter(Boolean)
    .join(" ");
}

const roundedClasses: Record<KitRounded, string> = {
  none: "rounded-none",
  xs: "rounded-xs",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};

/** Classe do raio pedido, no lugar do raio do papel da peça. */
export function roundedClass(rounded: KitRounded): string {
  return roundedClasses[rounded];
}

const roundedTopClasses: Record<KitRounded, string> = {
  none: "rounded-t-none",
  xs: "rounded-t-xs",
  sm: "rounded-t-sm",
  md: "rounded-t-md",
  lg: "rounded-t-lg",
  xl: "rounded-t-xl",
  full: "rounded-t-full",
};

/** Classe do raio pedido só nos cantos de cima (peça com fio só embaixo). */
export function roundedTopClass(rounded: KitRounded): string {
  return roundedTopClasses[rounded];
}

/** Nível de um título: o `h1`…`h6` que a peça desenha. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
