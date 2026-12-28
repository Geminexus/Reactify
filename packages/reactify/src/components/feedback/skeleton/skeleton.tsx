import type { ComponentProps, ReactNode } from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import type { KitBreakpoint, Responsive } from "../../../lib/breakpoints";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { listRowDensityTables } from "../../../lib/density-tables";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import { cardBelowAttribute } from "../../data/data-table/card-below";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { LoadingRegion } from "./loading-region";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useHideFromDefaults } from "../../../lib/kit-defaults-context";
import { cn } from "../../../lib/utils";
import { tableHeaderCellClass } from "../../../lib/table-header";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";

/** Uma coluna do esqueleto de tabela, copiada da coluna real. */
export interface SkeletonColumn {
  /** Cabeçalho; sem ele, o cabeçalho fica vazio (seleção, ações). */
  header?: ReactNode;
  /** Largura do traço no corpo (CSS, por exemplo `"10rem"`); a coluna cresce até ele. */
  width?: string;
  /**
   * Altura do traço quando a célula guarda um controle (o botão de ações, de
   * 36px: `"2.25rem"`). Sem ela, o traço tem a altura de uma linha de texto.
   */
  height?: string;
  /**
   * `end` encosta o traço à direita e o mantém igual em toda linha (número,
   * ações); `start`, o padrão, varia o comprimento por linha, como texto.
   */
  align?: "start" | "end";
  /**
   * A coluna fica do tamanho do traço, sem ganhar a sobra da largura da
   * tabela (seleção, ações), como as colunas de largura fixa da `DataTable`.
   */
  shrink?: boolean;
}

/** Props nativas de `div` vão para a região que anuncia (`aria-label` troca o "Carregando"). */
type PresetBase = Omit<ComponentProps<"div">, "children"> &
  KitCommonProps & {
    /** Classes por parte (`skeletonParts`); ver o `classNames` do bloco simples. */
    classNames?: ClassNames<SkeletonPart>;
    /**
     * `false` desenha só os `children`, sem a região que anuncia "Carregando";
     * `true` (padrão) desenha o preset no lugar deles. Com `children`, o
     * esqueleto vira o envoltório do conteúdo: `loading={query.isPending}`.
     */
    loading?: boolean;
    /** O conteúdo que o preset guarda o lugar; aparece quando `loading` é `false`. */
    children?: ReactNode;
    /**
     * Como as formas se movem: `pulse` (a opacidade vai e volta) ou `shimmer`
     * (um brilho atravessa cada forma). Aceita padrão pelo `KitDefaults`
     * (chave `Skeleton`). Padrão: `"pulse"`.
     */
    animation?: "pulse" | "shimmer";
  };

/** As partes do Skeleton que aceitam classe em `classNames`. */
export const skeletonParts = ["block"] as const;
export type SkeletonPart = (typeof skeletonParts)[number];

/** As props do Skeleton (presets `table`, `list` e `card`) que aceitam valor por breakpoint. */
export const skeletonResponsiveProps = ["density"] as const;

/** Os `data-*` de estado do Skeleton, para estilo por CSS. */
export const skeletonStates = [
  {
    part: "root",
    attr: "data-preset",
    values: ["text", "table", "list", "card", "avatar", "metric", "form"],
    when: "O preset em vigor (`preset`); o bloco simples não o tem.",
  },
  {
    part: "root",
    attr: "data-card-below",
    values: ["sm", "md", "lg", "xl", "none"],
    when: "Preset `table`: o corte do modo cartão (`cardBelow`; `none` com `false`), que a variante `table-card:` lê.",
  },
] as const satisfies readonly StateAttribute<SkeletonPart>[];

// Cada forma que pulsa dentro de um preset: a parte `block`. O bloco simples é a raiz.
function Block(props: ComponentProps<typeof SkeletonBlock>) {
  return <SkeletonBlock data-slot="skeleton-block" {...props} />;
}

