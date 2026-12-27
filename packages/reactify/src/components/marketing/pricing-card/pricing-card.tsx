import type { ComponentPropsWithRef, ReactNode } from "react";

import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/** As partes do `PricingCard` que aceitam classe em `classNames`. */
export const pricingCardParts = [
  "badge",
  "header",
  "name",
  "description",
  "price",
  "amount",
  "period",
  "action",
  "features",
  "feature",
  "featureIcon",
  "footnote",
] as const;
export type PricingCardPart = (typeof pricingCardParts)[number];

/** Os atributos `data-*` estáveis do `PricingCard`. */
export const pricingCardStates = [
  { part: "root", attr: "data-featured", when: "O plano em destaque (`featured`)." },
  { part: "feature", attr: "data-included", when: "O item faz parte do plano." },
] as const satisfies readonly StateAttribute<PricingCardPart | "root">[];

/** Um item da lista do plano. */
export interface PricingFeature {
  /** O que o plano inclui ("5 usuários", "Relatórios por e-mail"). */
  label: ReactNode;
  /** `false` mostra o item riscado, com um traço: o plano não o tem. Padrão: `true`. */
  included?: boolean | undefined;
}

export interface PricingCardProps
  extends Omit<ComponentPropsWithRef<"article">, "children" | "className">, KitCommonProps {
  /** O nome do plano ("Essencial"). */
  name: ReactNode;
  /** Para quem ele serve, em uma frase. */
  description?: ReactNode | undefined;
  /**
   * O preço: um número (formatado na moeda do `KitProvider`; 0 mostra
   * `messages.pricingFree`) ou um texto próprio ("Sob consulta").
   */
  price: number | ReactNode;
  /** O período do preço ("/mês", "por usuário ao mês"). Só com preço em número maior que 0. */
  period?: ReactNode | undefined;
  /** O preço cheio, riscado ao lado do atual (a promoção, o anual com desconto). */
  previousPrice?: number | undefined;
  /** O que o plano inclui: textos, ou itens com `included: false` para o que ele não tem. */
  features?: readonly (string | PricingFeature)[] | undefined;
  /** O botão do plano (um `Button` com `href`). */
  action?: ReactNode | undefined;
  /** Texto pequeno no fim ("Cobrado anualmente"). */
  footnote?: ReactNode | undefined;
  /**
   * O plano recomendado: ganha o fio da cor primária e o selo. `true` usa
   * `messages.pricingFeatured` ("Mais escolhido"); um texto troca o selo.
   */
  featured?: boolean | string | undefined;
  /** Conteúdo livre entre o botão e a lista. */
  children?: ReactNode | undefined;
  /** O nível do nome do plano. Padrão: 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`pricingCardParts`). */
  classNames?: ClassNames<PricingCardPart> | undefined;
}

/**
 * Um plano numa tabela de preços: nome, para quem serve, preço na moeda do
 * app, o botão e a lista do que inclui. Vários lado a lado numa `Grid`
 * formam a seção de preços; `featured` destaca o recomendado. O preço em
 * número segue a `currency` e o `locale` do `KitProvider`.
 *
 * @example
 * <PricingCard
 *   name="Essencial"
 *   price={49}
 *   period="/mês"
 *   features={["1 loja", "Até 500 pedidos por mês"]}
 *   action={<Button href="/cadastro?plano=essencial" block>Começar</Button>}
 * />
 */
