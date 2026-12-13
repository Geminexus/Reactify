# DataTableSelection

A seleção de linhas da `DataTable`.

Os ids marcados persistem ao trocar de página e de ordem, nos dois modos.
Trocar os filtros pela tabela poda: no modo `client`, ficam só os ids que
casam com os filtros novos (limpar o filtro depois não devolve os que
saíram); no `server`, que só conhece a página, a seleção se esvazia. O
texto filtrado fora do painel entra com uma pausa (debounce), e cada valor
que assenta poda: digitar e apagar perde o que não casou com o meio do
caminho.

O que a barra conta e o que `bulkActions` recebe é o conjunto efetivo: no
`client`, os marcados que estão em `items` e passam nos filtros (inclusive
filtro trocado por fora, pela URL ou pelo voltar); no `server`, os
marcados, mesmo de outras páginas, e filtro trocado por fora também esvazia
a seleção (controlada: o kit chama `onSelectedChange([])`). No `server` a
tabela não sabe que uma linha foi apagada: a ação que apaga chama `helpers.clear()`.

Na linha: com alguma linha marcada (ou sem `onItemClick` nem `itemHref`),
clicar nela marca ou desmarca; sem nenhuma marcada, o clique abre
(`onItemClick`, ou segue o `itemHref`).
Pelo teclado, a linha focada marca ou desmarca com Espaço e abre com Enter.
As linhas da página são uma parada de Tab só (a última focada; as setas,
Home e End andam entre elas), a caixa e o radio ficam fora do Tab, e cada
`<tr>` tem `aria-selected`. No cartão (abaixo do `cardBelow`), o cabeçalho
vira a barra acima da lista, e "Selecionar todas desta página" fica nela,
antes dos botões de ordenar. A linha marcada no `multiple`
ganha o fundo do `tonal` da primária e um fio à esquerda
(`--data-table-selected-rail`, 3px); no `single`, contorno da primária e
elevação leve. A barra de lote é uma ilha do tema oposto, presa embaixo
enquanto a tabela passa da tela: 12px acima do rodapé fixo (e da
`mobileNav`, no celular).

```tsx
import type { DataTableSelection } from "@geminexus/reactify";
```

## Definição

```ts
type DataTableSelection<R = unknown> = SelectionIds & {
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
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [BulkActionHelpers](https://geminexus.github.io/Reactify/api/tipos/BulkActionHelpers.md), [SelectionIds](https://geminexus.github.io/Reactify/api/tipos/SelectionIds.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `selection`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DataTableSelection.json](https://geminexus.github.io/Reactify/api/types/DataTableSelection.json).