/**
 * Sem `preset`, é o bloco simples: só a forma, decorativo, e quem o usa
 * anuncia o carregamento. Com `preset`, é o lugar inteiro de uma região que
 * carrega: anuncia "Carregando" (`role="status"`; um `aria-label` próprio,
 * como "Carregando clientes", troca o nome) e esconde as formas do leitor de
 * tela.
 */
export type SkeletonProps =
  | (ComponentProps<"div"> &
      KitCommonProps & {
        preset?: undefined;
        /**
         * Como o bloco se move enquanto carrega: `pulse` (a opacidade vai e
         * volta) ou `shimmer` (um brilho atravessa o bloco). Aceita padrão
         * pelo `KitDefaults` (chave `Skeleton`). Padrão: `"pulse"`.
         */
        animation?: "pulse" | "shimmer";
        /**
         * Quantos blocos iguais desenhar, um depois do outro, como irmãos (o
         * contêiner de fora dá o espaço entre eles): seis cartões de uma grade,
         * oito linhas de uma lista própria. Padrão: 1.
         */
        count?: number;
        /**
         * Classes por parte: `block` é cada forma que pulsa (as do preset e o
         * próprio bloco simples). `className` é a região (no bloco simples, o
         * próprio bloco).
         */
        classNames?: ClassNames<SkeletonPart>;
      })
  | (PresetBase & {
      /** Parágrafo: `lines` linhas, a última mais curta. */
      preset: "text";
      /** Quantidade de linhas do parágrafo. Padrão: 3. */
      lines?: number;
    })
  | (PresetBase & {
      /**
       * Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a
       * descrição das colunas reais (cabeçalho e largura). Abaixo do
       * `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a
       * `DataTable`. É contêiner de consulta: a largura vem do pai (num pai
       * que encolhe ao conteúdo, dê largura a ele).
       */
      preset: "table";
      /**
       * O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa
       * largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`;
       * aceita padrão pelo `KitDefaults` (chave `Skeleton`).
       */
      cardBelow?: KitBreakpoint | false;
      /** Linhas abaixo do cabeçalho. Padrão: 5. */
      rows?: number;
      /**
       * Quantidade de colunas ou a descrição das colunas reais (cabeçalho e
       * largura), para o esqueleto ter a forma da tabela. Padrão: 4.
       */
      columns?: number | readonly SkeletonColumn[];
      /**
       * Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a
       * altura da linha real; os cartões do contêiner estreito usam o mesmo
       * degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. */
      preset: "list";
      /** Quantidade de itens. Padrão: 4. */
      rows?: number;
      /** Círculo de avatar à esquerda de cada item. Padrão: `false`. */
      avatar?: boolean;
      /**
       * Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore.
       * Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Cartão: título (com avatar, se pedido) e `lines` linhas de texto. */
      preset: "card";
      /** Linhas de texto sob o título. Padrão: 3. */
      lines?: number;
      /** Círculo de avatar ao lado do título. Padrão: `false`. */
      avatar?: boolean;
      /**
       * Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore.
       * Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Avatar: o círculo de 40px. */
      preset: "avatar";
    })
  | (PresetBase & {
      /**
       * Métrica: o rótulo e o valor, na caixa da `Metric` real (as mesmas
       * linhas de texto), para o número chegar sem deslocar a grade. Liga a
       * variação e o gráfico que a métrica real mostra.
       */
      preset: "metric";
      /** Guarda o lugar do selo de variação (`delta` da `Metric`). Padrão: `false`. */
      delta?: boolean;
      /** Guarda o lugar do gráfico de tendência (`sparkline` da `Metric`). Padrão: `false`. */
      sparkline?: boolean;
      /** O tamanho do valor, o mesmo `size` da `Metric`. Padrão: `"md"`. */
      size?: "md" | "lg";
      /** A ordem visual, o mesmo `layout` da `Metric`. Padrão: `"label-first"`. */
      layout?: "label-first" | "value-first";
    })
  | (PresetBase & {
      /**
       * Formulário: `fields` pares de rótulo e campo, na grade do
       * `FormBuilder`, e a linha de ações no fim. O campo tem a altura do campo
       * real na densidade da subárvore.
       */
      preset: "form";
      /** Quantidade de campos. Padrão: 3. */
      fields?: number;
      /**
       * Campos por linha a partir de `md` (768px da tela ou, num escopo de
       * contêiner como a `Drawer`, dele); abaixo, um por linha, como a grade do
       * `FormBuilder`. Padrão: 1.
       */
      columns?: 1 | 2 | 3 | 4;
      /** Botões na linha de ações, à direita; `0` tira a linha. Padrão: 1. */
      actions?: number;
    });

