import type { ComponentProps, ReactNode } from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import type { KitBreakpoint, Responsive } from "../../../lib/breakpoints";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";
import { cardBelowAttribute } from "../../data/data-table/card-below";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import { LoadingRegion } from "./loading-region";
import {
  Block,
  CardShape,
  FormShape,
  ListShape,
  MetricShape,
  TableShape,
  TextShape,
} from "./skeleton-shapes";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useHideFromDefaults } from "../../../lib/kit-defaults-context";
import { cn } from "../../../lib/utils";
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

// As props do `Skeleton` sem o que a peça já resolveu (`hide` e `animation`).
type SkeletonRest = DistributiveOmit<SkeletonProps, "hide" | "animation">;
type BlockRest = Extract<SkeletonRest, { preset?: undefined }>;
type PresetRest = Exclude<SkeletonRest, { preset?: undefined }>;

// O bloco simples, repetido `count` vezes.
function simpleBlocks(props: BlockRest, className: string | undefined, block: string | undefined) {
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

/** Um preset partido: o que vai à região que anuncia e a forma de dentro. */
interface PresetView {
  /** As props nativas, já sem as do preset: nada dele vaza para o DOM. */
  regionProps: Omit<ComponentProps<"div">, "children">;
  /** Atributos do kit que o app pode trocar (vêm antes das props nativas). */
  attrs?: { "data-card-below": ReturnType<typeof cardBelowAttribute> };
  shape: ReactNode;
}

// Cada preset tira as props dele e escolhe a forma; o resto segue para a região.
function presetView(
  props: PresetRest,
  {
    block,
    density,
    cardBelow,
  }: {
    block: string | undefined;
    density: Responsive<KitDensity> | undefined;
    cardBelow: Parameters<typeof cardBelowAttribute>[0];
  },
): PresetView {
  switch (props.preset) {
    case "text": {
      const {
        preset: _preset,
        lines = 3,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return {
        regionProps,
        shape: <TextShape lines={lines} block={block} />,
      };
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
      return {
        regionProps,
        attrs: { "data-card-below": cardBelowAttribute(cardBelow) },
        shape: <TableShape rows={rows} columns={columns} density={density} block={block} />,
      };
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
      return {
        regionProps,
        shape: <ListShape rows={rows} avatar={avatar} density={density} block={block} />,
      };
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
      return {
        regionProps,
        shape: <CardShape lines={lines} avatar={avatar} density={density} block={block} />,
      };
    }
    case "avatar": {
      const {
        preset: _preset,
        classNames: _cn,
        loading: _loading,
        children: _children,
        ...regionProps
      } = props;
      return {
        regionProps,
        shape: <Block className={cn("size-10 rounded-full", block)} />,
      };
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
      return {
        regionProps,
        shape: (
          <MetricShape
            delta={delta}
            sparkline={sparkline}
            size={size}
            layout={layout}
            block={block}
          />
        ),
      };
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
      return {
        regionProps,
        shape: <FormShape fields={fields} columns={columns} actions={actions} block={block} />,
      };
    }
  }
}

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
  if (props.preset === undefined) return simpleBlocks(props, className, block);
  const view = presetView(props, { block, density, cardBelow });
  return (
    <LoadingRegion
      data-slot="skeleton"
      data-preset={props.preset}
      {...view.attrs}
      {...view.regionProps}
      className={className}
    >
      {view.shape}
    </LoadingRegion>
  );
}
