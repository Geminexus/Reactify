import type { ListEndSlotVars, ListSlotProps } from "../list/list";
import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";

import type { ActionBarProps } from "../../actions/action-bar/action-bar";
import type { ActionConfig, ActionMenuProps } from "../../actions/action-menu/action-menu";
import type { ChipProps, ChipVariant } from "../../content/chip/chip";
import type { TruncatedTextProps } from "../../content/truncated-text/truncated-text";
import type { ProgressProps } from "../../feedback/progress/progress";
import type { QueryStateProps } from "../../feedback/query-state/query-state";
import type { PaginationProps } from "../../navigation/pagination/pagination";
import type { CollectionState } from "../../../lib/collection";
import type { Slots } from "../../../lib/customization";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import type { FilterFieldConfig, TableFiltersProps } from "../table-filters";
import type { ColumnConfig } from "./columns";
import type { TableTextSlots } from "./table-texts";

// Os tipos públicos da `DataTable` (estado, seleção, filtros, slots e
// subpeças). Saem pela raiz por `data-table.tsx`.

/**
 * Estado de uma tabela; é o que o app consumidor liga à URL, se quiser. É o
 * `CollectionState` do motor de dados: no modo cliente, a chave de
 * `filters` é o `id` da coluna que filtra.
 */
export type TableState = CollectionState;

/** O que as ações em lote recebem além dos ids. */
export interface BulkActionHelpers {
  /** Desmarca tudo (por exemplo, depois que a ação terminou). */
  clear: () => void;
}

/** Os ids marcados: internos (sem `selected`) ou do app (com `selected`). */
type SelectionIds =
  | {
      /**
       * Seleção controlada: o que aparece marcado. O kit só chama
       * `onSelectedChange` com os próximos ids; sem o app atualizar, nada
       * muda na tela. No `single`, mais de um id é erro (lança).
       */
      selected: readonly string[];
      onSelectedChange: (ids: string[]) => void;
    }
  | {
      selected?: undefined;
      /** Avisa os ids marcados a cada mudança (a seleção fica na tabela). */
      onSelectedChange?: (ids: string[]) => void;
    };

/**
 * A seleção de linhas da `DataTable`.
 *
 * Os ids marcados persistem ao trocar de página e de ordem, nos dois modos.
 * Trocar os filtros pela tabela poda: no modo `client`, ficam só os ids que
 * casam com os filtros novos (limpar o filtro depois não devolve os que
 * saíram); no `server`, que só conhece a página, a seleção se esvazia. O
 * texto filtrado fora do painel entra com uma pausa (debounce), e cada valor
 * que assenta poda: digitar e apagar perde o que não casou com o meio do
 * caminho.
 *
 * O que a barra conta e o que `bulkActions` recebe é o conjunto efetivo: no
 * `client`, os marcados que estão em `items` e passam nos filtros (inclusive
 * filtro trocado por fora, pela URL ou pelo voltar); no `server`, os
 * marcados, mesmo de outras páginas, e filtro trocado por fora também esvazia
 * a seleção (controlada: o kit chama `onSelectedChange([])`). No `server` a
 * tabela não sabe que uma linha foi apagada: a ação que apaga chama `helpers.clear()`.
 *
 * Na linha: com alguma linha marcada (ou sem `onItemClick` nem `itemHref`),
 * clicar nela marca ou desmarca; sem nenhuma marcada, o clique abre
 * (`onItemClick`, ou segue o `itemHref`).
 * Pelo teclado, a linha focada marca ou desmarca com Espaço e abre com Enter.
 * As linhas da página são uma parada de Tab só (a última focada; as setas,
 * Home e End andam entre elas), a caixa e o radio ficam fora do Tab, e cada
 * `<tr>` tem `aria-selected`. No cartão (abaixo do `cardBelow`), o cabeçalho
 * vira a barra acima da lista, e "Selecionar todas desta página" fica nela,
 * antes dos botões de ordenar. A linha marcada no `multiple`
 * ganha o fundo do `tonal` da primária e um fio à esquerda
 * (`--data-table-selected-rail`, 3px); no `single`, contorno da primária e
 * elevação leve. A barra de lote é uma ilha do tema oposto, presa embaixo
 * enquanto a tabela passa da tela: 12px acima do rodapé fixo (e da
 * `mobileNav`, no celular).
 *
 * @example
 * selection={{ bulkActions: (ids) => [{ id: "archive", label: "Arquivar", onSelect: () => archive(ids) }] }}
 */
