import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";

import type { HeadingLevel } from "../../../foundations/vocabulary";
import { isExternalHref } from "../../../lib/active-path";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { headingTag } from "../../../lib/heading";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Container, type ContainerWidth } from "../../shell/row/row";

/** As partes do `Footer` que aceitam classe em `classNames`. */
export const footerParts = [
  "container",
  "main",
  "intro",
  "brand",
  "description",
  "content",
  "social",
  "socialLink",
  "nav",
  "column",
  "columnTitle",
  "links",
  "link",
  "badge",
  "bottom",
  "copyright",
  "legal",
  "actions",
] as const;
export type FooterPart = (typeof footerParts)[number];

/** Os atributos `data-*` estáveis do `Footer`. */
export const footerStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["columns", "simple"],
    when: "A forma em vigor (`layout`).",
  },
  {
    part: "root",
    attr: "data-tone",
    values: ["plain", "muted", "inverse"],
    when: "O fundo (`tone`).",
  },
  { part: ["link", "socialLink"], attr: "data-external", when: "O link sai do site." },
] as const satisfies readonly StateAttribute<FooterPart | "root">[];

/** Um link do rodapé. */
export interface FooterLink {
  /** O texto do link. */
  label: ReactNode;
  /** O destino. Passa pelo `linkRenderer` do `KitProvider`. */
  href: string;
  /**
   * O link sai do site: abre em nova aba e o leitor de tela é avisado. Sem
   * valor, o kit decide pelo `href` (`isExternalHref`: outro host ou esquema).
   */
  external?: boolean | undefined;
  /** Selo ao lado do texto ("Novo", "Contratando"). */
  badge?: ReactNode | undefined;
}

/** Uma coluna de links do rodapé. */
export interface FooterColumn {
  /** O título da coluna ("Produto", "Empresa"). */
  title: ReactNode;
  links: readonly FooterLink[];
}

/** Um link de rede social: só o ícone à vista, com o nome para o leitor de tela. */
export interface FooterSocialLink {
  /** O nome acessível do link ("Instagram da Loja Aurora"). Obrigatório: o ícone não fala. */
  label: string;
  href: string;
  /** O ícone (elemento de qualquer biblioteca). */
  icon: ReactNode;
}

export interface FooterProps
  extends Omit<ComponentPropsWithRef<"footer">, "className">, KitCommonProps {
  /** A marca (logo e nome). */
  brand?: ReactNode | undefined;
  /** Destino da marca (a página inicial): com ele, a marca vira link. */
  brandHref?: string | undefined;
  /** A frase da marca, sob o logo. */
  description?: ReactNode | undefined;
  /**
   * As colunas de links. No `layout="simple"`, os links de todas as colunas
   * viram uma linha só, sem os títulos.
   */
  columns?: readonly FooterColumn[] | undefined;
  /** As redes sociais: ícones com nome acessível. */
  social?: readonly FooterSocialLink[] | undefined;
  /**
   * Conteúdo próprio junto da marca: a assinatura da newsletter, um selo de
   * segurança, o endereço.
   */
  children?: ReactNode | undefined;
  /**
   * A linha de direitos, na faixa de baixo ("© 2026 Loja Aurora"). O kit não
   * escreve o ano sozinho: no servidor ele não sabe a data da pessoa.
   */
  copyright?: ReactNode | undefined;
  /** Os links legais da faixa de baixo (termos, privacidade), ou um nó próprio. */
  legal?: readonly FooterLink[] | ReactNode | undefined;
  /** Controles no fim da faixa de baixo: o `ThemeToggle`, o seletor de idioma. */
  actions?: ReactNode | undefined;
  /**
   * A forma: `columns` (a marca de um lado e as colunas de links do outro) ou
   * `simple` (tudo centrado, numa coluna estreita, para um app pequeno).
   * Padrão: `"columns"`.
   */
  layout?: "columns" | "simple" | undefined;
  /**
   * O fundo, como na `Section`: `plain` (o da página, com um fio em cima),
   * `muted` (a faixa cinza) ou `inverse` (o tema escuro, qualquer que seja o
   * da página). Padrão: `"plain"`.
   */
  tone?: "plain" | "muted" | "inverse" | undefined;
  /** A largura do conteúdo (a do `Container`). Padrão: `"contained"`. */
  width?: ContainerWidth | undefined;
  /** O nível do título de cada coluna. Padrão: 2. */
  headingLevel?: HeadingLevel | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`footerParts`). */
  classNames?: ClassNames<FooterPart> | undefined;
}

const toneClasses = {
  plain: "border-t border-border",
  muted: "bg-muted",
  inverse: "dark bg-card text-card-foreground",
} as const;

