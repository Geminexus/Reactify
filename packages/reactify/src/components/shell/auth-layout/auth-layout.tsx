import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { hideClass, type HideValue } from "../../../lib/responsive-classes";
import { backdropClasses } from "../../../lib/backdrop";
import { cn } from "../../../lib/utils";

/**
 * As partes do `AuthLayout` que aceitam classe em `classNames`: `backdrop` (o
 * desenho de fundo), `actions` (o canto do topo), `main` (a coluna do
 * formulário), `panel` (a superfície que segura marca, título e formulário),
 * `brand`, `header` (título e descrição), `title`, `description`, `content`
 * (o `children`), `footer` (a linha de troca), `legal` (o rodapé de termos) e
 * `aside` (o painel lateral).
 */
export const authLayoutParts = [
  "backdrop",
  "actions",
  "main",
  "panel",
  "brand",
  "header",
  "title",
  "description",
  "content",
  "footer",
  "legal",
  "aside",
] as const;
export type AuthLayoutPart = (typeof authLayoutParts)[number];

/** Os atributos `data-*` estáveis do `AuthLayout`. */
export const authLayoutStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["card", "plain"],
    when: "A superfície do formulário em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-align",
    values: ["center", "start"],
    when: "O alinhamento da marca, do título e do rodapé (`align`).",
  },
  {
    part: "root",
    attr: "data-aside",
    values: ["start", "end"],
    when: "Há painel lateral (`aside`), e de que lado (`asidePosition`).",
  },
  {
    part: "root",
    attr: "data-backdrop",
    values: ["none", "grid", "dots", "glow"],
    when: "O desenho de fundo (`backdrop`).",
  },
] as const satisfies readonly StateAttribute<AuthLayoutPart | "root">[];

/** As props do `AuthLayout` que aceitam valor por breakpoint. */
export const authLayoutResponsiveProps = ["asideHide"] as const;

/** A largura da coluna do formulário. */
export type AuthLayoutSize = "sm" | "md" | "lg";

export interface AuthLayoutProps
  extends Omit<ComponentPropsWithRef<"div">, "title" | "className">, KitCommonProps {
  /** O título da tela ("Entrar", "Criar conta"): o `h1` da página (`headingLevel`). */
  title: ReactNode;
  /** Uma frase de apoio abaixo do título. */
  description?: ReactNode | undefined;
  /** O formulário: um `FormBuilder`, campos soltos, botões de entrada social. */
  children?: ReactNode | undefined;
  /** A marca (logo e nome), acima do título. */
  brand?: ReactNode | undefined;
  /**
   * Destino da marca (a página inicial do site): com ele, a marca é um link
   * do app, pelo `linkRenderer` do `KitProvider`.
   */
  brandHref?: string | undefined;
  /** A linha de troca abaixo do formulário ("Não tem conta? Criar uma"). */
  footer?: ReactNode | undefined;
  /** O rodapé da tela: termos de uso, privacidade, ajuda. */
  legal?: ReactNode | undefined;
  /** O canto do topo: `ThemeToggle`, seletor de idioma, "Voltar ao site". */
  actions?: ReactNode | undefined;
  /**
   * O painel lateral: a marca em destaque, um depoimento, uma imagem do
   * produto. Com ele, a tela vira duas colunas; onde o `asideHide` o esconde
   * (no celular e no tablet, por padrão), fica só o formulário.
   */
  aside?: ReactNode | undefined;
  /** O lado do painel lateral. Padrão: `"end"`. */
  asidePosition?: "start" | "end" | undefined;
  /**
   * Quando o painel lateral some, no formato do `hide` do kit, pela largura
   * da tela. Padrão: `{ base: true, lg: false }` (aparece a partir de `lg`).
   *
   * @example asideHide="mobile"
   */
  asideHide?: HideValue | undefined;
  /**
   * A superfície do formulário: `card` (cartão com borda e sombra) ou `plain`
   * (direto no fundo da tela). Padrão: `card` sem painel lateral e `plain`
   * com ele (a coluna já delimita o formulário).
   */
  variant?: "card" | "plain" | undefined;
  /** A largura da coluna do formulário: 24, 28 ou 32rem. Padrão: `"sm"`. */
  size?: AuthLayoutSize | undefined;
  /**
   * O alinhamento da marca, do título, da linha de troca e do rodapé.
   * Padrão: `"center"`.
   */
  align?: "center" | "start" | undefined;
  /**
   * O desenho de fundo, que some para as bordas, como no `Hero`: `grid`,
   * `dots` ou `glow`. Decorativo. Padrão: `"none"`.
   */
  backdrop?: "none" | "grid" | "dots" | "glow" | undefined;
  /** O nível do título. Padrão: 1 (o título da página). */
  headingLevel?: 1 | 2 | 3 | undefined;
  /**
   * Um fundo próprio atrás de tudo (uma imagem, uma ilustração), no lugar do
   * `backdrop`. Decorativo: fica fora da leitura e do foco.
   */
  background?: ReactNode | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`authLayoutParts`). */
  classNames?: ClassNames<AuthLayoutPart> | undefined;
}

