import type { ResponsiveTables } from "../../../lib/responsive-classes";

/*
 * O visual do `Avatar` e do `AvatarGroup`, só com classes de token. O lado sai
 * da variável `--avatar-size`, posta pela tabela do tamanho: a raiz, as
 * iniciais, o anel e a sobreposição do grupo a leem, e o tamanho por
 * breakpoint muda só a variável. As tabelas ficam com as classes inteiras no
 * fonte: o Tailwind só gera o que lê.
 */

/**
 * Lado do avatar: `xs` 24px, `sm` 32, `md` 40, `lg` 64, `xl` 96, `2xl` 128,
 * `3xl` 160 e `4xl` 192 (os de destaque, o topo de um perfil).
 */
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

/**
 * O lado (`--avatar-size`, do `--spacing`, que cresce com a escala do
 * celular) e a espessura do anel (`--avatar-ring`: 2px até `md`, 3px no `lg`
 * e 4px no `xl` e no `2xl`) de cada tamanho, por breakpoint.
 */
export const avatarSizeTables: ResponsiveTables<AvatarSize> = {
  screen: {
    base: {
      xs: "[--avatar-size:--spacing(6)] [--avatar-ring:2px]",
      sm: "[--avatar-size:--spacing(8)] [--avatar-ring:2px]",
      md: "[--avatar-size:--spacing(10)] [--avatar-ring:2px]",
      lg: "[--avatar-size:--spacing(16)] [--avatar-ring:3px]",
      xl: "[--avatar-size:--spacing(24)] [--avatar-ring:4px]",
      "2xl": "[--avatar-size:--spacing(32)] [--avatar-ring:4px]",
      "3xl": "[--avatar-size:--spacing(40)] [--avatar-ring:4px]",
      "4xl": "[--avatar-size:--spacing(48)] [--avatar-ring:4px]",
    },
    sm: {
      xs: "sm:[--avatar-size:--spacing(6)] sm:[--avatar-ring:2px]",
      sm: "sm:[--avatar-size:--spacing(8)] sm:[--avatar-ring:2px]",
      md: "sm:[--avatar-size:--spacing(10)] sm:[--avatar-ring:2px]",
      lg: "sm:[--avatar-size:--spacing(16)] sm:[--avatar-ring:3px]",
      xl: "sm:[--avatar-size:--spacing(24)] sm:[--avatar-ring:4px]",
      "2xl": "sm:[--avatar-size:--spacing(32)] sm:[--avatar-ring:4px]",
      "3xl": "sm:[--avatar-size:--spacing(40)] sm:[--avatar-ring:4px]",
      "4xl": "sm:[--avatar-size:--spacing(48)] sm:[--avatar-ring:4px]",
    },
    md: {
      xs: "md:[--avatar-size:--spacing(6)] md:[--avatar-ring:2px]",
      sm: "md:[--avatar-size:--spacing(8)] md:[--avatar-ring:2px]",
      md: "md:[--avatar-size:--spacing(10)] md:[--avatar-ring:2px]",
      lg: "md:[--avatar-size:--spacing(16)] md:[--avatar-ring:3px]",
      xl: "md:[--avatar-size:--spacing(24)] md:[--avatar-ring:4px]",
      "2xl": "md:[--avatar-size:--spacing(32)] md:[--avatar-ring:4px]",
      "3xl": "md:[--avatar-size:--spacing(40)] md:[--avatar-ring:4px]",
      "4xl": "md:[--avatar-size:--spacing(48)] md:[--avatar-ring:4px]",
    },
    lg: {
      xs: "lg:[--avatar-size:--spacing(6)] lg:[--avatar-ring:2px]",
      sm: "lg:[--avatar-size:--spacing(8)] lg:[--avatar-ring:2px]",
      md: "lg:[--avatar-size:--spacing(10)] lg:[--avatar-ring:2px]",
      lg: "lg:[--avatar-size:--spacing(16)] lg:[--avatar-ring:3px]",
      xl: "lg:[--avatar-size:--spacing(24)] lg:[--avatar-ring:4px]",
      "2xl": "lg:[--avatar-size:--spacing(32)] lg:[--avatar-ring:4px]",
      "3xl": "lg:[--avatar-size:--spacing(40)] lg:[--avatar-ring:4px]",
      "4xl": "lg:[--avatar-size:--spacing(48)] lg:[--avatar-ring:4px]",
    },
    xl: {
      xs: "xl:[--avatar-size:--spacing(6)] xl:[--avatar-ring:2px]",
      sm: "xl:[--avatar-size:--spacing(8)] xl:[--avatar-ring:2px]",
      md: "xl:[--avatar-size:--spacing(10)] xl:[--avatar-ring:2px]",
      lg: "xl:[--avatar-size:--spacing(16)] xl:[--avatar-ring:3px]",
      xl: "xl:[--avatar-size:--spacing(24)] xl:[--avatar-ring:4px]",
      "2xl": "xl:[--avatar-size:--spacing(32)] xl:[--avatar-ring:4px]",
      "3xl": "xl:[--avatar-size:--spacing(40)] xl:[--avatar-ring:4px]",
      "4xl": "xl:[--avatar-size:--spacing(48)] xl:[--avatar-ring:4px]",
    },
  },
  container: {
    base: {
      xs: "[--avatar-size:--spacing(6)] [--avatar-ring:2px]",
      sm: "[--avatar-size:--spacing(8)] [--avatar-ring:2px]",
      md: "[--avatar-size:--spacing(10)] [--avatar-ring:2px]",
      lg: "[--avatar-size:--spacing(16)] [--avatar-ring:3px]",
      xl: "[--avatar-size:--spacing(24)] [--avatar-ring:4px]",
      "2xl": "[--avatar-size:--spacing(32)] [--avatar-ring:4px]",
      "3xl": "[--avatar-size:--spacing(40)] [--avatar-ring:4px]",
      "4xl": "[--avatar-size:--spacing(48)] [--avatar-ring:4px]",
    },
    sm: {
      xs: "@kit-sm:[--avatar-size:--spacing(6)] @kit-sm:[--avatar-ring:2px]",
      sm: "@kit-sm:[--avatar-size:--spacing(8)] @kit-sm:[--avatar-ring:2px]",
      md: "@kit-sm:[--avatar-size:--spacing(10)] @kit-sm:[--avatar-ring:2px]",
      lg: "@kit-sm:[--avatar-size:--spacing(16)] @kit-sm:[--avatar-ring:3px]",
      xl: "@kit-sm:[--avatar-size:--spacing(24)] @kit-sm:[--avatar-ring:4px]",
      "2xl": "@kit-sm:[--avatar-size:--spacing(32)] @kit-sm:[--avatar-ring:4px]",
      "3xl": "@kit-sm:[--avatar-size:--spacing(40)] @kit-sm:[--avatar-ring:4px]",
      "4xl": "@kit-sm:[--avatar-size:--spacing(48)] @kit-sm:[--avatar-ring:4px]",
    },
    md: {
      xs: "@kit-md:[--avatar-size:--spacing(6)] @kit-md:[--avatar-ring:2px]",
      sm: "@kit-md:[--avatar-size:--spacing(8)] @kit-md:[--avatar-ring:2px]",
      md: "@kit-md:[--avatar-size:--spacing(10)] @kit-md:[--avatar-ring:2px]",
      lg: "@kit-md:[--avatar-size:--spacing(16)] @kit-md:[--avatar-ring:3px]",
      xl: "@kit-md:[--avatar-size:--spacing(24)] @kit-md:[--avatar-ring:4px]",
      "2xl": "@kit-md:[--avatar-size:--spacing(32)] @kit-md:[--avatar-ring:4px]",
      "3xl": "@kit-md:[--avatar-size:--spacing(40)] @kit-md:[--avatar-ring:4px]",
      "4xl": "@kit-md:[--avatar-size:--spacing(48)] @kit-md:[--avatar-ring:4px]",
    },
    lg: {
      xs: "@kit-lg:[--avatar-size:--spacing(6)] @kit-lg:[--avatar-ring:2px]",
      sm: "@kit-lg:[--avatar-size:--spacing(8)] @kit-lg:[--avatar-ring:2px]",
      md: "@kit-lg:[--avatar-size:--spacing(10)] @kit-lg:[--avatar-ring:2px]",
      lg: "@kit-lg:[--avatar-size:--spacing(16)] @kit-lg:[--avatar-ring:3px]",
      xl: "@kit-lg:[--avatar-size:--spacing(24)] @kit-lg:[--avatar-ring:4px]",
      "2xl": "@kit-lg:[--avatar-size:--spacing(32)] @kit-lg:[--avatar-ring:4px]",
      "3xl": "@kit-lg:[--avatar-size:--spacing(40)] @kit-lg:[--avatar-ring:4px]",
      "4xl": "@kit-lg:[--avatar-size:--spacing(48)] @kit-lg:[--avatar-ring:4px]",
    },
    xl: {
      xs: "@kit-xl:[--avatar-size:--spacing(6)] @kit-xl:[--avatar-ring:2px]",
      sm: "@kit-xl:[--avatar-size:--spacing(8)] @kit-xl:[--avatar-ring:2px]",
      md: "@kit-xl:[--avatar-size:--spacing(10)] @kit-xl:[--avatar-ring:2px]",
      lg: "@kit-xl:[--avatar-size:--spacing(16)] @kit-xl:[--avatar-ring:3px]",
      xl: "@kit-xl:[--avatar-size:--spacing(24)] @kit-xl:[--avatar-ring:4px]",
      "2xl": "@kit-xl:[--avatar-size:--spacing(32)] @kit-xl:[--avatar-ring:4px]",
      "3xl": "@kit-xl:[--avatar-size:--spacing(40)] @kit-xl:[--avatar-ring:4px]",
      "4xl": "@kit-xl:[--avatar-size:--spacing(48)] @kit-xl:[--avatar-ring:4px]",
    },
  },
};

