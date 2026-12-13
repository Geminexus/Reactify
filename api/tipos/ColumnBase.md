# ColumnBase

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ColumnBase<R> {
  /** Chave estável da coluna; no modo cliente, também a chave do filtro que a filtra. */
  id: string;
  /**
   * O cabeçalho: texto ou nó (ícone, selo). O botão de ordenar e o indicador
   * de ordem seguem do kit em volta. Nó que não é texto pede `textValue`.
   *
   * @example
   * { id: "total", header: <><ReceiptIcon aria-hidden /> Total</>, textValue: "Total" }
   */
  header: ReactNode;
  /**
   * O texto do cabeçalho quando `header` é nó: o rótulo da coluna no cartão, o
   * menu "Colunas" e o nome do botão de ordenar. Sem ele (e com `header` que
   * não é texto), avisa em dev e usa o `id`.
   */
  textValue?: string;
  /**
   * Ajuda da coluna: um ícone de "?" ao lado do cabeçalho, com o texto num
   * tooltip (abre no mouse, no foco e no toque). No cartão do celular, ao
   * lado do rótulo.
   *
   * @example
   * { id: "margin", header: "Margem", type: "number", hint: "Preço menos o custo, sem impostos" }
   */
  hint?: ReactNode;
  /**
   * Classes do cabeçalho desta coluna (o `th`, também na barra do cartão). Soma
   * ao `classNames.headerCell`. O rótulo da coluna dentro do cartão é o
   * `::before` da célula: estilo pelo `cellClassName` (`table-card:before:`).
   */
  headerClassName?: string;
  /**
   * Classes das células desta coluna. Função para variar por linha. Soma ao
   * `classNames.cell`. No cartão, o rótulo da coluna (prioridade 2) é o
   * `::before` da célula e se estiliza pela mesma variante:
   * `table-card:before:text-primary`.
   *
   * @example
   * cellClassName: (invoice) => (invoice.overdue ? "text-destructive" : undefined)
   */
  cellClassName?: string | ((row: R) => string | undefined);
  /** Valor da célula; sem ele, `row[id]`. É o que ordena e filtra. */
  accessor?: (row: R) => unknown;
  /**
   * Peso no cartão do celular: `1` é o título, `2` aparece com rótulo, `3`
   * (o padrão) só aparece na tabela larga.
   */
  priority?: 1 | 2 | 3;
  /**
   * Esconde a coluna (cabeçalho, células e largura) abaixo deste breakpoint
   * da largura da própria tabela (o contêiner), na tabela larga e no cartão.
   * Serve à tabela sem cartão (`cardBelow={false}`), em que a `priority` não
   * esconde nada: `hideBelow: "md"` tira a coluna abaixo de 768px de tabela.
   *
   * @example
   * { id: "city", header: "Cidade", hideBelow: "lg" }
   */
  hideBelow?: "sm" | "md" | "lg" | "xl";
  /**
   * Ordena pelo cabeçalho (no cartão, um botão na barra acima da lista). No modo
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
   * No cartão (abaixo do `cardBelow`) não pesa.
   */
  width?: string;
  /**
   * Largura mínima da coluna na tabela larga: quando falta espaço, as colunas
   * sem mínimo truncam primeiro, e esta segura a largura até o fim. Esgotados os
   * mínimos, a tabela rola. Com `minWidth` em alguma coluna, o layout fixo vira
   * o automático do navegador, com o conteúdo neutro (`max-width: 0` nas
   * células): as colunas continuam sem mexer quando as linhas chegam, a sobra
   * vai para as colunas sem largura, e o mínimo vale por `min-width` no
   * cabeçalho. Sem `minWidth` em nenhuma coluna, nada muda. No cartão (abaixo
   * do `cardBelow`) não pesa.
   *
   * @example
   * // O título nunca abaixo de 16rem; o álbum cede até 8rem.
   * [{ id: "title", header: "Título", width: "auto", minWidth: "16rem" },
   *  { id: "album", header: "Álbum", width: "28%", minWidth: "8rem" }]
   */
  minWidth?: ColumnMinWidth;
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

Tipos do kit citados: [ColumnMinWidth](https://geminexus.github.io/Reactify/api/tipos/ColumnMinWidth.md).

## Citado pelos tipos

[ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ColumnBase.json](https://geminexus.github.io/Reactify/api/types/ColumnBase.json).