// O link de texto do rodapé: apagado, vira o texto forte no hover e no foco.
// No toque, o alvo tem a altura mínima de 44px.
const linkClasses =
  "inline-flex min-h-8 max-w-full items-center gap-2 rounded-sm py-1 text-ui text-muted-foreground transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline pointer-coarse:min-h-11";

/**
 * O rodapé do site: a marca com a frase dela, as colunas de links, as redes
 * sociais e a faixa de baixo com os direitos e os links legais. As colunas
 * seguem a largura do contêiner (duas no celular). É o `footer` da página,
 * com uma navegação nomeada e um grupo por coluna.
 *
 * @example
 * <Footer brand={<Logo />} columns={[{ title: "Produto", links: [{ label: "Preços", href: "/precos" }] }]} />
 */
export function Footer(props: FooterProps) {
  const {
    brand,
    brandHref,
    description,
    columns = [],
    social = [],
    children,
    copyright,
    legal,
    actions,
    layout = "columns",
    tone = "plain",
    width = "contained",
    headingLevel = 2,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Footer", props);
  const { messages, linkRenderer: renderLink } = useKit();
  const baseId = useId();
  const Heading = headingTag(headingLevel);
  const simple = layout === "simple";
  const legalLinks = Array.isArray(legal) ? (legal as readonly FooterLink[]) : undefined;
  const legalNode = legalLinks ? undefined : (legal as ReactNode);
  const hasLegal = legalLinks ? legalLinks.length > 0 : hasContent(legalNode);
  const hasIntro =
    hasContent(brand) || hasContent(description) || hasContent(children) || social.length > 0;
  const hasBottom = hasContent(copyright) || hasLegal || hasContent(actions);

  if (process.env.NODE_ENV !== "production") {
    if (social.some((item) => !item.label)) {
      warnOnce(
        'Footer: link de `social` sem `label`. O ícone não tem nome para o leitor de tela; passe o nome da rede, como `label: "Instagram da loja"`.',
      );
    }
  }

  const link = (item: FooterLink, part: "link" | "legal", key: string | number) => {
    const external = item.external ?? isExternalHref(item.href);
    const linkProps: LinkRenderProps = {
      "data-slot": part === "link" ? "footer-link" : undefined,
      "data-external": external ? "" : undefined,
      className: cn(linkClasses, part === "link" && classNames?.link),
      ...(external ? { target: "_blank", rel: "noopener noreferrer" } : null),
    };
    return (
      <li key={key} className="flex min-w-0">
        {renderLink(
          item.href,
          <>
            {/* O texto longo quebra dentro da coluna: nada cortado em silêncio. */}
            <span className="min-w-0 text-pretty wrap-anywhere">{item.label}</span>
            {hasContent(item.badge) && (
              <span data-slot="footer-badge" className={cn("shrink-0", classNames?.badge)}>
                {item.badge}
              </span>
            )}
            {/* Entre parênteses: o navegador separa o texto escondido com um espaço no
                nome acessível, e a vírgula ficaria solta ("Status , abre em nova aba"). */}
            {external && <span className="sr-only"> ({messages.opensInNewTab})</span>}
          </>,
          linkProps,
        )}
      </li>
    );
  };

  const socialList = social.length > 0 && (
    <ul
      data-slot="footer-social"
      className={cn(
        // O ícone de 20px fica no meio do alvo de 44px: o recuo o alinha ao texto.
        "-ms-3 flex list-none flex-wrap items-center gap-1 p-0",
        simple && "ms-0 justify-center",
        classNames?.social,
      )}
    >
      {social.map((item) => (
        <li key={item.href}>
          {renderLink(item.href, <span aria-hidden>{item.icon}</span>, {
            "data-slot": "footer-social-link",
            "data-external": "",
            "aria-label": `${item.label}, ${messages.opensInNewTab}`,
            target: "_blank",
            rel: "noopener noreferrer",
            className: cn(
              "inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--duration-fast) ease-enter hover:bg-accent hover:text-foreground focus-visible:focus-outline [&_svg]:size-5",
              classNames?.socialLink,
            ),
          })}
        </li>
      ))}
    </ul>
  );

  const brandNode =
    hasContent(brand) &&
    (brandHref === undefined ? (
      <div data-slot="footer-brand" className={cn("flex items-center", classNames?.brand)}>
        {brand}
      </div>
    ) : (
      renderLink(brandHref, brand, {
        "data-slot": "footer-brand",
        className: cn(
          "inline-flex items-center rounded-sm focus-visible:focus-outline",
          classNames?.brand,
        ),
      })
    ));

  const intro = hasIntro && (
    <div
      data-slot="footer-intro"
      className={cn(
        "flex min-w-0 flex-col gap-4",
        simple ? "items-center text-center" : "items-start",
        classNames?.intro,
      )}
    >
      {brandNode}
      {hasContent(description) && (
        <p
          data-slot="footer-description"
          className={cn(
            "max-w-xs text-ui text-pretty text-muted-foreground",
            classNames?.description,
          )}
        >
          {description}
        </p>
      )}
      {hasContent(children) && (
        <div
          data-slot="footer-content"
          className={cn("w-full min-w-0", !simple && "max-w-sm", classNames?.content)}
        >
          {children}
        </div>
      )}
      {socialList}
    </div>
  );

  // Uma navegação só, nomeada; cada coluna é um grupo com o título dela.
  const nav =
    columns.length > 0 &&
    (simple ? (
      <nav
        aria-label={messages.footerNavigation}
        data-slot="footer-nav"
        className={classNames?.nav}
      >
        <ul
          data-slot="footer-links"
          className={cn(
            "flex list-none flex-wrap items-center justify-center gap-x-6 gap-y-1 p-0",
            classNames?.links,
          )}
        >
          {columns.flatMap((column, columnIndex) =>
            column.links.map((item, index) => link(item, "link", `${columnIndex}-${index}`)),
          )}
        </ul>
      </nav>
    ) : (
      <nav
        aria-label={messages.footerNavigation}
        data-slot="footer-nav"
        style={
          {
            "--footer-columns": `repeat(${Math.min(columns.length, 6)}, minmax(0, 1fr))`,
            // Quatro colunas ficam duas a duas: três deixariam uma sozinha na linha de baixo.
            "--footer-columns-sm": `repeat(${columns.length === 4 ? 2 : Math.min(columns.length, 3)}, minmax(0, 1fr))`,
          } as CSSProperties
        }
        className={cn(
          // Duas colunas no celular, até três no `sm` e, do `md` em diante, uma por coluna dada.
          "grid min-w-0 grid-cols-2 gap-x-6 gap-y-10 @kit-sm:grid-cols-(--footer-columns-sm) @kit-md:grid-cols-(--footer-columns)",
          classNames?.nav,
        )}
      >
        {columns.map((column, columnIndex) => {
          const titleId = `${baseId}-${columnIndex}`;
          return (
            <div
              key={columnIndex}
              data-slot="footer-column"
              className={cn("flex min-w-0 flex-col gap-3", classNames?.column)}
            >
              <Heading
                id={titleId}
                data-slot="footer-column-title"
                className={cn("text-ui font-semibold text-foreground", classNames?.columnTitle)}
              >
                {column.title}
              </Heading>
              <ul
                aria-labelledby={titleId}
                data-slot="footer-links"
                className={cn("flex list-none flex-col gap-0.5 p-0", classNames?.links)}
              >
                {column.links.map((item, index) => link(item, "link", index))}
              </ul>
            </div>
          );
        })}
      </nav>
    ));

  return (
    <footer
      {...rest}
      data-slot="footer"
      data-layout={layout}
      data-tone={tone}
      className={cn("@container w-full min-w-0", toneClasses[tone], className)}
    >
      <Container
        width={width}
        className={cn("flex flex-col gap-10 py-12 @kit-md:py-16", classNames?.container)}
      >
        {(intro || nav) && (
          <div
            data-slot="footer-main"
            className={cn(
              "min-w-0",
              simple
                ? "flex flex-col items-center gap-6"
                : cn(
                    "grid gap-x-12 gap-y-10",
                    intro && nav && "@kit-lg:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)]",
                  ),
              classNames?.main,
            )}
          >
            {intro}
            {nav}
          </div>
        )}
        {hasBottom && (
          <div
            data-slot="footer-bottom"
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3",
              (intro || nav) && "border-t border-border pt-6",
              simple ? "flex-col justify-center text-center" : "justify-between",
              classNames?.bottom,
            )}
          >
            {hasContent(copyright) && (
              <p
                data-slot="footer-copyright"
                className={cn("text-meta text-muted-foreground", classNames?.copyright)}
              >
                {copyright}
              </p>
            )}
            {hasLegal &&
              (legalLinks ? (
                <ul
                  data-slot="footer-legal"
                  className={cn(
                    "flex list-none flex-wrap items-center gap-x-5 gap-y-1 p-0",
                    simple && "justify-center",
                    // Entre os direitos e os controles, os links legais vão ao fim.
                    !simple && !hasContent(actions) && "ms-auto",
                    classNames?.legal,
                  )}
                >
                  {legalLinks.map((item, index) => link(item, "legal", index))}
                </ul>
              ) : (
                <div data-slot="footer-legal" className={classNames?.legal}>
                  {legalNode}
                </div>
              ))}
            {hasContent(actions) && (
              <div
                data-slot="footer-actions"
                className={cn("flex shrink-0 items-center gap-2", classNames?.actions)}
              >
                {actions}
              </div>
            )}
          </div>
        )}
      </Container>
    </footer>
  );
}
