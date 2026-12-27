import { isValidElement, useId, type ComponentPropsWithRef, type ReactNode } from "react";

import type { HeadingLevel } from "../../../foundations/vocabulary";
import { backdropClasses, type KitBackdrop } from "../../../lib/backdrop";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { headingTag } from "../../../lib/heading";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import { Container, type ContainerWidth } from "../../shell/row/row";

/** As partes do `CallToAction` que aceitam classe em `classNames`. */
export const callToActionParts = [
  "container",
  "panel",
  "backdrop",
  "body",
  "eyebrow",
  "title",
  "description",
  "actions",
  "action",
  "content",
  "note",
  "media",
] as const;
export type CallToActionPart = (typeof callToActionParts)[number];

/** Os atributos `data-*` estáveis do `CallToAction`. */
export const callToActionStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["centered", "split"],
    when: "A forma em vigor (`layout`).",
  },
  {
    part: "root",
    attr: "data-variant",
    values: ["card", "plain"],
    when: "A superfície (`variant`).",
  },
  {
    part: "root",
    attr: "data-color",
    values: ["neutral", "primary", "inverse"],
    when: "A cor da superfície (`color`).",
  },
  {
    part: "root",
    attr: "data-backdrop",
    values: ["none", "grid", "dots", "glow"],
    when: "O desenho de fundo (`backdrop`).",
  },
] as const satisfies readonly StateAttribute<CallToActionPart | "root">[];

/** Uma ação da chamada: a `ActionConfig` do kit, sem `id` obrigatório. */
export type CallToActionAction = IdlessAction;

export interface CallToActionProps
  extends Omit<ComponentPropsWithRef<"section">, "title" | "className" | "color">, KitCommonProps {
  /** Rótulo acima do título ("Comece hoje", um `Chip`). */
  eyebrow?: ReactNode | undefined;
  /** O convite, em uma frase. */
  title: ReactNode;
  /** Uma frase que tira a última dúvida. */
  description?: ReactNode | undefined;
  /**
   * As ações. Uma lista de `ActionConfig` vira os botões do kit (a primeira
   * em destaque, as outras em contorno; `href` navega, `onSelect` que devolve
   * promessa fica em andamento); um nó entra como veio (os seus `Button`).
   *
   * @example
   * actions={[{ label: "Começar grátis", href: "/cadastro" }, { label: "Falar com vendas", href: "/contato" }]}
   */
  actions?: readonly CallToActionAction[] | ReactNode | undefined;
  /** Conteúdo no lugar das ações ou depois delas: o campo de e-mail em linha, um formulário curto. */
  children?: ReactNode | undefined;
  /** Texto pequeno no fim ("Sem cartão de crédito. Cancele quando quiser."). */
  note?: ReactNode | undefined;
  /**
   * A imagem ou a peça ao lado do texto. Só aparece no `layout="split"`, a
   * partir do breakpoint `md` do contêiner; abaixo dele, vai para baixo do texto.
   */
  media?: ReactNode | undefined;
  /**
   * A forma: `centered` (tudo no centro) ou `split` (texto de um lado e as
   * ações, ou a `media`, do outro; empilha quando o contêiner estreita).
   * Padrão: `"centered"`.
   */
  layout?: "centered" | "split" | undefined;
  /**
   * A superfície: `card` (um painel de cantos arredondados, dentro das calhas
   * da página) ou `plain` (a faixa na largura toda, sem painel). Padrão: `"card"`.
   */
  variant?: "card" | "plain" | undefined;
  /**
   * A cor da superfície: `neutral` (o tonal neutro; no `plain`, sem fundo),
   * `primary` (a cor da marca, com o texto e os botões no par de contraste
   * dela) ou `inverse` (o tema escuro, qualquer que seja o da página).
   * Padrão: `"neutral"`.
   */
  color?: "neutral" | "primary" | "inverse" | undefined;
  /**
   * O desenho de fundo, o mesmo do `Hero`: `grid`, `dots` ou `glow`.
   * Decorativo. Padrão: `"none"`.
   */
  backdrop?: KitBackdrop | undefined;
  /** A largura do conteúdo (a do `Container`). Padrão: `"contained"`. */
  width?: ContainerWidth | undefined;
  /** O nível do título. Padrão: 2. */
  headingLevel?: HeadingLevel | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`callToActionParts`). */
  classNames?: ClassNames<CallToActionPart> | undefined;
}

