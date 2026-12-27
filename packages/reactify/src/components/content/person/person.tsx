import type { ComponentProps, ReactNode, Ref } from "react";

import { Avatar, type AvatarProps } from "../avatar/avatar";
import { TruncatedText } from "../truncated-text/truncated-text";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import type { KitColor } from "../../../foundations/vocabulary";
import {
  hasContent,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes da `Person`, para `classNames`: `avatar` (a foto ou as
 * iniciais), `body` (a coluna do texto), `name`, `description` e `meta` (o
 * que vai no fim da linha). A raiz é o `className`.
 */
export const personParts = ["avatar", "body", "name", "description", "meta"] as const;
export type PersonPart = (typeof personParts)[number];

/** Tamanho da `Person`: o avatar e os papéis de texto mudam juntos. */
export type PersonSize = "sm" | "md" | "lg";

/** A forma da `Person`: em linha, ou empilhada e centrada (cartão de perfil). */
export type PersonLayout = "horizontal" | "vertical";

/** Os atributos `data-*` estáveis da `Person`, para o CSS e os testes de quem usa. */
export const personStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["horizontal", "vertical"],
    when: "A forma em vigor (`layout`).",
  },
  { part: "root", attr: "data-size", values: ["sm", "md", "lg"], when: "O tamanho (`size`)." },
  { part: "root", attr: "data-reverse", when: "O avatar vai para o fim da linha (`reverse`)." },
  { part: "root", attr: "data-loading", when: "Carregando: o esqueleto no lugar da pessoa." },
] as const satisfies readonly StateAttribute<PersonPart>[];

/** As subpeças do kit que a `Person` desenha, para o `slotProps`. */
export interface PersonSlotProps {
  /**
   * O `Avatar`: `variant`, `rounded` (`md` para o logo de uma empresa),
   * `ring`, `fallback`, `srcSet`, `className`, `classNames` e as do `<img>`
   * (`slotProps.image`). O nome, a foto, a cor, o tamanho e o `badge` são da
   * `Person`.
   */
  avatar: Omit<AvatarProps, "name" | "src" | "size" | "color" | "badge" | "href" | "alt">;
}

export interface PersonProps
  extends Omit<ComponentProps<"div">, "children" | "color">, KitCommonProps {
  /** Nome da pessoa, da conta ou da empresa: o texto principal e a fonte das iniciais. */
  name: string;
  /**
   * A linha de apoio sob o nome: e-mail, cargo, cidade. Texto longo corta
   * com reticências e abre inteiro na dica (`TruncatedText`); um nó (um link,
   * um `Chip`) só corta.
   */
  description?: ReactNode;
  /** URL da foto. Sem ela (ou se falhar), as iniciais do `name`. */
  src?: string;
  /**
   * O avatar no lugar do padrão (um ícone, o logo já pronto); `false` tira o
   * avatar e deixa só o texto.
   */
  avatar?: ReactNode | false;
  /**
   * Marca no canto do avatar (presença, contagem): um `StatusDot`, um
   * `Badge`. O estado vai em texto para o leitor de tela (o `label` do
   * `StatusDot`), não só na cor.
   *
   * @example
   * <Person name="Renata Souza" badge={<StatusDot color="success" label="Online" />} />
   */
  badge?: ReactNode;
  /** Tom do fundo das iniciais: um tom do kit ou uma cor livre. Padrão: `"neutral"`. */
  color?: KitColor;
  /**
   * `sm`: avatar de 32px, para célula de tabela e linha densa. `md` (padrão):
   * 40px. `lg`: 48px, para o topo de um painel. No `layout="vertical"`, o
   * avatar sobe um degrau (48, 64 e 96px).
   *
   * @default "md"
   */
  size?: PersonSize;
  /**
   * `horizontal` (padrão): avatar ao lado do texto. `vertical`: avatar em
   * cima e o texto centrado, para o cartão de perfil.
   *
   * @default "horizontal"
   */
  layout?: PersonLayout;
  /** O avatar no fim da linha, com o texto alinhado ao fim (a pessoa no canto de um cabeçalho). */
  reverse?: boolean;
  /**
   * Conteúdo no fim da linha, depois do texto: um `Chip` de papel, a data, um
   * ícone. No `vertical`, fica embaixo.
   */
  meta?: ReactNode;
  /**
   * Destino ao tocar (o perfil): a pessoa inteira vira um link só, pelo
   * `linkRenderer` do `KitProvider`, com o nome como nome do link.
   */
  href?: string;
  /** Carregando: o esqueleto com a mesma caixa (avatar e duas linhas), sem salto ao chegar. */
  loading?: boolean;
  /** Classes por parte (`personParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<PersonPart>;
  /** Props das subpeças (`PersonSlotProps`): o `Avatar` em `avatar`. */
  slotProps?: SlotProps<PersonSlotProps>;
  ref?: Ref<HTMLDivElement>;
}