export type DataTableSelection<R = unknown> = SelectionIds & {
  /** Os ids marcados de início, sem controlar (ignorado com `selected`). */
  defaultSelected?: readonly string[];
  /**
   * Quais linhas se marcam (padrão: todas). A linha travada tem a caixa (ou o
   * radio) desabilitada, o clique nela não marca, e o "Selecionar todas desta
   * página" e o "Selecionar os N" a deixam de fora. Um id travado que já
   * vem em `selected` ou `defaultSelected` continua marcado e vai ao lote; só
   * o "Limpar seleção" (ou o app) o tira.
   */
  isSelectable?: (item: R) => boolean;
  /**
   * Até onde vai o "Selecionar todas desta página" (padrão `"page"`). Com
   * `"filtered"`, depois de marcar a página inteira, o resumo do topo oferece
   * "Selecionar os N": marca todas as linhas que passam nos filtros e na
   * busca, de todas as páginas (só as que se marcam). Só no modo `client`: no
   * `server` a tabela não conhece as outras páginas, avisa no console e fica
   * na página.
   */
  strategy?: "page" | "filtered";
  /**
   * Com linha marcada, ou sem `onItemClick`, clicar na linha marca ou desmarca
   * em vez de chamar o `onItemClick` (padrão `true`). `false` deixa o clique
   * sempre abrir (sem `onItemClick`, o clique não faz nada); o Espaço continua
   * marcando.
   */
  selectOnRowClick?: boolean;
} & (
    | {
        /** Uma linha por vez: marcar outra troca; marcar a mesma desmarca. Sem barra de lote. */
        mode: "single";
        bulkActions?: never;
      }
    | {
        /** Várias linhas, com a barra de lote (o padrão). */
        mode?: "multiple";
        /** As ações da barra, com o conjunto efetivo de ids. */
        bulkActions: (ids: string[], helpers: BulkActionHelpers) => ActionConfig[];
      }
  );

// Sem distribuir: `R` nu distribuiria sobre `never`, e o `DataTableProps<never>`
// do `KitComponentDefaults.DataTable` viraria `never`.
export type ItemIdProp<R> = [R] extends [{ id: string | number }]
  ? {
      /** Id estável do item: chave do React e valor da seleção. Padrão: `String(item.id)`. */
      getItemId?: (item: R) => string;
    }
  : {
      /** Id estável do item: chave do React e valor da seleção (o item não tem `id`). */
      getItemId: (item: R) => string;
    };

/**
 * Um campo de filtro da `DataTable`: o `name` é a chave em `state.filters`.
 * Sem `filter`, a chave é o `id` de uma coluna e vale a regra do tipo dela
 * (filtro sem coluna é ignorado, com aviso em dev).
 *
 * Aqui `filter` é o filtro das linhas: no `autocomplete`, ele toma o lugar do
 * `filter` das opções do campo, que a tabela não aceita (o padrão do campo,
 * por trecho sem caixa nem acento, continua valendo).
 */
export type DataTableFilterField<R> = DistributiveOmit<FilterFieldConfig, "filter"> & {
  /**
   * Vence a regra padrão; com ele, a chave não precisa de coluna.
   *
   * @example
   * { type: "number", name: "below", label: "Estoque abaixo de", filter: (p, v) => p.stock < Number(v) }
   */
  filter?: (item: R, value: unknown) => boolean;
};

/**
 * A busca da `DataTable`: `true` liga com o padrão (procura nas colunas de
 * texto, sem caixa nem acento, por trecho). `keys` troca onde procura (o `id`
 * de uma coluna ou uma propriedade do item) e `match`, como casa (recebe o
 * texto e a busca crus).
 */
export type DataTableSearch =
  | boolean
  | {
      placeholder?: string;
      keys?: readonly string[];
      match?: (text: string, query: string) => boolean;
    };

