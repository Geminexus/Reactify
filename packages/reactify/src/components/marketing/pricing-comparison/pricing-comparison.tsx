import { Fragment, type ComponentPropsWithRef, type ReactNode } from "react";

import {
  hasContent,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { ButtonToggle } from "../../actions/button-toggle/button-toggle";
import { FeatureLabel, PlanHeader, ValueCell, planColumnClass } from "./pricing-comparison-parts";

/**
 * As partes do `PricingComparison` que aceitam classe em `classNames`:
 * `switch` (o seletor de plano das telas estreitas), `table`, `plan` (o
 * cabeçalho de cada coluna), `planName`, `badge` (o selo do destaque),
 * `price`, `planDescription`, `action` (o botão do plano), `group` (o título
 * de cada grupo de recursos), `feature` (o rótulo da linha), `hint` (o "?"
 * da explicação) e `cell` (o valor do recurso no plano). A raiz é o `className`.
 */
export const pricingComparisonParts = [
  "switch",
  "table",
  "plan",
  "planName",
  "badge",
  "price",
  "planDescription",
  "action",
  "group",
  "feature",
  "hint",
  "cell",
] as const;
export type PricingComparisonPart = (typeof pricingComparisonParts)[number];

/** Os atributos `data-*` estáveis do `PricingComparison`. */
export const pricingComparisonStates = [
  {
    part: "plan",
    attr: "data-selected",
    when: "O plano à vista quando só um cabe (abaixo de `md` do contêiner). Também nas células dele.",
  },
  {
    part: "plan",
    attr: "data-featured",
    when: "O plano em destaque (`featured`). Também nas células dele.",
  },
  {
    part: "cell",
    attr: "data-included",
    when: "O plano tem o recurso (`true`, texto ou nó); ausente no `false` e no valor que falta.",
  },
] as const satisfies readonly StateAttribute<PricingComparisonPart | "root">[];

/** Um plano: a coluna da tabela. */
export interface PricingComparisonPlan {
  /** A chave do plano: é ela que os `values` de cada recurso usam. */
  id: string;
  /** O nome do plano ("Essencial"). */
  name: string;
  /**
   * O preço: um número (na moeda do `KitProvider`; 0 mostra
   * `messages.pricingFree`) ou um texto próprio ("Sob consulta").
   */
  price?: number | ReactNode;
  /** O período do preço ("/mês"). Só com preço em número maior que 0. */
  period?: ReactNode | undefined;
  /** Para quem o plano serve, em uma frase. */
  description?: ReactNode | undefined;
  /** O botão do plano (um `Button` com `href`), como no `PricingCard`. */
  action?: ReactNode | undefined;
  /**
   * O plano recomendado: a coluna ganha fundo e o selo. `true` usa
   * `messages.pricingFeatured` ("Mais escolhido"); um texto troca o selo.
   */
  featured?: boolean | string | undefined;
}

/** Um recurso: a linha da tabela. */
export interface PricingComparisonFeature {
  /** A chave da linha. Sem ela, vale a posição. */
  id?: string | undefined;
  /** O recurso ("Conciliação de faturas"). */
  label: ReactNode;
  /** O texto do `label` quando ele é um nó: nomeia o botão da dica. */
  textValue?: string | undefined;
  /** A explicação do recurso, aberta pelo "?" no mouse, no foco e no toque. */
  hint?: ReactNode | undefined;
  /**
   * O valor em cada plano, pela chave do plano: `true` (tem), `false` (não
   * tem), um texto ("10 GB", "Ilimitado") ou um nó. Plano sem chave aqui
   * conta como `false`.
   */
  values?: Readonly<Record<string, ReactNode>> | undefined;
}

/** Um grupo de recursos, com título ("Pedidos", "Equipe", "Suporte"). */
export interface PricingComparisonGroup {
  /** A chave do grupo. Sem ela, vale a posição. */
  id?: string | undefined;
  /** O título do grupo. */
  label: ReactNode;
  /** Os recursos do grupo. */
  features: readonly PricingComparisonFeature[];
}

/** O que o slot `plan` recebe. */
export interface PricingComparisonPlanSlotVars {
  plan: PricingComparisonPlan;
  /** O plano é o que está à vista quando só um cabe. */
  selected: boolean;
}

/** O que o slot `cell` recebe. */
export interface PricingComparisonCellSlotVars {
  plan: PricingComparisonPlan;
  feature: PricingComparisonFeature;
  /** O valor do recurso no plano (`undefined` quando o plano não tem a chave). */
  value: ReactNode;
}

export interface PricingComparisonProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** O nome da tabela para o leitor de tela (a legenda): "Comparação dos planos". */
  label: string;
  /** Os planos, na ordem das colunas. */
  plans: readonly PricingComparisonPlan[];
  /** Os recursos sem grupo, antes dos `groups`. */
  features?: readonly PricingComparisonFeature[] | undefined;
  /** Os recursos em grupos com título. */
  groups?: readonly PricingComparisonGroup[] | undefined;
  /** O plano à vista quando só um cabe (controlado), pela chave. */
  plan?: string | undefined;
  /** O plano à vista no início (não controlado). Padrão: o em destaque, senão o primeiro. */
  defaultPlan?: string | undefined;
  /** Chamado quando a pessoa troca o plano à vista. */
  onPlanChange?: ((plan: string) => void) | undefined;
  /**
   * Prende o cabeçalho dos planos no topo ao rolar, abaixo da barra do app
   * (`--shell-sticky-top`). Padrão: `true`.
   */
  stickyHeader?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`pricingComparisonParts`). */
  classNames?: ClassNames<PricingComparisonPart> | undefined;
  /**
   * Conteúdo das partes: `plan` (o cabeçalho da coluna) recebe
   * `{ plan, selected }`; `cell` (o valor), `{ plan, feature, value }`. Os
   * dois recebem o padrão (`renderDefault`).
   */
  slots?:
    Slots<{ plan: PricingComparisonPlanSlotVars; cell: PricingComparisonCellSlotVars }> | undefined;
}