// Link em texto corrido (a descrição, a ajuda de um campo, a linha de troca,
// os termos): a cor de link do tema, sublinhado no ponteiro e o contorno de
// foco do kit, sem classe do app. Vale para o `<a>` e para o link do roteador,
// que desenha um; as peças do kit que são link (o `Button` com `href`, com
// `data-slot`) ficam como são.
const inlineLinks =
  "[&_a:not([data-slot])]:rounded-sm [&_a:not([data-slot])]:font-medium [&_a:not([data-slot])]:text-primary-outline [&_a:not([data-slot])]:underline-offset-4 [&_a:not([data-slot]):focus-visible]:focus-outline [&_a:not([data-slot]):hover]:underline";

const sizeClasses: Record<AuthLayoutSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
};

// O desenho de fundo da tela: o conteúdo do app (`background`) ou um dos
// padrões do kit (`backdrop`).
function AuthBackdrop({
  background,
  backdrop,
  className,
}: {
  background: ReactNode;
  backdrop: NonNullable<AuthLayoutProps["backdrop"]>;
  className: string | undefined;
}) {
  if (hasContent(background)) {
    return (
      <div
        aria-hidden
        data-slot="auth-layout-backdrop"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 overflow-clip *:size-full *:object-cover",
          className,
        )}
      >
        {background}
      </div>
    );
  }
  if (backdrop === "none") return null;
  return (
    <div
      aria-hidden
      data-slot="auth-layout-backdrop"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10",
        backdropClasses[backdrop],
        className,
      )}
    />
  );
}

interface AuthPanelProps extends Pick<
  AuthLayoutProps,
  "title" | "description" | "children" | "brand" | "brandHref" | "footer" | "classNames"
> {
  size: AuthLayoutSize;
  variant: "card" | "plain";
  centered: boolean;
  headingLevel: 1 | 2 | 3;
  titleId: string;
}