/** O estado de uma linha para o `rowProps`. */
export interface DataTableRowState {
  /** A posição na página, a partir de 0. */
  index: number;
  selected: boolean;
  expanded: boolean;
}

/**
 * A coluna como o slot `headerCell` a recebe: o recorte sem o tipo da linha
 * (o mesmo slot serve a toda tabela, inclusive no `KitDefaults`).
 */
export type DataTableHeaderColumn = Pick<
  ColumnConfig<unknown>,
  "id" | "header" | "textValue" | "hint" | "type" | "priority"
>;

/** O que o slot `headerCell` recebe. */
export interface DataTableHeaderCellVars {
  column: DataTableHeaderColumn;
  /** O conteúdo padrão: o `header` da coluna (a `hint` fica do kit, ao lado). */
  children: ReactNode;
  /** A ordem atual por esta coluna. */
  sorted: false | "asc" | "desc";
}

/**
 * Os slots da `DataTable`: `summary` e `pageInfo` (os textos do topo e do
 * rodapé) e `headerCell`, o desenho de todo cabeçalho de coluna. O
 * `headerCell` recebe o conteúdo padrão (`children`, o `header`) e a coluna;
 * o botão de ordenar, o indicador de ordem e a `hint` seguem do kit em volta.
 * Aceita padrão pelo `KitDefaults.DataTable`.
 *
 * @example
 * slots={{ headerCell: ({ column, children }) => <>{icons[column.id]}{children}</> }}
 */
export type DataTableSlots = TableTextSlots &
  Slots<{
    headerCell: DataTableHeaderCellVars;
    /** O fim da rolagem infinita (`onEndReached`), como o `end` da `List`. */
    end: ListEndSlotVars;
  }>;

/**
 * As subpeças do kit que a `DataTable` desenha, para o `slotProps`. Somam ao
 * que a tabela passa por dentro e vencem os padrões da chave da subpeça.
 */
export interface DataTableSlotProps {
  /** A área do fim da rolagem infinita (a parte `end`), como o `slotProps.end` da `List`. */
  end: ListSlotProps["end"];
  /** A paginação do rodapé: `layout`, `siblings`, `boundaries`, `showEdges`, `density`, `rounded`, classes e `slots`. */
  pagination: Pick<
    PaginationProps,
    | "layout"
    | "siblings"
    | "boundaries"
    | "showEdges"
    | "density"
    | "rounded"
    | "className"
    | "classNames"
    | "slots"
  >;
  /** O menu de ações de cada linha (coluna `actions`): `rounded`, `className`, `classNames`. */
  actionMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
  /** As ações em lote (`ActionBar` da faixa): `variant`, classes e `slotProps`. */
  bulkBar: Pick<ActionBarProps, "variant" | "className" | "classNames" | "slotProps">;
  /** O selo das colunas `status` (`Chip`): `variant`, `density`, `className`, `classNames`. */
  statusChip: Pick<ChipProps, "density" | "className" | "classNames"> & {
    /** O estilo do selo (o padrão é `stamp`); `plain` não vale no chip estático. */
    variant?: Exclude<ChipVariant, "plain">;
  };
  /** O texto cortado das colunas de texto (`TruncatedText`): `lines`, `className`, `classNames`. */
  truncatedText: Pick<TruncatedTextProps, "lines" | "className" | "classNames">;
  /** Os filtros acima da tabela (`TableFilters`); somam ao `filterOptions`. */
  tableFilters: Pick<
    TableFiltersProps<FieldValues>,
    "collapse" | "fieldColumns" | "slots" | "slotProps" | "className" | "classNames"
  >;
  /** A barra de "atualizando" sob o cabeçalho (`Progress`): `color`, `className`, `classNames`. */
  progress: Pick<ProgressProps, "color" | "className" | "classNames">;
  /** O carregando, vazio e erro (`QueryState`): `skeleton`, `slots`, `error`, `errorMessage` e classes. */
  queryState: Pick<
    QueryStateProps<unknown>,
    "skeleton" | "slots" | "error" | "errorMessage" | "className" | "classNames"
  >;
}