/**
 * Lugar do conteúdo enquanto ele carrega. O bloco simples (sem `preset`) é
 * decorativo; os presets são o placeholder de uma região inteira e anunciam o
 * carregamento com `messages.loading` (ou o `aria-label` recebido).
 *
 * O `density` dos presets `table`, `list` e `card` aceita valor por breakpoint
 * (`{ base: "compact", md: "default" }`) e padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Skeleton`, ou a `global`). Sem prop nem padrão, os presets
 * `table`, `list` e `card` seguem a densidade da subárvore (`data-density` do
 * ancestral ou o `data-kit-density` do `<html>`; `default` sem nenhuma).
 *
 * Partes (`skeletonParts`): `block`, cada forma que pulsa. `className` é a
 * região; `className` e `classNames` somam aos dos padrões (chave `Skeleton`).
 * As props nativas de `div` e a `ref` chegam à raiz (a região que anuncia, ou o
 * próprio bloco); estados em `skeletonStates`. O `hide` esconde o esqueleto enquanto carrega; com `loading={false}`, o
 * preset devolve só os filhos, sem raiz, e o `hide` não vale (aviso em dev).
 */
export function Skeleton(allProps: SkeletonProps) {
  // O `hide` (da instância ou dos padrões) vira classe à parte e não segue
  // para o DOM: o aviso de `loading={false}` lê o resolvido.
  const { hide, animation: animationProp, ...props } = allProps;
  const hidden = useHideFromDefaults("Skeleton", hide);
  // Só `table`, `list` e `card` têm densidade; os demais ignoram o valor resolvido.
  const {
    density,
    cardBelow = "md",
    animation = "pulse",
    className: ownClassName,
    classNames,
  } = useKitDefaults(
    "Skeleton",
    {
      animation: animationProp,
      density: "density" in props ? props.density : undefined,
      cardBelow: "cardBelow" in props ? props.cardBelow : undefined,
      className: props.className,
      classNames: props.classNames,
      hide: false,
    },
    { density: SUBTREE_DENSITY },
  );
  // O brilho vale no próprio bloco (sem preset) ou em cada forma do preset, e
  // vence o pulso do primitivo.
  const shimmer =
    animation === "shimmer" &&
    (props.preset === undefined
      ? "motion-shimmer!"
      : "[&_[data-slot=skeleton-block]]:motion-shimmer!");
  const className = cn(ownClassName, shimmer, hidden) || undefined;
  const block = classNames?.block;
  if (props.preset !== undefined && props.loading === undefined && hasContent(props.children)) {
    warnOnce(
      "Skeleton: `preset` com `children` e sem `loading` desenha só o preset, e os filhos nunca aparecem. Passe `loading` (por exemplo `loading={query.isPending}`).",
    );
  }
  // Sem carregar, só o conteúdo: nenhuma região anuncia "Carregando" à toa. Não
  // há raiz para o `hide`: ele vale só enquanto carrega.
  if (props.preset !== undefined && props.loading === false) {
    if (hidden) {
      warnOnce(
        "Skeleton: `hide` com `loading={false}` não esconde os filhos (o esqueleto devolve só o conteúdo, sem raiz). Ponha o `hide` na peça do conteúdo.",
      );
    }
    return <>{props.children}</>;
  }
  switch (props.preset) {
    case undefined: {
      const { preset: _preset, classNames: _classNames, count = 1, ...blockProps } = props;
      const total = Number.isInteger(count) && count >= 1 ? count : 1;
      if (total !== count) {
        warnOnce(
          `Skeleton: \`count\` deve ser um inteiro a partir de 1 (recebeu ${String(count)}). Usando 1.`,
        );
      }
      if (total === 1) return <SkeletonBlock {...blockProps} className={cn(className, block)} />;
      // O `ref` e o `id` são de um elemento só: ficam no primeiro bloco.
      const { ref, id, ...repeated } = blockProps;
      return (
        <>
          {Array.from({ length: total }, (_, index) => (
            <SkeletonBlock
              key={index}
              {...repeated}
              {...(index === 0 && { ref, id })}
              className={cn(className, block)}
            />
          ))}
        </>
      );
    }
    case "text": {
      const {
        preset: _preset,
        lines = 3,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          {...regionProps}
          className={className}
        >
          <TextShape lines={lines} block={block} />
        </LoadingRegion>
      );
    }
    case "table": {
      const {
        preset: _preset,
        rows = 5,
        columns = 4,
        cardBelow: _cardBelow,
        density: _density,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          data-card-below={cardBelowAttribute(cardBelow)}
          {...regionProps}
          className={className}
        >
          <TableShape rows={rows} columns={columns} density={density} block={block} />
        </LoadingRegion>
      );
    }
    case "list": {
      const {
        preset: _preset,
        rows = 4,
        avatar = false,
        density: _density,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          {...regionProps}
          className={className}
        >
          <ListShape rows={rows} avatar={avatar} density={density} block={block} />
        </LoadingRegion>
      );
    }
    case "card": {
      const {
        preset: _preset,
        lines = 3,
        avatar = false,
        density: _density,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          {...regionProps}
          className={className}
        >
          <CardShape lines={lines} avatar={avatar} density={density} block={block} />
        </LoadingRegion>
      );
    }
    case "avatar": {
      const {
        preset: _preset,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          {...regionProps}
          className={className}
        >
          <Block className={cn("size-10 rounded-full", block)} />
        </LoadingRegion>
      );
    }
    case "metric": {
      const {
        preset: _preset,
        delta = false,
        sparkline = false,
        size = "md",
        layout = "label-first",
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          {...regionProps}
          className={className}
        >
          <MetricShape
            delta={delta}
            sparkline={sparkline}
            size={size}
            layout={layout}
            block={block}
          />
        </LoadingRegion>
      );
    }
    case "form": {
      const {
        preset: _preset,
        fields = 3,
        columns = 1,
        actions = 1,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return (
        <LoadingRegion
          data-slot="skeleton"
          data-preset={props.preset}
          {...regionProps}
          className={className}
        >
          <FormShape fields={fields} columns={columns} actions={actions} block={block} />
        </LoadingRegion>
      );
    }
  }
}

// Comprimentos que se alternam entre as linhas: o esqueleto lê como texto, não como grade.
const lineFactors = [1, 0.7, 0.85, 0.6, 0.9];

// `block` é a classe da parte `block` de cada forma que pulsa.
function TextShape({ lines, block }: { lines: number; block?: string }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }, (_, index) => (
        <Block
          key={index}
          className={cn("h-4", lines > 1 && index === lines - 1 ? "w-3/5" : "w-full", block)}
        />
      ))}
    </div>
  );
}

