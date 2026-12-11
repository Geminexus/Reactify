import { useCallback, useContext, useState, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import {
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type Slot,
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
import { useInView } from "../../../lib/use-in-view";
import {
  roundedClass,
  surfaceProps,
  type KitColor,
  type KitRounded,
} from "../../../foundations/vocabulary";
import { solidColor } from "../../../lib/solid-color";
import { Avatar as AvatarRoot, AvatarFallback, AvatarImage } from "../../../primitives/avatar";
import { AvatarGroupSizeContext, InAvatarGroupContext } from "./avatar-context";
import {
  avatarBadgeClass,
  avatarBadgePlaceClass,
  avatarFallbackClass,
  avatarImageClass,
  avatarRingClass,
  avatarRootClass,
  avatarSecondInitialTables,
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

/**
 * A superfície da reserva: `tonal`, o par apagado do tom; `flat`, a cor
 * cheia, com o texto preto ou branco pelo contraste (a amostra de uma cor).
 */
export type AvatarVariant = "tonal" | "flat" | "solo";

/** As variáveis do `fallback` em forma de função. */
export interface AvatarFallbackVars {
  /** O `name` do avatar. */
  name?: string;
  /** As iniciais de `name` (`""` sem nome). */
  initials: string;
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
   * Tom do fundo das iniciais: um tom do kit ou uma cor livre, na superfície
   * do `variant`. No `tonal` com cor livre, o texto sai na própria cor sobre
   * ela clareada: o AA desse par fica com o app (o `flat` escolhe preto ou
   * branco pelo contraste).
   *
   * @default "neutral"
   */
  color?: KitColor;
  /**
   * Superfície da reserva: `tonal` (o par apagado do `color`), `flat` (a
   * cor cheia, para a amostra de uma cor da marca) ou `solo` (o fundo neutro
   * `muted`, com o `color` só nas iniciais).
   *
   * @default "tonal"
   */
  variant?: AvatarVariant;
  /**
   * Raio. `md` ou `xl` para o logo de uma marca.
   *
   * @default "full"
   */
  rounded?: KitRounded;
  /**
   * O que aparece sem imagem, enquanto ela carrega e se ela falhar. Padrão:
   * as iniciais de `name`; sem nome, o ícone `user` do `KitProvider`. Em
   * função, recebe `{ name, initials }` e o `renderDefault` (para somar algo
   * às iniciais). O nome acessível continua o `alt`.
   */
  fallback?: Slot<AvatarFallbackVars>;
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

function ringColor(ring: true | KitColor): string {
  return ring === true ? "var(--brand)" : solidColor(ring);
}

type ImageStatus = "idle" | "loading" | "loaded" | "error";

/**
 * Antecipação da carga preguiçosa: a foto começa a baixar a 300px da área
 * visível. O avatar é pequeno e barato, então basta cobrir uma rolagem
 * rápida de lista, sem o fôlego de 1250px que o navegador dá às imagens
 * grandes no `loading="lazy"` nativo.
 */
const LAZY_ROOT_MARGIN = "300px";

/**
 * Foto de uma pessoa ou marca, com as iniciais do nome (ou o ícone `user`) de
 * reserva sem imagem, enquanto ela carrega e se ela falhar. O nome acessível
 * é o `alt` (padrão: `name`); com `alt=""`, o avatar é decorativo.
 *
 * `size`, `color`, `variant`, `ring`, `rounded` e `fallback` aceitam padrão
 * pelo `KitDefaults` (chave `Avatar`), junto de `className`, `classNames` e
 * `slotProps`. O `rounded` da `global` não chega ao avatar: o raio de todos
 * vai na chave `Avatar`. Num `AvatarGroup` no `xs` ou no `sm`, as iniciais
 * ficam numa letra só.
 *
 * A foto carrega preguiçosa: só começa a baixar quando o avatar chega perto
 * da área visível (300px antes), e a reserva fica à vista até lá. No avatar
 * do topo da página, passe `slotProps={{ image: { loading: "eager",
 * fetchPriority: "high" } }}`: a foto baixa na hora. Sem
 * `IntersectionObserver` (servidor, navegador antigo), carrega na hora.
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
    variant = "tonal",
    rounded: roundedProp,
    fallback,
    badge,
    className,
    classNames,
    slotProps,
    style,
    ref,
    ...rest
  } = props;
  const { locale } = useKit();
  const inGroup = useContext(InAvatarGroupContext);
  const [status, setStatus] = useState<ImageStatus>("idle");
  const color = colorProp ?? "neutral";
  const rounded = roundedProp ?? "full";
  const sizeClass = useResponsiveClasses(size ?? "md", avatarSizeTables, "md", "Avatar.size");
  const secondInitialClass = useResponsiveClasses(
    size ?? "md",
    avatarSecondInitialTables,
    "md",
    "Avatar.size",
  );
  const hasImage = Boolean(src || srcSet);
  const imageProps = slotProps?.image ?? {};
  // A raiz é o alvo da carga preguiçosa; o `ref` de quem usa segue nela.
  const [rootElement, setRootElement] = useState<HTMLSpanElement | null>(null);
  const setRootRef = useCallback(
    (node: HTMLSpanElement | null) => {
      setRootElement(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  // Sem foto ou com `eager`, nenhum observer. Sem `IntersectionObserver`
  // (servidor, navegador antigo), carrega na hora, como antes; no servidor a
  // foto não vai no HTML de todo jeito (o Base UI só a mostra carregada).
  const lazy =
    hasImage && imageProps.loading !== "eager" && typeof IntersectionObserver !== "undefined";
  const nearView = useInView(rootElement, {
    rootMargin: LAZY_ROOT_MARGIN,
    once: true,
    enabled: lazy,
  });
  const loadImage = hasImage && (!lazy || nearView);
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
  const surface = surfaceProps(variant, color, { interactive: false });
  // No grupo, a segunda inicial some no `xs` e no `sm` (por CSS, para valer
  // também no tamanho por breakpoint).
  const first = inGroup && name ? initials(name, locale, { max: 1 }) : letters;
  const renderInitials = () =>
    letters ? (
      first === letters ? (
        letters
      ) : (
        <>
          {first}
          <span className={secondInitialClass}>{letters.slice(first.length)}</span>
        </>
      )
    ) : (
      <KitIcon name="user" />
    );
  return (
    <AvatarRoot
      {...rest}
      ref={setRootRef}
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
      {loadImage ? (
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
          {renderSlot(fallback, { name, initials: letters }, renderInitials)}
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
