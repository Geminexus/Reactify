import type { ReactNode } from "react";

import { hasContent, renderSlot, type ClassNames, type Slot } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Tooltip } from "../../overlay/tooltip/tooltip";
import { usePricingAmount } from "../pricing-card/pricing-price";
import type {
  PricingComparisonCellSlotVars,
  PricingComparisonFeature,
  PricingComparisonPart,
  PricingComparisonPlan,
  PricingComparisonPlanSlotVars,
} from "./pricing-comparison";

// As células da `PricingComparison`: o cabeçalho de cada plano, o rótulo do
// recurso (com a dica) e o valor do recurso em cada plano. Interno.

type Parts = ClassNames<PricingComparisonPart> | undefined;

/**
 * A coluna de um plano: abaixo de `md` do contêiner só a do plano escolhido
 * aparece; a partir dele, todas. O plano em destaque tinge a coluna inteira
 * com um fundo opaco (o cabeçalho preso não deixa ver as linhas por trás).
 */
export function planColumnClass(selected: boolean, featured: boolean): string {
  return cn(
    selected ? "table-cell" : "hidden @kit-md:table-cell",
    featured && "bg-[color-mix(in_oklab,var(--primary)_7%,var(--color-surface))]",
  );
}

interface PlanHeaderProps {
  plan: PricingComparisonPlan;
  selected: boolean;
  sticky: boolean;
  classNames: Parts;
  slot: Slot<PricingComparisonPlanSlotVars> | undefined;
}

/** O cabeçalho da coluna: nome, selo do destaque, preço, descrição e o botão do plano. */
export function PlanHeader({ plan, selected, sticky, classNames, slot }: PlanHeaderProps) {
  const { messages } = useKit();
  const pricing = usePricingAmount();
  const featured = plan.featured !== undefined && plan.featured !== false;
  const badge = plan.featured === true ? messages.pricingFeatured : plan.featured;
  const numeric = typeof plan.price === "number";
  return (
    <th
      scope="col"
      data-slot="pricing-comparison-plan"
      data-plan={plan.id}
      data-selected={selected ? "" : undefined}
      data-featured={featured ? "" : undefined}
      className={cn(
        "border-b border-border bg-surface px-3 py-4 text-start align-top font-normal",
        // O fio do destaque marca o topo da coluna.
        featured && "border-t-2 border-t-primary",
        sticky && "sticky top-(--shell-sticky-top,0px) z-10",
        planColumnClass(selected, featured),
        classNames?.plan,
      )}
    >
      {renderSlot(slot, { plan, selected }, () => (
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              data-slot="pricing-comparison-plan-name"
              className={cn("text-title text-foreground", classNames?.planName)}
            >
              {plan.name}
            </span>
            {typeof badge === "string" && badge !== "" && (
              <span
                data-slot="pricing-comparison-badge"
                className={cn(
                  "rounded-full bg-primary px-2.5 py-0.5 text-label text-primary-foreground",
                  classNames?.badge,
                )}
              >
                {badge}
              </span>
            )}
          </div>
          {hasContent(plan.price) && (
            <span
              data-slot="pricing-comparison-price"
              className={cn(
                "flex flex-wrap items-baseline gap-x-1.5 text-heading text-foreground tabular-nums",
                classNames?.price,
              )}
            >
              {pricing.amount(plan.price)}
              {numeric && (plan.price as number) > 0 && hasContent(plan.period) && (
                <span className="text-meta font-normal text-muted-foreground">{plan.period}</span>
              )}
            </span>
          )}
          {hasContent(plan.description) && (
            <span
              data-slot="pricing-comparison-plan-description"
              className={cn(
                "text-meta text-pretty text-muted-foreground",
                classNames?.planDescription,
              )}
            >
              {plan.description}
            </span>
          )}
          {hasContent(plan.action) && (
            <div
              data-slot="pricing-comparison-action"
              className={cn("mt-1 flex flex-col", classNames?.action)}
            >
              {plan.action}
            </div>
          )}
        </div>
      ))}
    </th>
  );
}

/** O texto do rótulo do recurso, para o nome do botão da dica. */
function labelText(feature: PricingComparisonFeature): string {
  if (feature.textValue !== undefined) return feature.textValue;
  return typeof feature.label === "string" ? feature.label : "";
}

interface FeatureLabelProps {
  feature: PricingComparisonFeature;
  classNames: Parts;
}

/** O cabeçalho da linha: o recurso e, com `hint`, o "?" que abre a explicação. */
export function FeatureLabel({ feature, classNames }: FeatureLabelProps) {
  const { messages } = useKit();
  return (
    <th
      scope="row"
      data-slot="pricing-comparison-feature"
      className={cn(
        "border-b border-border py-3 ps-0 pe-3 text-start align-middle text-body font-normal text-foreground",
        classNames?.feature,
      )}
    >
      {/* O "?" corre na linha do texto: o rótulo usa a largura toda da coluna. */}
      <span className="break-words">{feature.label}</span>
      {/* Espaço que não quebra: o "?" nunca fica sozinho na linha de baixo. */}
      {hasContent(feature.hint) && "\u00A0"}
      {hasContent(feature.hint) && (
        // A dica abre no mouse, no foco e no toque (`openOnClick`).
        <Tooltip content={feature.hint} openOnClick>
          <button
            type="button"
            data-slot="pricing-comparison-hint"
            aria-label={messages.columnHint(labelText(feature))}
            className={cn(
              // Alvo de 44px no toque, sem mudar o desenho.
              "relative inline-flex size-5 shrink-0 items-center justify-center rounded-full align-middle text-muted-foreground outline-none hover:text-foreground focus-visible:focus-outline after:absolute after:-inset-3 sm:after:-inset-1 [&_svg]:size-3.5",
              classNames?.hint,
            )}
          >
            <KitIcon name="hint" />
          </button>
        </Tooltip>
      )}
    </th>
  );
}

interface ValueCellProps {
  plan: PricingComparisonPlan;
  feature: PricingComparisonFeature;
  selected: boolean;
  classNames: Parts;
  slot: Slot<PricingComparisonCellSlotVars> | undefined;
}

/**
 * O valor do recurso num plano: `true` e `false` (ou ausente) viram o ícone
 * com o texto lido ("Incluído", "Não incluído"); texto e nó aparecem como vieram.
 */
export function ValueCell({ plan, feature, selected, classNames, slot }: ValueCellProps) {
  const { messages } = useKit();
  const value: ReactNode = feature.values?.[plan.id];
  const featured = plan.featured !== undefined && plan.featured !== false;
  const included = value === true;
  const missing = value === false || value === undefined || value === null;
  return (
    <td
      data-slot="pricing-comparison-cell"
      data-plan={plan.id}
      data-selected={selected ? "" : undefined}
      data-featured={featured ? "" : undefined}
      data-included={missing ? undefined : ""}
      className={cn(
        "border-b border-border px-3 py-3 align-middle text-body text-foreground tabular-nums",
        planColumnClass(selected, featured),
        classNames?.cell,
      )}
    >
      {renderSlot(slot, { plan, feature, value }, () =>
        included || missing ? (
          <>
            <KitIcon
              name={included ? "check" : "close"}
              className={cn(
                "size-4 [&_svg]:size-4",
                included ? "text-primary" : "text-muted-foreground",
              )}
            />
            {/* A cor e o ícone não são o único sinal. */}
            <span className="sr-only">
              {included
                ? messages.pricingComparisonIncluded
                : messages.pricingComparisonNotIncluded}
            </span>
          </>
        ) : (
          <span className="break-words">{value}</span>
        ),
      )}
    </td>
  );
}