/** A raiz: o quadrado do lado e o fio do primitivo no raio da raiz. */
export const avatarRootClass =
  "inline-flex size-(--avatar-size) align-middle after:rounded-[inherit]";

/**
 * O anel: `box-shadow` em duas camadas, o fio da superfície (2px) e depois a
 * cor (`--avatar-ring-color`). Não é `outline`, que é do foco.
 */
export const avatarRingClass =
  "shadow-[0_0_0_2px_var(--surface,var(--background)),0_0_0_calc(2px+var(--avatar-ring))_var(--avatar-ring-color)]";

/** A imagem, no raio da raiz. */
export const avatarImageClass = "rounded-[inherit]";

/** A reserva: iniciais em peso 600, com a letra a 40% do lado. */
export const avatarFallbackClass =
  "rounded-[inherit] font-semibold leading-none text-[length:calc(var(--avatar-size)*0.4)] [&_svg]:size-[calc(var(--avatar-size)*0.55)]";

/**
 * A marca no canto do fim, num anel da superfície. No círculo, o centro dela
 * fica sobre a borda, a 45°; no quadrado, no canto.
 */
export const avatarBadgeClass =
  "absolute z-10 inline-flex items-center justify-center rounded-full bg-surface p-0.5";

export const avatarBadgePlaceClass = {
  circle: "end-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 rtl:-translate-x-1/2",
  square: "end-0 bottom-0 translate-x-1/4 translate-y-1/4 rtl:-translate-x-1/4",
} as const;