export function PricingCard(props: PricingCardProps) {
  const {
    name,
    description,
    price,
    period,
    previousPrice,
    features,
    action,
    footnote,
    featured = false,
    children,
    headingLevel = 3,
    className,
    classNames,
    ...rest
  } = useKitDefaults("PricingCard", props);
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const Heading = `h${headingLevel}` as const;
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  const numeric = typeof price === "number";
  // Preço redondo sai sem os centavos ("R$ 49"), como nas tabelas de preço.
  const money = (value: number) => {
    const text = formatNumber("currency", value) ?? String(value);
    return Number.isInteger(value) ? text.replace(/[.,]00(?=\D*$)/, "") : text;
  };
  const amount = numeric ? (price === 0 ? messages.pricingFree : money(price)) : price;
  const badge = featured === true ? messages.pricingFeatured : featured;
  return (
    <article
      {...rest}
      data-slot="pricing-card"
      data-featured={featured ? "" : undefined}
      className={cn(
        "relative flex min-w-0 flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground",
        featured ? "border-primary shadow-md ring-1 ring-primary" : "border-border",
        className,
      )}
    >
      <header
        data-slot="pricing-card-header"
        className={cn("flex flex-col gap-1.5", classNames?.header)}
      >
        {/* O selo divide a linha com o nome e desce quando não cabe: nada sai do cartão. */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <Heading
            data-slot="pricing-card-name"
            className={cn("text-title text-foreground", classNames?.name)}
          >
            {name}
          </Heading>
          {typeof badge === "string" && badge !== "" && (
            <span
              data-slot="pricing-card-badge"
              className={cn(
                "rounded-full bg-primary px-2.5 py-0.5 text-label text-primary-foreground",
                classNames?.badge,
              )}
            >
              {badge}
            </span>
          )}
        </div>
        {has(description) && (
          <p
            data-slot="pricing-card-description"
            className={cn("text-meta text-pretty text-muted-foreground", classNames?.description)}
          >
            {description}
          </p>
        )}
      </header>
      <p
        data-slot="pricing-card-price"
        className={cn("m-0 flex flex-wrap items-baseline gap-x-2 gap-y-1", classNames?.price)}
      >
        {previousPrice !== undefined && (
          <s className="text-title font-normal text-muted-foreground tabular-nums">
            {/* O riscado não é anunciado: o leitor de tela ouve "De R$ 99". */}
            <span className="sr-only">{messages.pricingPreviousPrice} </span>
            {money(previousPrice)}
          </s>
        )}
        <span
          data-slot="pricing-card-amount"
          className={cn("text-display text-foreground tabular-nums", classNames?.amount)}
        >
          {amount}
        </span>
        {numeric && price > 0 && has(period) && (
          <span
            data-slot="pricing-card-period"
            className={cn("text-meta text-muted-foreground", classNames?.period)}
          >
            {period}
          </span>
        )}
      </p>
      {has(action) && (
        <div data-slot="pricing-card-action" className={cn("flex flex-col", classNames?.action)}>
          {action}
        </div>
      )}
      {children}
      {features !== undefined && features.length > 0 && (
        <ul
          data-slot="pricing-card-features"
          className={cn("m-0 flex list-none flex-col gap-2.5 p-0", classNames?.features)}
        >
          {features.map((item, index) => {
            const feature = typeof item === "string" ? { label: item } : item;
            const included = feature.included !== false;
            return (
              <li
                key={index}
                data-slot="pricing-card-feature"
                data-included={included || undefined}
                className={cn(
                  "flex items-start gap-2.5 text-body",
                  included ? "text-foreground" : "text-muted-foreground",
                  classNames?.feature,
                )}
              >
                <KitIcon
                  name={included ? "check" : "close"}
                  data-slot="pricing-card-feature-icon"
                  className={cn(
                    "mt-0.5 size-4 shrink-0 [&_svg]:size-4",
                    included ? "text-primary" : "text-muted-foreground",
                    classNames?.featureIcon,
                  )}
                />
                <span className="min-w-0">
                  {/* A cor não é o único sinal: o leitor de tela ouve que não inclui. */}
                  {!included && <span className="sr-only">{messages.pricingNotIncluded} </span>}
                  {feature.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {has(footnote) && (
        <p
          data-slot="pricing-card-footnote"
          className={cn("mt-auto text-meta text-muted-foreground", classNames?.footnote)}
        >
          {footnote}
        </p>
      )}
    </article>
  );
}
