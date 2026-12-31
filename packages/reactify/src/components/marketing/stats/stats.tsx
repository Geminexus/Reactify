import type { ComponentPropsWithRef, ReactNode } from "react";

import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import type { NumberFormat } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { CountUp } from "../../content/count-up/count-up";

/**
 * As partes do `Stats` que aceitam classe em `classNames`: `list` (a grade
 * dos números), `item` (cada número com o rótulo), `value`, `label` e
 * `description`. A raiz é o `className`.
 */
export const statsParts = ["list", "item", "value", "label", "description"] as const;
export type StatsPart = (typeof statsParts)[number];

/** Os atributos `data-*` estáveis do `Stats`. */
export const statsStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["plain", "tonal", "outlined"],
    when: "A superfície em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-align",
    values: ["start", "center"],
    when: "O alinhamento de cada número (`align`).",
  },
  {
    part: "root",
    attr: "data-columns",
    values: ["2", "3", "4"],
    when: "Quantos números cabem lado a lado no contêiner largo (`columns`).",
  },
] as const satisfies readonly StateAttribute<StatsPart | "root">[];

/** Um número da faixa: o valor, o que ele conta e, se preciso, uma frase. */
export interface StatsItem {
  /** Chave estável. Sem ela, vale a posição. */
  id?: string | undefined;
  /** O número. */
  value: number;
  /** O que o número conta ("pedidos entregues"). */
  label: ReactNode;
  /** Uma frase curta abaixo do rótulo ("nos últimos 12 meses"). */
  description?: ReactNode | undefined;
  /**
   * O formato do número (`integer`, `decimal`, `percent`, `currency`,
   * `duration`, `compact`), no `locale` e na `currency` do `KitProvider`.
   * Padrão: `"integer"`.
   */
  format?: NumberFormat | undefined;
  /** As casas fixas do `decimal` e do `percent`. */
  fractionDigits?: number | undefined;
  /** A moeda (código ISO 4217) do `format="currency"`, quando não é a do `KitProvider`. */
  currency?: string | undefined;
  /** O que vem antes do número, colado nele ("+", "~"). */
  prefix?: ReactNode;
  /** O que vem depois do número, colado nele ("+", "/mês"). */
  suffix?: ReactNode;
}

export interface StatsProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** Os números, na ordem em que aparecem. */
  items: readonly StatsItem[];
  /**
   * O nome da lista para o leitor de tela ("Números da loja"). Sem ele, a
   * lista não tem nome: ponha a faixa dentro de uma `Section` com título.
   */
  label?: string | undefined;
  /**
   * Quantos números ficam lado a lado no contêiner largo: 4 (padrão com
   * quatro ou mais itens) vira 2 por linha abaixo de 1024px de contêiner e 1
   * abaixo de 640px; 3 vira 1 abaixo de 768px; 2 vira 1 abaixo de 640px. Sem
   * ela, vale a quantidade de itens, entre 2 e 4.
   */
  columns?: 2 | 3 | 4 | undefined;
  /**
   * A superfície: `plain` (sem fundo, sobre a seção), `tonal` (fundo suave)
   * ou `outlined` (moldura e fundo de cartão). Padrão: `"plain"`.
   */
  variant?: "plain" | "tonal" | "outlined" | undefined;
  /** O fio entre os números. Padrão: `true`. */
  dividers?: boolean | undefined;
  /** Cada número encostado no começo ou centrado. Padrão: `"center"`. */
  align?: "start" | "center" | undefined;
  /** O tamanho do número. Padrão: `"md"`. */
  size?: "md" | "lg" | undefined;
  /**
   * `false` mostra os valores prontos, sem contar ao entrar na tela. No
   * movimento reduzido do sistema eles também aparecem prontos. Padrão: `true`.
   */
  animate?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`statsParts`). */
  classNames?: ClassNames<StatsPart> | undefined;
}

// As colunas pelo contêiner (a raiz): a faixa dentro de uma coluna estreita
// empilha, mesmo em tela larga.
const columnClasses = {
  2: "@kit-sm:grid-cols-2",
  3: "@kit-md:grid-cols-3",
  4: "@kit-sm:grid-cols-2 @kit-lg:grid-cols-4",
} as const;