// A cor da superfície. A primária guarda o par dela em variáveis próprias
// (`--cta-surface`, `--cta-on`), para o conteúdo trocar os papéis mais abaixo.
const colorClasses = {
  neutral: { card: "bg-secondary text-secondary-foreground", plain: "" },
  primary: {
    card: "bg-primary text-primary-foreground [--cta-on:var(--primary-foreground)] [--cta-surface:var(--primary)]",
    plain:
      "bg-primary text-primary-foreground [--cta-on:var(--primary-foreground)] [--cta-surface:var(--primary)]",
  },
  // O tema escuro inteiro: todos os papéis trocam juntos, com os pares AA dele.
  inverse: {
    card: "dark bg-card text-card-foreground",
    plain: "dark bg-card text-card-foreground",
  },
} as const;

// Sobre a cor primária, os papéis de cor do conteúdo viram o par dela: o
// texto e o botão em destaque usam a cor de contraste (o botão fica claro,
// com o texto na cor da marca), o apagado e o fio derivam dela. Só tokens:
// qualquer peça do kit aqui dentro segue.
const onPrimaryClasses = cn(
  "[--foreground:var(--cta-on)] [--secondary-foreground:var(--cta-on)]",
  "[--muted-foreground:var(--cta-on)] [--primary-outline:var(--cta-on)]",
  "[--primary:var(--cta-on)] [--primary-foreground:var(--cta-surface)]",
  "[--border:color-mix(in_oklch,var(--cta-on)_45%,transparent)]",
  "[--input:color-mix(in_oklch,var(--cta-on)_55%,transparent)]",
  "[--accent:color-mix(in_oklch,var(--cta-on)_14%,transparent)] [--accent-foreground:var(--cta-on)]",
  "[--tonal-hover:color-mix(in_oklch,var(--cta-on)_14%,transparent)]",
  "[--ring:var(--cta-on)]",
);

function isActionList(
  actions: CallToActionProps["actions"],
): actions is readonly CallToActionAction[] {
  return Array.isArray(actions) && actions.every((action) => !isValidElement(action));
}

/**
 * A faixa de chamada no fim de uma página de apresentação: o convite, uma
 * frase e as ações, num painel destacado ou na largura toda, centrada ou
 * dividida com uma imagem. As ações são `ActionConfig` (ou os seus botões), e
 * o `children` recebe um campo de e-mail em linha. É uma `section` nomeada
 * pelo título.
 *
 * @example
 * <CallToAction title="Pronto para fechar o mês mais cedo?" actions={[{ label: "Começar grátis", href: "/cadastro" }]} />
 */