/**
 * A raiz do grupo: cada avatar (e o "+N") depois do primeiro entra um quarto
 * do lado sobre o anterior, separado por um fio da superfície.
 */
export const avatarGroupClass =
  "inline-flex items-center *:ring-2 *:ring-surface *:not-first:-ms-[calc(var(--avatar-size)/4)]";

/** O "+N" do grupo: o tamanho dos avatares, no tom neutro da reserva. */
export const avatarGroupMoreClass =
  "relative inline-flex size-(--avatar-size) shrink-0 items-center justify-center rounded-full bg-secondary font-semibold leading-none text-secondary-foreground tabular-nums text-[length:calc(var(--avatar-size)*0.36)]";

/**
 * A segunda inicial num `AvatarGroup`: some no `xs` e no `sm`, onde a
 * sobreposição do vizinho a cobriria, e volta do `md` para cima. Por
 * breakpoint, como o tamanho.
 */
export const avatarSecondInitialTables: ResponsiveTables<AvatarSize> = {
  screen: {
    base: {
      xs: "hidden",
      sm: "hidden",
      md: "inline",
      lg: "inline",
      xl: "inline",
      "2xl": "inline",
      "3xl": "inline",
      "4xl": "inline",
    },
    sm: {
      xs: "sm:hidden",
      sm: "sm:hidden",
      md: "sm:inline",
      lg: "sm:inline",
      xl: "sm:inline",
      "2xl": "sm:inline",
      "3xl": "sm:inline",
      "4xl": "sm:inline",
    },
    md: {
      xs: "md:hidden",
      sm: "md:hidden",
      md: "md:inline",
      lg: "md:inline",
      xl: "md:inline",
      "2xl": "md:inline",
      "3xl": "md:inline",
      "4xl": "md:inline",
    },
    lg: {
      xs: "lg:hidden",
      sm: "lg:hidden",
      md: "lg:inline",
      lg: "lg:inline",
      xl: "lg:inline",
      "2xl": "lg:inline",
      "3xl": "lg:inline",
      "4xl": "lg:inline",
    },
    xl: {
      xs: "xl:hidden",
      sm: "xl:hidden",
      md: "xl:inline",
      lg: "xl:inline",
      xl: "xl:inline",
      "2xl": "xl:inline",
      "3xl": "xl:inline",
      "4xl": "xl:inline",
    },
  },
  container: {
    base: {
      xs: "hidden",
      sm: "hidden",
      md: "inline",
      lg: "inline",
      xl: "inline",
      "2xl": "inline",
      "3xl": "inline",
      "4xl": "inline",
    },
    sm: {
      xs: "@kit-sm:hidden",
      sm: "@kit-sm:hidden",
      md: "@kit-sm:inline",
      lg: "@kit-sm:inline",
      xl: "@kit-sm:inline",
      "2xl": "@kit-sm:inline",
      "3xl": "@kit-sm:inline",
      "4xl": "@kit-sm:inline",
    },
    md: {
      xs: "@kit-md:hidden",
      sm: "@kit-md:hidden",
      md: "@kit-md:inline",
      lg: "@kit-md:inline",
      xl: "@kit-md:inline",
      "2xl": "@kit-md:inline",
      "3xl": "@kit-md:inline",
      "4xl": "@kit-md:inline",
    },
    lg: {
      xs: "@kit-lg:hidden",
      sm: "@kit-lg:hidden",
      md: "@kit-lg:inline",
      lg: "@kit-lg:inline",
      xl: "@kit-lg:inline",
      "2xl": "@kit-lg:inline",
      "3xl": "@kit-lg:inline",
      "4xl": "@kit-lg:inline",
    },
    xl: {
      xs: "@kit-xl:hidden",
      sm: "@kit-xl:hidden",
      md: "@kit-xl:inline",
      lg: "@kit-xl:inline",
      xl: "@kit-xl:inline",
      "2xl": "@kit-xl:inline",
      "3xl": "@kit-xl:inline",
      "4xl": "@kit-xl:inline",
    },
  },
};
