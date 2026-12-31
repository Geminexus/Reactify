import type { ReactNode, Ref } from "react";

import { isExternalHref } from "../../../lib/active-path";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/** As partes do `Link` que aceitam classe em `classNames`: `icon` (cada ícone). */
export const linkParts = ["icon"] as const;
export type LinkPart = (typeof linkParts)[number];

/** Os estados (`data-*`) que o `Link` põe na raiz. */
export const linkStates = [
  {
    part: "root",
    attr: "data-color",
    values: ["default", "primary", "muted", "inherit"],
    when: "A cor (`color`).",
  },
  {
    part: "root",
    attr: "data-underline",
    values: ["always", "hover", "none"],
    when: "O sublinhado (`underline`).",
  },
  { part: "root", attr: "data-external", when: "O destino sai do app." },
] as const satisfies readonly StateAttribute<LinkPart | "root">[];

/** A cor do link. */
export type LinkColor = "default" | "primary" | "muted" | "inherit";

export interface LinkProps extends Omit<LinkRenderProps, "className" | "color">, KitCommonProps {
  /** O destino. Passa pelo `linkRenderer` do `KitProvider` (o router do app). */
  href: string;
  /** O texto do link. */
  children?: ReactNode | undefined;
  /**
   * A cor. `default` (padrão): a tinta do link do tema. `primary`: a cor da
   * marca. `muted`: apagada, para link de apoio. `inherit`: a do texto em
   * volta.
   */
  color?: LinkColor | undefined;
  /**
   * O sublinhado. `always` (padrão): sempre, o que distingue o link no meio
   * de um texto sem depender de cor. `hover`: só no ponteiro e no foco, para
   * link que o lugar já deixa claro (menu, rodapé). `none`: sem sublinhado.
   */
  underline?: "always" | "hover" | "none" | undefined;
  /**
   * O destino sai do app? Sem a prop, decide pela forma do `href`
   * (`https:`, `mailto:`, `//host`). O que sai abre em nova aba (`newTab`).
   */
  external?: boolean | undefined;
  /** Abrir em nova aba. Padrão: o que sai do app, sim; o resto, não. */
  newTab?: boolean | undefined;
  /**
   * A seta que marca o link de nova aba. Padrão: `true`. Sem ela, o aviso ao
   * leitor de tela ("abre em nova aba") continua.
   */
  externalIcon?: boolean | undefined;
  /** Ícone antes do texto. */
  prependIcon?: ReactNode | undefined;
  /** Ícone depois do texto. */
  appendIcon?: ReactNode | undefined;
  /** O `ref` do `<a>` (ou do elemento que o `linkRenderer` desenha). */
  ref?: Ref<HTMLAnchorElement> | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`linkParts`). */
  classNames?: ClassNames<LinkPart> | undefined;
}

const colorClass: Record<LinkColor, string | undefined> = {
  default: "text-link",
  primary: "text-primary-outline",
  muted: "text-muted-foreground hover:text-foreground",
  inherit: undefined,
};

// O fio do sublinhado tem a cor do contorno e engrossa no ponteiro; no
// `hover`, ele nasce transparente e ganha a cor do texto. A troca corre na
// duração rápida, sem deslocar o texto (só a decoração muda).
const underlineClass = {
  always:
    "underline decoration-link-decoration decoration-1 underline-offset-(--spacing) hover:decoration-2 hover:decoration-current",
  hover:
    "underline decoration-transparent decoration-1 underline-offset-(--spacing) hover:decoration-current focus-visible:decoration-current",
  none: "no-underline",
} as const;

/**
 * Um link de texto. Navega pelo router do app (o `linkRenderer` do
 * `KitProvider`); o destino que sai do app abre em nova aba, com a seta e o
 * aviso ao leitor de tela. Para a ação em forma de botão, use o `Button` com
 * `href`.
 *
 * @example
 * <Link href="/pedidos/1042">Pedido 1042</Link>
 */
export function Link(allProps: LinkProps) {
  const {
    href,
    children,
    color = "default",
    underline = "always",
    external,
    newTab,
    externalIcon = true,
    prependIcon,
    appendIcon,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Link", allProps);
  const { linkRenderer: renderLink, messages } = useKit();
  if (typeof href !== "string" || href === "") {
    warnOnce(
      'Link: sem `href`, o link não leva a lugar nenhum. Passe o destino (`href="/pedidos"`) ou, se é uma ação, use o `Button`.',
    );
  }
  const leaves = external ?? isExternalHref(href ?? "");
  const opensNewTab = newTab ?? leaves;
  const icon = cn("text-[1em] [&_svg:not([class*='size-'])]:size-[1em]", classNames?.icon);
  const content = (
    <>
      {prependIcon !== undefined && prependIcon !== null && (
        <IconSlot slot="link-icon" className={cn("me-[0.35em] align-[-0.125em]", icon)}>
          {prependIcon}
        </IconSlot>
      )}
      {children}
      {/* Entre parênteses, e não depois de vírgula: o navegador separa o texto
          escondido do resto com um espaço no nome acessível, e "Rastreio , abre
          em nova aba" ficaria com a vírgula solta. */}
      {opensNewTab && <span className="sr-only"> ({messages.opensInNewTab})</span>}
      {appendIcon !== undefined && appendIcon !== null && (
        <IconSlot slot="link-icon" className={cn("ms-[0.35em] align-[-0.125em]", icon)}>
          {appendIcon}
        </IconSlot>
      )}
      {opensNewTab && externalIcon && (
        <IconSlot slot="link-icon" className={cn("ms-[0.25em] align-[-0.125em]", icon)}>
          <KitIcon name="external" />
        </IconSlot>
      )}
    </>
  );
  // O `ref` vai junto nas props (o tipo do `LinkRenderProps` não o lista).
  return renderLink(href ?? "", content, {
    ...(rest as LinkRenderProps),
    ...(opensNewTab && { target: rest.target ?? "_blank", rel: rest.rel ?? "noreferrer noopener" }),
    "data-slot": "link",
    "data-color": color,
    "data-underline": underline,
    "data-external": leaves ? "" : undefined,
    className: cn(
      "rounded-sm focus-visible:focus-outline",
      "transition-[color,text-decoration-color,text-decoration-thickness] duration-(--duration-fast) ease-enter",
      colorClass[color],
      underlineClass[underline],
      className,
    ),
  });
}