const variantClasses = {
  plain: "",
  tonal: "rounded-xl bg-muted p-6 @kit-md:p-8",
  outlined: "rounded-xl border border-border bg-card p-6 text-card-foreground @kit-md:p-8",
} as const;

// O fio de cada item fica meio vão antes dele (ao lado e acima). A lista
// corta o que passa da borda dela: some o fio da primeira coluna e o da
// primeira linha, em qualquer quantidade de colunas, sem contar posições.
const dividerClasses = cn(
  "before:pointer-events-none before:absolute before:inset-y-0 before:-start-4 before:w-px before:bg-border",
  // O fio de cima começa um vão inteiro antes do item: a linha entre duas
  // fileiras sai contínua, e nada passa do fim da lista (só do começo, que ela corta).
  "after:pointer-events-none after:absolute after:-start-8 after:end-0 after:-top-4 after:h-px after:bg-border",
);

// O número é o destaque da faixa: o papel de cartaz (`display`) e, no `lg`,
// o do título de seção, que cresce com a largura do contêiner.
const valueClasses = {
  md: "text-display",
  lg: "text-section",
} as const;

/**
 * A faixa de números de uma página de apresentação: "12.480 pedidos
 * entregues", "98% no prazo", "4,9 de avaliação". Cada número conta até o
 * valor quando entra na tela (o `CountUp`), no formato e no idioma do
 * `KitProvider`, e a faixa se arruma pela largura do contêiner: lado a lado,
 * dois a dois ou empilhada.
 *
 * Para o leitor de tela é uma lista de pares (rótulo e valor), com o valor
 * final. Para o indicador de um painel, com variação, gráfico e carregando,
 * use a `Metric`.
 *
 * @example
 * <Stats
 *   items={[
 *     { value: 12480, label: "pedidos entregues" },
 *     { value: 0.98, format: "percent", label: "no prazo" },
 *   ]}
 * />
 */
export function Stats(props: StatsProps) {
  const {
    items,
    label,
    columns: columnsProp,
    variant = "plain",
    dividers = true,
    align = "center",
    size = "md",
    animate = true,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Stats", props);
  const columns = columnsProp ?? (Math.min(4, Math.max(2, items.length)) as 2 | 3 | 4);
  if (process.env.NODE_ENV !== "production" && items.length === 0) {
    console.error("Stats: `items` veio vazio e a faixa não mostra nada. Passe ao menos um número.");
  }
  const center = align === "center";
  return (
    <div
      {...rest}
      data-slot="stats"
      data-variant={variant}
      data-align={align}
      data-columns={columns}
      className={cn("@container w-full min-w-0", className)}
    >
      <div className={variantClasses[variant]}>
        <dl
          aria-label={label}
          data-slot="stats-list"
          className={cn(
            "m-0 grid grid-cols-1 gap-8",
            dividers && "overflow-clip",
            columnClasses[columns],
            classNames?.list,
          )}
        >
          {items.map((item, index) => (
            <div
              key={item.id ?? index}
              data-slot="stats-item"
              className={cn(
                "relative flex min-w-0 flex-col gap-1",
                center && "items-center text-center",
                dividers && dividerClasses,
                classNames?.item,
              )}
            >
              <dt
                data-slot="stats-label"
                className={cn("text-body text-pretty text-foreground", classNames?.label)}
              >
                {item.label}
              </dt>
              {/* O valor vem depois do rótulo na leitura (o par da lista) e
                  antes dele na tela. */}
              <dd
                data-slot="stats-value"
                className={cn(
                  "order-first m-0 max-w-full font-semibold text-foreground",
                  valueClasses[size],
                  classNames?.value,
                )}
              >
                <CountUp
                  value={item.value}
                  format={item.format}
                  fractionDigits={item.fractionDigits}
                  currency={item.currency}
                  prefix={item.prefix}
                  suffix={item.suffix}
                  animate={animate}
                />
              </dd>
              {hasContent(item.description) && (
                <dd
                  data-slot="stats-description"
                  className={cn(
                    "m-0 text-meta text-pretty text-muted-foreground",
                    classNames?.description,
                  )}
                >
                  {item.description}
                </dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