export function CallToAction(props: CallToActionProps) {
  const {
    eyebrow,
    title,
    description,
    actions,
    children,
    note,
    media,
    layout = "centered",
    variant = "card",
    color = "neutral",
    backdrop = "none",
    width = "contained",
    headingLevel = 2,
    className,
    classNames,
    ...rest
  } = useKitDefaults("CallToAction", props);
  const Heading = headingTag(headingLevel);
  const titleId = useId();
  const centered = layout === "centered";
  const card = variant === "card";
  const surface = colorClasses[color][variant];
  const actionList = isActionList(actions) ? actions.filter((action) => action.show !== false) : [];
  const actionNode = isActionList(actions) ? undefined : actions;
  const hasActions = actionList.length > 0 || hasContent(actionNode);
  // No `split` sem `media`, as ações ocupam o outro lado; com ela, ficam sob o texto.
  const sideActions = !centered && !hasContent(media);

  const actionRow = hasActions && (
    <div
      data-slot="call-to-action-actions"
      className={cn(
        "flex flex-wrap items-center gap-3",
        centered && "justify-center",
        sideActions && "@kit-md:shrink-0 @kit-md:justify-end",
        classNames?.actions,
      )}
    >
      {actionList.map((action, index) => (
        <ActionButton
          key={action.id ?? index}
          action={action}
          size="lg"
          variant={index === 0 ? "flat" : "outlined"}
          color={index === 0 ? "primary" : "neutral"}
          className={classNames?.action}
        />
      ))}
      {actionNode}
    </div>
  );

  const panel = (
    <div
      data-slot="call-to-action-panel"
      className={cn(
        "relative isolate min-w-0 overflow-clip",
        card && "rounded-3xl px-6 py-12 @kit-md:px-12 @kit-md:py-16",
        card && surface,
        // No tonal neutro, o que é tonal por dentro sobe um degrau, como no `Card`.
        card && color === "neutral" && "*:[--secondary:var(--secondary-raised)]",
        classNames?.panel,
      )}
    >
      {backdrop !== "none" && (
        <div
          aria-hidden
          data-slot="call-to-action-backdrop"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10",
            backdropClasses[backdrop],
            classNames?.backdrop,
          )}
        />
      )}
      <div
        className={cn(
          "flex min-w-0 gap-x-12 gap-y-8",
          color === "primary" && onPrimaryClasses,
          centered
            ? "flex-col items-center text-center"
            : "flex-col @kit-md:flex-row @kit-md:items-center @kit-md:justify-between",
        )}
      >
        <div
          data-slot="call-to-action-body"
          className={cn(
            "flex min-w-0 flex-col gap-4",
            centered ? "max-w-2xl items-center" : "max-w-2xl flex-1 items-start",
            classNames?.body,
          )}
        >
          {hasContent(eyebrow) && (
            <div
              data-slot="call-to-action-eyebrow"
              // O rótulo em texto usa o papel `label`; um nó (um `Chip`) fica como veio.
              className={cn(
                typeof eyebrow === "string" && "text-label text-primary-outline",
                classNames?.eyebrow,
              )}
            >
              {eyebrow}
            </div>
          )}
          <Heading
            id={titleId}
            data-slot="call-to-action-title"
            className={cn("text-section text-balance text-foreground", classNames?.title)}
          >
            {title}
          </Heading>
          {hasContent(description) && (
            <p
              data-slot="call-to-action-description"
              className={cn("text-lead text-pretty text-muted-foreground", classNames?.description)}
            >
              {description}
            </p>
          )}
          {!sideActions && actionRow && <div className="mt-2 max-w-full">{actionRow}</div>}
          {hasContent(children) && (
            <div
              data-slot="call-to-action-content"
              className={cn(
                "mt-2 flex w-full min-w-0 flex-col",
                centered && "max-w-md items-stretch text-start",
                classNames?.content,
              )}
            >
              {children}
            </div>
          )}
          {hasContent(note) && (
            <p
              data-slot="call-to-action-note"
              className={cn("text-meta text-muted-foreground", classNames?.note)}
            >
              {note}
            </p>
          )}
        </div>
        {sideActions && actionRow}
        {!centered && hasContent(media) && (
          <div
            data-slot="call-to-action-media"
            className={cn("w-full min-w-0 *:block *:max-w-full @kit-md:flex-1", classNames?.media)}
          >
            {media}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section
      {...rest}
      aria-labelledby={rest["aria-labelledby"] ?? titleId}
      data-slot="call-to-action"
      data-layout={layout}
      data-variant={variant}
      data-color={color}
      data-backdrop={backdrop}
      className={cn(
        "@container w-full min-w-0",
        card ? "py-8 @kit-md:py-12" : "py-16 @kit-md:py-24",
        !card && surface,
        className,
      )}
    >
      <Container width={width} className={classNames?.container}>
        {panel}
      </Container>
    </section>
  );
}