// A primeira coluna (os recursos) fica com o que sobra; cada plano, com uma fração igual.
const FEATURE_COLUMN = "w-[52%] @kit-md:w-[30%]";

/**
 * A comparação dos planos, linha a linha: os planos nas colunas e os
 * recursos nas linhas, em grupos, com sim e não, valor em texto e uma
 * explicação por recurso. Fica abaixo dos `PricingCard` numa página de
 * preços. É uma tabela de verdade para o leitor de tela.
 *
 * A partir de `md` do contêiner (768px) todas as colunas aparecem, com o
 * cabeçalho dos planos preso no topo; abaixo disso, um plano por vez, com um
 * seletor acima da tabela.
 *
 * @example
 * <PricingComparison
 *   label="Comparação dos planos"
 *   plans={[{ id: "essencial", name: "Essencial", price: 49 }, { id: "rede", name: "Rede", price: 349 }]}
 *   features={[{ label: "Lojas", values: { essencial: "1", rede: "Ilimitadas" } }]}
 * />
 */
export function PricingComparison(props: PricingComparisonProps) {
  const {
    label,
    plans,
    features,
    groups,
    plan: planProp,
    defaultPlan,
    onPlanChange,
    stickyHeader = true,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("PricingComparison", props);
  const { messages } = useKit();
  if (typeof label !== "string" || label === "") {
    warnOnce(
      'PricingComparison: sem `label`, a tabela não tem nome para o leitor de tela. Passe o que ela compara, como `label="Comparação dos planos"`.',
    );
  }
  const fallback =
    plans.find((entry) => entry.featured !== undefined && entry.featured !== false)?.id ??
    plans[0]?.id ??
    "";
  const [current, setCurrent] = useControllableState<string>({
    value: planProp,
    defaultValue: defaultPlan ?? fallback,
    onChange: onPlanChange,
    name: "PricingComparison.plan",
  });
  // Uma chave que não existe mais (o app trocou os planos) cai no padrão.
  const selectedId = plans.some((entry) => entry.id === current) ? current : fallback;
  const sections: PricingComparisonGroup[] = [
    ...(features !== undefined && features.length > 0 ? [{ label: null, features }] : []),
    ...(groups ?? []),
  ];

  return (
    <div
      {...rest}
      data-slot="pricing-comparison"
      className={cn("@container flex w-full min-w-0 flex-col gap-4", className)}
    >
      {plans.length > 1 && (
        // Com todas as colunas à vista, o seletor sai.
        <div
          data-slot="pricing-comparison-switch"
          className={cn("@kit-md:hidden", classNames?.switch)}
        >
          <ButtonToggle
            label={messages.pricingComparisonPlan}
            items={plans.map((entry) => ({ value: entry.id, label: entry.name }))}
            value={[selectedId]}
            onValueChange={(next) => next[0] !== undefined && setCurrent(next[0])}
            mandatory
            variant="tonal"
            block
          />
        </div>
      )}
      <table
        data-slot="pricing-comparison-table"
        className={cn(
          "w-full table-fixed border-separate border-spacing-0 text-start",
          classNames?.table,
        )}
      >
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className={cn(
                "border-b border-border bg-surface",
                FEATURE_COLUMN,
                stickyHeader && "sticky top-(--shell-sticky-top,0px) z-10",
              )}
            >
              <span className="sr-only">{messages.pricingComparisonFeature}</span>
            </th>
            {plans.map((entry) => (
              <PlanHeader
                key={entry.id}
                plan={entry}
                selected={entry.id === selectedId}
                sticky={stickyHeader}
                classNames={classNames}
                slot={slots?.plan}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {sections.map((section, sectionIndex) => (
            <Fragment key={section.id ?? sectionIndex}>
              {hasContent(section.label) && (
                <tr>
                  <th
                    scope="rowgroup"
                    data-slot="pricing-comparison-group"
                    className={cn(
                      "border-b border-border pt-6 pb-2 text-start text-label text-muted-foreground",
                      classNames?.group,
                    )}
                  >
                    {section.label}
                  </th>
                  {/* As células vazias levam o fundo da coluna em destaque até o grupo. */}
                  {plans.map((entry) => (
                    <td
                      key={entry.id}
                      aria-hidden
                      className={cn(
                        "border-b border-border",
                        planColumnClass(
                          entry.id === selectedId,
                          entry.featured !== undefined && entry.featured !== false,
                        ),
                      )}
                    />
                  ))}
                </tr>
              )}
              {section.features.map((feature, index) => (
                <tr key={feature.id ?? index}>
                  <FeatureLabel feature={feature} classNames={classNames} />
                  {plans.map((entry) => (
                    <ValueCell
                      key={entry.id}
                      plan={entry}
                      feature={feature}
                      selected={entry.id === selectedId}
                      classNames={classNames}
                      slot={slots?.cell}
                    />
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