// A coluna do formulário: marca, título, descrição, conteúdo e a linha de troca.
function AuthPanel({
  title,
  description,
  children,
  brand,
  brandHref,
  footer,
  size,
  variant,
  centered,
  headingLevel,
  titleId,
  classNames,
}: AuthPanelProps) {
  const { linkRenderer: renderLink } = useKit();
  const Heading = `h${headingLevel}` as const;
  const brandClass = cn(
    "flex w-fit max-w-full items-center gap-2 text-title font-semibold text-foreground",
    centered && "mx-auto",
    classNames?.brand,
  );
  return (
    <>
      {/* As margens automáticas centram o painel na altura que sobra e, com
        formulário longo, deixam a tela rolar desde o topo, sem cortar. */}
      <div
        data-slot="auth-layout-panel"
        className={cn(
          "my-auto flex w-full flex-col gap-6",
          sizeClasses[size],
          variant === "card" &&
            "rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm [--surface:var(--card)] sm:p-8",
          classNames?.panel,
        )}
      >
        {hasContent(brand) &&
          (brandHref === undefined ? (
            <div data-slot="auth-layout-brand" className={brandClass}>
              {brand}
            </div>
          ) : (
            renderLink(brandHref, brand, {
              "data-slot": "auth-layout-brand",
              className: cn(brandClass, "rounded-sm focus-visible:focus-outline"),
            })
          ))}
        <div
          data-slot="auth-layout-header"
          className={cn(
            "flex min-w-0 flex-col gap-2",
            centered && "items-center text-center",
            classNames?.header,
          )}
        >
          <Heading
            id={titleId}
            data-slot="auth-layout-title"
            className={cn("text-heading text-balance text-foreground", classNames?.title)}
          >
            {title}
          </Heading>
          {hasContent(description) && (
            <p
              data-slot="auth-layout-description"
              className={cn(
                "text-body text-pretty text-muted-foreground",
                inlineLinks,
                classNames?.description,
              )}
            >
              {description}
            </p>
          )}
        </div>
        {hasContent(children) && (
          <div
            data-slot="auth-layout-content"
            className={cn("flex min-w-0 flex-col gap-4", inlineLinks, classNames?.content)}
          >
            {children}
          </div>
        )}
        {hasContent(footer) && (
          <div
            data-slot="auth-layout-footer"
            className={cn(
              "text-ui text-muted-foreground",
              inlineLinks,
              centered && "text-center",
              classNames?.footer,
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </>
  );
}

/**
 * A tela centrada fora do `AppShell`: entrar, criar conta, recuperar senha,
 * aceitar um convite, confirmar um código. Marca, título (o `h1`), descrição,
 * o formulário e a linha de troca numa coluna estreita, centrada na altura
 * da tela; com `aside`, um painel lateral divide a tela a partir de `lg`. A
 * tela rola inteira quando o formulário é longo, e as bordas respeitam a
 * área segura do aparelho.
 *
 * @example
 * <AuthLayout title="Entrar">
 *   <FormBuilder schema={schema} fields={fields} submitLabel="Entrar" onSubmit={signIn} />
 * </AuthLayout>
 */
export function AuthLayout(props: AuthLayoutProps) {
  const {
    title,
    description,
    children,
    brand,
    brandHref,
    footer,
    legal,
    actions,
    aside,
    asidePosition = "end",
    asideHide = { base: true, lg: false },
    variant: givenVariant,
    size = "sm",
    align = "center",
    backdrop = "none",
    headingLevel = 1,
    background,
    className,
    classNames,
    ...rest
  } = useKitDefaults("AuthLayout", props);
  const { display } = useKit();
  const titleId = useId();
  const hasAside = hasContent(aside);
  const variant = givenVariant ?? (hasAside ? "plain" : "card");
  const centered = align === "center";
  // A tela é do aparelho: o painel lateral segue a largura da tela, não a de
  // um contêiner em volta.
  const asideClass = hideClass(asideHide, {
    mobileBreakpoint: display.mobileBreakpoint,
    label: "AuthLayout.asideHide",
  });
  const sidePanel = hasAside && (
    <aside
      data-slot="auth-layout-aside"
      className={cn(
        "relative flex min-w-0 flex-1 flex-col justify-center overflow-clip bg-muted p-12 text-foreground [--surface:var(--muted)]",
        asidePosition === "end" ? "border-s border-border" : "border-e border-border",
        asideClass,
        classNames?.aside,
      )}
    >
      {aside}
    </aside>
  );
  return (
    <div
      {...rest}
      data-slot="auth-layout"
      data-variant={variant}
      data-align={align}
      data-aside={hasAside ? asidePosition : undefined}
      data-backdrop={backdrop}
      className={cn(
        "relative isolate flex min-h-dvh w-full min-w-0 bg-background text-foreground",
        className,
      )}
    >
      <AuthBackdrop background={background} backdrop={backdrop} className={classNames?.backdrop} />
      {asidePosition === "start" && sidePanel}
      <main
        aria-labelledby={titleId}
        data-slot="auth-layout-main"
        className={cn(
          "relative flex min-w-0 flex-1 flex-col items-center",
          // As bordas respeitam a área segura; com ações no canto, o respiro do
          // topo guarda o lugar delas.
          "pr-[calc(--spacing(4)+env(safe-area-inset-right,0px))] pb-[calc(--spacing(8)+env(safe-area-inset-bottom,0px))] pl-[calc(--spacing(4)+env(safe-area-inset-left,0px))]",
          hasContent(actions)
            ? "pt-[calc(--spacing(16)+env(safe-area-inset-top,0px))]"
            : "pt-[calc(--spacing(8)+env(safe-area-inset-top,0px))]",
          classNames?.main,
        )}
      >
        {hasContent(actions) && (
          <div
            data-slot="auth-layout-actions"
            className={cn(
              "absolute end-[calc(--spacing(4)+env(safe-area-inset-right,0px))] top-[calc(--spacing(3)+env(safe-area-inset-top,0px))] flex items-center gap-2",
              classNames?.actions,
            )}
          >
            {actions}
          </div>
        )}
        <AuthPanel
          title={title}
          description={description}
          brand={brand}
          brandHref={brandHref}
          footer={footer}
          size={size}
          variant={variant}
          centered={centered}
          headingLevel={headingLevel}
          titleId={titleId}
          classNames={classNames}
        >
          {children}
        </AuthPanel>
        {hasContent(legal) && (
          <footer
            data-slot="auth-layout-legal"
            className={cn(
              "mt-8 w-full text-meta text-pretty text-muted-foreground",
              inlineLinks,
              sizeClasses[size],
              centered && "text-center",
              classNames?.legal,
            )}
          >
            {legal}
          </footer>
        )}
      </main>
      {asidePosition === "end" && sidePanel}
    </div>
  );
}