// O lado do avatar por tamanho e forma: um nome da escala do `Avatar`, ou o
// lado em px quando a escala não tem o degrau (48).
const avatarSizes: Record<PersonLayout, Record<PersonSize, AvatarProps["size"]>> = {
  horizontal: { sm: "sm", md: "md", lg: 48 },
  vertical: { sm: 48, md: "lg", lg: "xl" },
};

// O mesmo lado, para o esqueleto.
const skeletonSizes: Record<PersonLayout, Record<PersonSize, string>> = {
  horizontal: { sm: "size-8", md: "size-10", lg: "size-12" },
  vertical: { sm: "size-12", md: "size-16", lg: "size-24" },
};

const nameClasses: Record<PersonSize, string> = {
  sm: "text-ui font-medium",
  md: "text-ui font-medium",
  lg: "text-body font-semibold",
};

const descriptionClasses: Record<PersonSize, string> = {
  sm: "text-meta",
  md: "text-meta",
  lg: "text-ui",
};

/**
 * Uma pessoa (ou conta, cliente, empresa) em linha: avatar, nome e uma linha
 * de apoio. O avatar sai do `name` (as iniciais) ou do `src`, e é decorativo:
 * o nome já está escrito ao lado. Texto longo corta com reticências e abre
 * inteiro na dica. Com `href`, a pessoa inteira é um link.
 *
 * `size`, `layout`, `color`, `className`, `classNames` e `slotProps` aceitam
 * padrão pelo `KitDefaults` (chave `Person`).
 *
 * @example
 * <Person name="Renata Souza" description="renata@lojaaurora.com.br" />
 */
export function Person(allProps: PersonProps) {
  const {
    name,
    description,
    src,
    avatar,
    badge,
    color,
    size = "md",
    layout = "horizontal",
    reverse = false,
    meta,
    href,
    loading = false,
    className,
    classNames,
    slotProps,
    ref,
    ...rest
  } = useKitDefaults("Person", allProps);
  const { linkRenderer: renderLink } = useKit();
  const vertical = layout === "vertical";
  const hasAvatar = avatar !== false;

  const root = {
    "data-slot": "person",
    "data-layout": layout,
    "data-size": size,
    "data-reverse": reverse || undefined,
    "data-loading": loading || undefined,
    className: cn(
      "flex max-w-full min-w-0 text-foreground",
      vertical ? "flex-col items-center gap-3 text-center" : "items-center gap-3",
      size === "sm" && !vertical && "gap-2",
      reverse && !vertical && "flex-row-reverse text-end",
      href !== undefined &&
        "rounded-md outline-none focus-visible:focus-outline hover:[&_[data-slot=person-name]]:underline",
      className,
    ),
  };

  if (loading) {
    return (
      <div {...rest} {...root} ref={ref} aria-busy="true">
        {hasAvatar && (
          <Skeleton className={cn("shrink-0 rounded-full", skeletonSizes[layout][size])} />
        )}
        <div className={cn("flex min-w-0 flex-col gap-1.5", vertical && "items-center")}>
          <Skeleton className="h-4 w-28 max-w-full" />
          {description !== undefined && <Skeleton className="h-3 w-40 max-w-full" />}
        </div>
      </div>
    );
  }

  const content = (
    <>
      {hasAvatar && (
        <span data-slot="person-avatar" className={cn("flex shrink-0", classNames?.avatar)}>
          {avatar ?? (
            <Avatar
              {...slotProps?.avatar}
              name={name}
              src={src}
              color={color}
              size={avatarSizes[layout][size]}
              badge={badge}
              // O nome está escrito ao lado: o avatar não o repete ao leitor de tela.
              alt=""
            />
          )}
        </span>
      )}
      <span
        data-slot="person-body"
        className={cn(
          "flex min-w-0 flex-col",
          vertical ? "max-w-full" : "flex-1",
          classNames?.body,
        )}
      >
        {/* A parte é a casa do texto; quem corta é o `TruncatedText` de
            dentro (com a dica no mouse e no foco), que guarda o `data-slot`
            dele. */}
        <span
          data-slot="person-name"
          className={cn("min-w-0", nameClasses[size], classNames?.name)}
        >
          <TruncatedText text={name} />
        </span>
        {hasContent(description) && (
          <span
            data-slot="person-description"
            className={cn(
              "min-w-0 text-muted-foreground",
              descriptionClasses[size],
              typeof description !== "string" && "truncate",
              classNames?.description,
            )}
          >
            {typeof description === "string" ? <TruncatedText text={description} /> : description}
          </span>
        )}
      </span>
      {hasContent(meta) && (
        <span
          data-slot="person-meta"
          className={cn(
            "flex shrink-0 items-center gap-2 text-meta text-muted-foreground",
            classNames?.meta,
          )}
        >
          {meta}
        </span>
      )}
    </>
  );

  if (href !== undefined) {
    // As props nativas da raiz (`data-*`, `aria-*`, eventos) seguem para o link.
    return renderLink(href, content, { ...rest, ...root } as unknown as LinkRenderProps);
  }
  return (
    <div {...rest} {...root} ref={ref}>
      {content}
    </div>
  );
}
