import { useContext, useState, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import {
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { initials } from "../../../lib/initials";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import {
  isKitTone,
  roundedClass,
  surfaceProps,
  type KitColor,
  type KitRounded,
  type KitTone,
} from "../../../foundations/vocabulary";
import { Avatar as AvatarRoot, AvatarFallback, AvatarImage } from "../../../primitives/avatar";
import { AvatarGroupSizeContext } from "./avatar-context";
import {
  avatarBadgeClass,
  avatarBadgePlaceClass,
  avatarFallbackClass,
  avatarImageClass,
  avatarRingClass,
  avatarRootClass,
  avatarSizeTables,
  type AvatarSize,
} from "./avatar.styles";

export type { AvatarSize } from "./avatar.styles";

/** As partes do Avatar que aceitam classe em `classNames`. */
export const avatarParts = ["image", "fallback", "badge"] as const;
export type AvatarPart = (typeof avatarParts)[number];

/**
 * O estado que a função de cada parte em `classNames` recebe, com o nome do
 * `data-*` da raiz (`avatarStates`): a reserva à vista (`fallback`).
 */
export interface AvatarClassState {
  fallback: boolean;
}

/** Os atributos `data-*` estáveis do Avatar (`StateAttribute`). */
export const avatarStates = [
  {
    part: "root",
    attr: "data-fallback",
    when: "A reserva está à vista (sem `src`, carregando ou com erro).",
  },
] as const satisfies readonly StateAttribute<AvatarPart>[];

/** As props do Avatar que aceitam valor por breakpoint. */
export const avatarResponsiveProps = ["size"] as const;

/** As subpeças do Avatar, para o `slotProps`. */
export interface AvatarSlotProps {
  /** O `<img>` da foto (`loading`, `crossOrigin`, `referrerPolicy`, `ref`…). */
  image: Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "alt">;
}

export interface AvatarProps
  extends Omit<ComponentProps<"span">, "children" | "color">, KitCommonProps {
  /** Nome da pessoa ou da marca: nome acessível e fonte das iniciais. */
  name?: string;
  /** URL da foto. Sem ela (ou enquanto carrega, ou se falhar), aparece a reserva. */
  src?: string;
  /** As versões da foto por densidade ou largura, como no `<img>`. */
  srcSet?: string;
  /** A largura de exibição de cada versão do `srcSet`, como no `<img>`. */
  sizes?: string;
  /**
   * Texto alternativo. Padrão: `name`. `""` deixa o avatar decorativo (fora
   * do leitor de tela), para quando o nome já está escrito ao lado.
   */
  alt?: string;
  /**
   * Lado do quadrado: `xs` 24px, `sm` 32, `md` 40, `lg` 64, `xl` 96 e `2xl`
   * 128. Aceita valor por breakpoint (`{ base: "xl", md: "2xl" }`). Dentro de
   * um `AvatarGroup`, o do grupo vale quando o avatar não diz o seu.
   *
   * @default "md"
   */
  size?: Responsive<AvatarSize>;
  /**
   * Anel em volta, afastado por um fio da cor da superfície. `true`: a cor da
   * marca (`--brand`); um tom do kit usa o sólido dele, e uma cor livre, ela
   * mesma.
   */
  ring?: boolean | KitColor;
  /**
   * Tom do fundo das iniciais (o par tonal do kit).
   *
   * @default "neutral"
   */
  color?: KitColor;
  /**
   * Raio. `md` ou `xl` para o logo de uma marca.
   *
   * @default "full"
   */
  rounded?: KitRounded;
  /**
   * O que aparece sem imagem, enquanto ela carrega e se ela falhar. Padrão:
   * as iniciais de `name`; sem nome, o ícone `user` do `KitProvider`.
   */
  fallback?: ReactNode;
  /**
   * Marca no canto do fim (presença, contagem), num anel da superfície. O
   * estado vai em texto, não só na cor (um `sr-only` com "Online").
   * A posição segue a prop `rounded` (na borda do círculo com `full`, no canto
   * com os outros): com o raio mudado só por `className`, passe também `rounded`.
   */
  badge?: ReactNode;
  /**
   * Classes por parte (`avatarParts`): `image` (a foto), `fallback` (a
   * reserva) e `badge` (a casa da marca). Cada parte aceita texto ou função
   * do estado (`AvatarClassState`). A raiz segue no `className`.
   */
  classNames?: ClassNames<AvatarPart, AvatarClassState>;
  /** Props das subpeças (`AvatarSlotProps`): o `<img>` em `image`. */
  slotProps?: SlotProps<AvatarSlotProps>;
}

// A cor sólida de cada tom, para o anel.
const toneSolid: Record<KitTone, string> = {
  primary: "var(--primary)",
  neutral: "var(--foreground)",
  info: "var(--state-info-solid)",
  progress: "var(--state-progress-solid)",
  success: "var(--state-success-solid)",
  warning: "var(--state-warning-solid)",
  danger: "var(--state-danger-solid)",
  destructive: "var(--destructive)",
};

function ringColor(ring: true | KitColor): string {
  if (ring === true) return "var(--brand)";
  return isKitTone(ring) ? toneSolid[ring] : ring;
}

type ImageStatus = "idle" | "loading" | "loaded" | "error";

/**
 * Foto de uma pessoa ou marca, com as iniciais do nome (ou o ícone `user`) de
 * reserva sem imagem, enquanto ela carrega e se ela falhar. O nome acessível
 * é o `alt` (padrão: `name`); com `alt=""`, o avatar é decorativo.
 *
 * `size`, `color` e `ring` aceitam padrão pelo `KitDefaults` (chave
 * `Avatar`), junto de `className`, `classNames` e `slotProps`. Para outro
 * raio em todos, use `className` no padrão (`rounded-md`): a foto e a reserva
 * seguem o raio da raiz; o `badge` segue a prop `rounded`, não o `className`.
 *
 * @example
 * <Avatar name="Maria da Silva" src={cliente.foto} />
 */
export function Avatar(allProps: AvatarProps) {
  const groupSize = useContext(AvatarGroupSizeContext);
  const props = useKitDefaults(
    "Avatar",
    { ...allProps, size: allProps.size ?? groupSize },
    { size: "md" },
  );
  const {
    name,
    src,
    srcSet,
    sizes,
    alt,
    size,
    ring = false,
    color: colorProp,
    rounded: roundedProp,
    fallback,
    badge,
    className,
    classNames,
    slotProps,
    style,
    ...rest
  } = props;
  const { locale } = useKit();
  const [status, setStatus] = useState<ImageStatus>("idle");
  const color = colorProp ?? "neutral";
  const rounded = roundedProp ?? "full";
  const sizeClass = useResponsiveClasses(size ?? "md", avatarSizeTables, "md", "Avatar.size");
  const hasImage = Boolean(src || srcSet);
  const showingFallback = !hasImage || status !== "loaded";
  const label = alt ?? name ?? "";
  const decorative = label === "";
  if (decorative && alt === undefined) {
    warnOnce(
      'Avatar sem `name` nem `alt`: ele fica fora do leitor de tela. Passe `name` ou, se o nome já está ao lado, `alt=""`.',
    );
  }
  const state: AvatarClassState = { fallback: showingFallback };
  const part = (partName: AvatarPart) => resolvePartClass(classNames?.[partName], state);
  const letters = name ? initials(name, locale) : "";
  const surface = surfaceProps("tonal", color, { interactive: false });
  const imageProps = slotProps?.image ?? {};
  return (
    <AvatarRoot
      {...rest}
      // O tamanho é do kit (`--avatar-size`): o `data-size` do primitivo sai.
      data-size={undefined}
      data-fallback={showingFallback || undefined}
      aria-hidden={decorative || rest["aria-hidden"] || undefined}
      className={cn(
        avatarRootClass,
        sizeClass,
        roundedClass(rounded),
        ring !== false && avatarRingClass,
        className,
      )}
      style={
        ring === false
          ? style
          : ({ "--avatar-ring-color": ringColor(ring), ...style } as AvatarProps["style"])
      }
    >
      {hasImage ? (
        <AvatarImage
          {...imageProps}
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={label}
          onLoadingStatusChange={setStatus}
          className={cn(avatarImageClass, imageProps.className, part("image"))}
        />
      ) : null}
      <AvatarFallback
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : label}
        className={cn(avatarFallbackClass, surface.className, part("fallback"))}
        style={surface.style}
      >
        {/* Ler "MS" não informa: o nome vem do `aria-label`. */}
        <span aria-hidden className="contents">
          {fallback ?? (letters || <KitIcon name="user" />)}
        </span>
      </AvatarFallback>
      {badge != null && badge !== false ? (
        <span
          data-slot="avatar-badge"
          className={cn(
            avatarBadgeClass,
            avatarBadgePlaceClass[rounded === "full" ? "circle" : "square"],
            part("badge"),
          )}
        >
          {badge}
        </span>
      ) : null}
    </AvatarRoot>
  );
}
