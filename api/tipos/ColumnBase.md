# ColumnBase

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ColumnBase<R> {
  /** Chave estável da coluna; no modo cliente, também a chave do filtro que a filtra. */
  id: string;
  header: string;
  /** Valor da célula; sem ele, `row[id]`. É o que ordena e filtra. */
  accessor?: (row: R) => unknown;
  /**
   * Peso no cartão do celular: `1` é o título, `2` aparece com rótulo, `3`
   * (o padrão) só aparece na tabela larga.
   */
  priority?: 1 | 2 | 3;
  /**
   * Ordena pelo cabeçalho (e entra no seletor de ordem do cartão). No modo
   * `client`, o padrão é `true` em `text`, `number`, `date` e `status`, e em
   * `custom` com `accessor` ou `sort`; `false` em `actions`. No modo `server`,
   * o padrão é `false` em toda coluna: ligue só onde o backend ordena (a troca
   * chega em `state.sort`, e as linhas ficam na ordem recebida).
   */
  sortable?: boolean;
  /**
   * Comparador próprio das linhas, no modo `client`; vence a regra do tipo, e
   * a ordem decrescente o inverte.
   */
  sort?: (a: R, b: R) => number;
  /** Alinhamento da célula e do cabeçalho. Padrão: `end` em `number`, `start` no resto. */
  align?: "start" | "center" | "end";
  /**
   * Troca só o desenho da célula: a ordem, o filtro e a busca seguem o tipo
   * da coluna (e o `accessor`). Para coluna sem semântica de tipo, use
   * `type: "custom"`.
   */
  cell?: (row: R) => ReactNode;
  /**
   * Largura da coluna na tabela larga (CSS, como `"12rem"`), aplicada por
   * `<colgroup>` à tabela com dados e à da primeira carga. Com largura em
   * toda coluna de dados (a de ações já tem a sua), a tabela usa layout fixo:
   * as colunas não mudam quando as linhas chegam no lugar do esqueleto, e o
   * texto maior que a coluna corta (com tooltip). No layout fixo, `width`
   * funciona como peso mínimo e proporção, não como largura exata: a sobra do
   * quadro se reparte entre as colunas na proporção das larguras declaradas.
   * Sem `width` em alguma coluna, o layout é automático: as colunas se ajustam
   * ao conteúdo, e a troca do esqueleto pelas linhas pode mexer nas larguras.
   * No cartão (abaixo de `@2xl`) não pesa.
   */
  width?: string;
  /**
   * Célula da linha de total, ao pé da coluna (com fio de 2px, em semibold);
   * no cartão do celular, uma linha do cartão "Totais" no fim da lista, com o
   * `header` como rótulo. No cliente, recebe os itens filtrados de todas as
   * páginas (o que passa nos filtros e na busca). No servidor (`mode:
   * "server"`), só a página: o total do servidor chega pelo app (o mesmo
   * `footer` lendo um valor de fora, por exemplo). Numa coluna `number`, o
   * número devolvido sai no `format` (e nas `fractionDigits`) da coluna, como
   * as células; outro conteúdo vai como está.
   *
   * @example
   * { id: "amount", header: "Valor", type: "number", format: "currency",
   *   footer: (invoices) => invoices.reduce((sum, invoice) => sum + invoice.amount, 0) }
   */
  footer?: (items: readonly R[]) => ReactNode;
}
```

## Citado pelos tipos

[ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ColumnBase.json](https://geminexus.github.io/Reactify/api/types/ColumnBase.json).