function ListShape({
  rows,
  avatar,
  density,
  block,
}: {
  rows: number;
  avatar: boolean;
  density: Responsive<KitDensity> | undefined;
  block?: string;
}) {
  // Na escala da célula, como as linhas da `List` (`listRowDensityTables`): a
  // classe define o `--density-row-padding-y` que as linhas leem; sem
  // densidade, aponta para a variável da lista, que segue a subárvore.
  const densityClass = useResponsiveClasses(
    density ?? "inherit",
    listRowDensityTables,
    "inherit",
    "Skeleton.density",
  );
  return (
    <div className={cn("flex flex-col gap-2", densityClass)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-start gap-3 rounded-xl py-(--density-row-padding-y)">
          {avatar && <Block className={cn("size-10 shrink-0 rounded-full", block)} />}
          {/* Cada traço fica na caixa da linha de texto do `ListItem` (título e descrição, com o vão de 2px). */}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex h-5 items-center">
              <Block
                className={cn("h-4", block)}
                style={{ width: `${40 * lineFactors[index % 5]}%` }}
              />
            </div>
            <div className="flex h-5 items-center">
              <Block
                className={cn("h-3.5", block)}
                style={{ width: `${80 * lineFactors[index % 5]}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CardShape({
  lines,
  avatar,
  density,
  block,
}: {
  lines: number;
  avatar: boolean;
  density: Responsive<KitDensity> | undefined;
  block?: string;
}) {
  const blockClass = useDensityClass(density, "block", "Skeleton.density");
  return (
    <div className={cn("flex flex-col gap-3 rounded-xl border border-border bg-card", blockClass)}>
      <div className="flex items-center gap-3">
        {avatar && <Block className={cn("size-10 shrink-0 rounded-full", block)} />}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Block className={cn("h-5 w-3/5", block)} />
          {avatar && <Block className={cn("h-3.5 w-2/5", block)} />}
        </div>
      </div>
      {lines > 0 && <TextShape lines={lines} block={block} />}
    </div>
  );
}

function TableShape({
  rows,
  columns,
  density,
  block,
}: {
  rows: number;
  columns: number | readonly SkeletonColumn[];
  density: Responsive<KitDensity> | undefined;
  block?: string;
}) {
  const rowClass = useDensityClass(density, "row", "Skeleton.density");
  const described: readonly SkeletonColumn[] =
    typeof columns === "number" ? Array.from({ length: columns }, () => ({})) : columns;
  return (
    <div className="@container">
      <table className="w-full border-collapse table-card:hidden">
        <thead>
          <tr className="border-b border-border">
            {described.map((column, index) => (
              <th
                key={index}
                scope="col"
                className={cn(
                  tableHeaderCellClass,
                  column.align === "end" && "text-right",
                  column.shrink && "w-px",
                )}
              >
                {column.header ?? (typeof columns === "number" && <HeaderBar block={block} />)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row} className="border-b border-border last:border-b-0">
              {described.map((column, index) => (
                <td key={index} className={cn("px-3", rowClass, column.shrink && "w-px")}>
                  <CellBar column={column} row={row} block={block} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {/* No contêiner estreito a tabela vira cartões: título e duas linhas. */}
      <div className="hidden flex-col gap-2 table-card:flex">
        {Array.from({ length: rows }, (_, row) => (
          <CardShape key={row} lines={2} avatar={false} density={density} block={block} />
        ))}
      </div>
    </div>
  );
}

/**
 * Traço de uma célula. A célula usa o respiro da escala `row` (o da célula de
 * controle da `DataTable`). O traço de texto fica numa caixa de 28px: a linha
 * de texto (20px) mais o degrau a mais que a célula de dados tem sobre a de
 * controle. Assim a linha mede o mesmo que a real nas três densidades: 36px do
 * botão mais o respiro, com coluna de ações; 20px mais o respiro maior, sem.
 */
function CellBar({ column, row, block }: { column: SkeletonColumn; row: number; block?: string }) {
  const end = column.align === "end" && "ml-auto";
  if (column.height) {
    return (
      <Block
        className={cn("max-w-full", end, block)}
        style={{ width: barWidth(column, row), height: column.height }}
      />
    );
  }
  return (
    <div className="flex h-7 items-center">
      <Block
        className={cn("h-4 max-w-full", end, block)}
        style={{ width: barWidth(column, row) }}
      />
    </div>
  );
}

/** Cabeçalho sem texto (preset por número): um traço curto no lugar do nome. */
function HeaderBar({ block }: { block?: string }) {
  return <Block className={cn("h-3 w-16", block)} />;
}

function barWidth(column: SkeletonColumn, row: number): string {
  const width = column.width ?? "100%";
  if (column.align === "end") return width;
  return `calc(${width} * ${lineFactors[row % lineFactors.length]})`;
}

// A caixa da `Metric`: rótulo (`text-meta`), valor (`text-heading` ou
// `text-display`), selo de variação e gráfico, com os mesmos vãos. Cada traço
// fica na caixa da linha de texto real (`h-lh` na família do texto).
function MetricShape({
  delta,
  sparkline,
  size,
  layout,
  block,
}: {
  delta: boolean;
  sparkline: boolean;
  size: "md" | "lg";
  layout: "label-first" | "value-first";
  block?: string;
}) {
  return (
    <div className={cn("flex gap-1", layout === "value-first" ? "flex-col-reverse" : "flex-col")}>
      <div className="flex h-lh items-center text-meta">
        <Block className={cn("h-3 w-24 max-w-full", block)} />
      </div>
      <div className="flex flex-col gap-1">
        <div
          className={cn("flex h-lh items-center", size === "lg" ? "text-display" : "text-heading")}
        >
          <Block className={cn("h-[0.8lh] w-28 max-w-full", block)} />
        </div>
        {/* O selo real tem 1px de respiro em cima e embaixo da linha. */}
        {delta && (
          <div className="flex h-lh items-center py-px text-meta box-content">
            <Block className={cn("h-full w-16 rounded-full", block)} />
          </div>
        )}
        {/* A altura do gráfico é fixa em px na `Metric`: não segue o tamanho da interface. */}
        {sparkline && (
          <Block className={cn("mt-1 w-full", block)} style={{ height: size === "lg" ? 44 : 32 }} />
        )}
      </div>
    </div>
  );
}

// Campos por linha a partir de `md`, como o `colSpan` do `FormBuilder`: da
// tela ou, num escopo de contêiner (`Drawer`, painel do `SplitLayout`), dele.
const formColumnClasses = {
  screen: { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" },
  container: {
    1: "",
    2: "@kit-md:grid-cols-2",
    3: "@kit-md:grid-cols-3",
    4: "@kit-md:grid-cols-4",
  },
} as const;

// Larguras do rótulo que se alternam: lê como rótulos diferentes, não como grade.
const labelWidths = ["w-24", "w-32", "w-20", "w-28"];

// A caixa do `FormBuilder`: `gap-6` entre os campos e as ações, `gap-x-4` na
// grade, o vão de 20px entre as linhas de campos e o de 8px entre o rótulo e
// o campo.
function FormShape({
  fields,
  columns,
  actions,
  block,
}: {
  fields: number;
  columns: 1 | 2 | 3 | 4;
  actions: number;
  block?: string;
}) {
  const scope = useResponsiveScope();
  return (
    <div className="flex flex-col gap-6">
      {fields > 0 && (
        <div className={cn("grid grid-cols-1 gap-x-4 gap-y-5", formColumnClasses[scope][columns])}>
          {Array.from({ length: fields }, (_, index) => (
            <div key={index} className="flex min-w-0 flex-col gap-2">
              <div className="flex h-lh items-center text-ui">
                <Block className={cn("h-3.5 max-w-full", labelWidths[index % 4], block)} />
              </div>
              <Block className={cn("h-(--density-field-height) w-full", block)} />
            </div>
          ))}
        </div>
      )}
      {actions > 0 && (
        <div className="flex flex-wrap justify-end gap-2">
          {Array.from({ length: actions }, (_, index) => (
            <Block key={index} className={cn("h-(--density-control-height) w-24", block)} />
          ))}
        </div>
      )}
    </div>
  );
}
