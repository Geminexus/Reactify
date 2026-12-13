var e={id:`ColumnBase`,name:`ColumnBase`,kind:`interface`,internal:!0,description:``,definition:`interface ColumnBase<R> {
  /** Chave estável da coluna; no modo cliente, também a chave do filtro que a filtra. */
  id: string;
  /**
   * O cabeçalho: texto ou nó (ícone, selo). O botão de ordenar e o indicador
   * de ordem seguem do kit em volta. Nó que não é texto pede \`textValue\`.
   *
   * @example
   * { id: "total", header: <><ReceiptIcon aria-hidden /> Total</>, textValue: "Total" }
   */
  header: ReactNode;
  /**
   * O texto do cabeçalho quando \`header\` é nó: o rótulo da coluna no cartão, o
   * menu "Colunas" e o nome do botão de ordenar. Sem ele (e com \`header\` que
   * não é texto), avisa em dev e usa o \`id\`.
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
   * Classes do cabeçalho desta coluna (o \`th\`, também na barra do cartão). Soma
   * ao \`classNames.headerCell\`. O rótulo da coluna dentro do cartão é o
   * \`::before\` da célula: estilo pelo \`cellClassName\` (\`table-card:before:\`).
   */
  headerClassName?: string;
  /**
   * Classes das células desta coluna. Função para variar por linha. Soma ao
   * \`classNames.cell\`. No cartão, o rótulo da coluna (prioridade 2) é o
   * \`::before\` da célula e se estiliza pela mesma variante:
   * \`table-card:before:text-primary\`.
   *
   * @example
   * cellClassName: (invoice) => (invoice.overdue ? "text-destructive" : undefined)
   */
  cellClassName?: string | ((row: R) => string | undefined);
  /** Valor da célula; sem ele, \`row[id]\`. É o que ordena e filtra. */
  accessor?: (row: R) => unknown;
  /**
   * Peso no cartão do celular: \`1\` é o título, \`2\` aparece com rótulo, \`3\`
   * (o padrão) só aparece na tabela larga.
   */
  priority?: 1 | 2 | 3;
  /**
   * Esconde a coluna (cabeçalho, células e largura) abaixo deste breakpoint
   * da largura da própria tabela (o contêiner), na tabela larga e no cartão.
   * Serve à tabela sem cartão (\`cardBelow={false}\`), em que a \`priority\` não
   * esconde nada: \`hideBelow: "md"\` tira a coluna abaixo de 768px de tabela.
   *
   * @example
   * { id: "city", header: "Cidade", hideBelow: "lg" }
   */
  hideBelow?: "sm" | "md" | "lg" | "xl";
  /**
   * Ordena pelo cabeçalho (no cartão, um botão na barra acima da lista). No modo
   * \`client\`, o padrão é \`true\` em \`text\`, \`number\`, \`date\` e \`status\`, e em
   * \`custom\` com \`accessor\` ou \`sort\`; \`false\` em \`actions\`. No modo \`server\`,
   * o padrão é \`false\` em toda coluna: ligue só onde o backend ordena (a troca
   * chega em \`state.sort\`, e as linhas ficam na ordem recebida).
   */
  sortable?: boolean;
  /**
   * Comparador próprio das linhas, no modo \`client\`; vence a regra do tipo, e
   * a ordem decrescente o inverte.
   */
  sort?: (a: R, b: R) => number;
  /** Alinhamento da célula e do cabeçalho. Padrão: \`end\` em \`number\`, \`start\` no resto. */
  align?: "start" | "center" | "end";
  /**
   * Troca só o desenho da célula: a ordem, o filtro e a busca seguem o tipo
   * da coluna (e o \`accessor\`). Para coluna sem semântica de tipo, use
   * \`type: "custom"\`.
   */
  cell?: (row: R) => ReactNode;
  /**
   * Largura da coluna na tabela larga (CSS, como \`"12rem"\`), aplicada por
   * \`<colgroup>\` à tabela com dados e à da primeira carga. Com largura em
   * toda coluna de dados (a de ações já tem a sua), a tabela usa layout fixo:
   * as colunas não mudam quando as linhas chegam no lugar do esqueleto, e o
   * texto maior que a coluna corta (com tooltip). No layout fixo, \`width\`
   * funciona como peso mínimo e proporção, não como largura exata: a sobra do
   * quadro se reparte entre as colunas na proporção das larguras declaradas.
   * Sem \`width\` em alguma coluna, o layout é automático: as colunas se ajustam
   * ao conteúdo, e a troca do esqueleto pelas linhas pode mexer nas larguras.
   * No cartão (abaixo do \`cardBelow\`) não pesa.
   */
  width?: string;
  /**
   * Largura mínima da coluna na tabela larga: quando falta espaço, as colunas
   * sem mínimo truncam primeiro, e esta segura a largura até o fim. Esgotados os
   * mínimos, a tabela rola. Com \`minWidth\` em alguma coluna, o layout fixo vira
   * o automático do navegador, com o conteúdo neutro (\`max-width: 0\` nas
   * células): as colunas continuam sem mexer quando as linhas chegam, a sobra
   * vai para as colunas sem largura, e o mínimo vale por \`min-width\` no
   * cabeçalho. Sem \`minWidth\` em nenhuma coluna, nada muda. No cartão (abaixo
   * do \`cardBelow\`) não pesa.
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
   * \`header\` como rótulo. No cliente, recebe os itens filtrados de todas as
   * páginas (o que passa nos filtros e na busca). No servidor (\`mode:
   * "server"\`), só a página: o total do servidor chega pelo app (o mesmo
   * \`footer\` lendo um valor de fora, por exemplo). Numa coluna \`number\`, o
   * número devolvido sai no \`format\` (e nas \`fractionDigits\`) da coluna, como
   * as células; outro conteúdo vai como está.
   *
   * @example
   * { id: "amount", header: "Valor", type: "number", format: "currency",
   *   footer: (invoices) => invoices.reduce((sum, invoice) => sum + invoice.amount, 0) }
   */
  footer?: (items: readonly R[]) => ReactNode;
}`,types:[`ColumnMinWidth`],usedIn:[],usedByTypes:[`ColumnConfig`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ColumnBase`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`> {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Chave estável da coluna; no modo cliente, também a chave do filtro que a filtra. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`id`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * O cabeçalho: texto ou nó (ícone, selo). O botão de ordenar e o indicador`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * de ordem seguem do kit em volta. Nó que não é texto pede `textValue`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * { id: "total", header: <><ReceiptIcon aria-hidden /> Total</>, textValue: "Total" }`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`header`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * O texto do cabeçalho quando `header` é nó: o rótulo da coluna no cartão, o",light:`#66707B`,dark:`#8B949E`}],[{text:'   * menu "Colunas" e o nome do botão de ordenar. Sem ele (e com `header` que',light:`#66707B`,dark:`#8B949E`}],[{text:"   * não é texto), avisa em dev e usa o `id`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ajuda da coluna: um ícone de "?" ao lado do cabeçalho, com o texto num`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * tooltip (abre no mouse, no foco e no toque). No cartão do celular, ao`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * lado do rótulo.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * { id: "margin", header: "Margem", type: "number", hint: "Preço menos o custo, sem impostos" }`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`hint`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Classes do cabeçalho desta coluna (o `th`, também na barra do cartão). Soma",light:`#66707B`,dark:`#8B949E`}],[{text:"   * ao `classNames.headerCell`. O rótulo da coluna dentro do cartão é o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `::before` da célula: estilo pelo `cellClassName` (`table-card:before:`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`headerClassName`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Classes das células desta coluna. Função para variar por linha. Soma ao`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `classNames.cell`. No cartão, o rótulo da coluna (prioridade 2) é o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `::before` da célula e se estiliza pela mesma variante:",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `table-card:before:text-primary`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * cellClassName: (invoice) => (invoice.overdue ? "text-destructive" : undefined)`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`cellClassName`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` ((`,light:`#0E1116`,dark:`#E6EDF3`},{text:`row`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`);`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Valor da célula; sem ele, `row[id]`. É o que ordena e filtra. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`accessor`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`row`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`unknown`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Peso no cartão do celular: `1` é o título, `2` aparece com rótulo, `3`",light:`#66707B`,dark:`#8B949E`}],[{text:`   * (o padrão) só aparece na tabela larga.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`priority`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`1`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`2`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`3`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Esconde a coluna (cabeçalho, células e largura) abaixo deste breakpoint`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * da largura da própria tabela (o contêiner), na tabela larga e no cartão.`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Serve à tabela sem cartão (`cardBelow={false}`), em que a `priority` não",light:`#66707B`,dark:`#8B949E`}],[{text:'   * esconde nada: `hideBelow: "md"` tira a coluna abaixo de 768px de tabela.',light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * { id: "city", header: "Cidade", hideBelow: "lg" }`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`hideBelow`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"sm"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"md"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"lg"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"xl"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ordena pelo cabeçalho (no cartão, um botão na barra acima da lista). No modo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `client`, o padrão é `true` em `text`, `number`, `date` e `status`, e em",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `custom` com `accessor` ou `sort`; `false` em `actions`. No modo `server`,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * o padrão é `false` em toda coluna: ligue só onde o backend ordena (a troca",light:`#66707B`,dark:`#8B949E`}],[{text:"   * chega em `state.sort`, e as linhas ficam na ordem recebida).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`sortable`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Comparador próprio das linhas, no modo `client`; vence a regra do tipo, e",light:`#66707B`,dark:`#8B949E`}],[{text:`   * a ordem decrescente o inverte.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`sort`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`a`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`b`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Alinhamento da célula e do cabeçalho. Padrão: `end` em `number`, `start` no resto. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`align`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"start"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"center"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"end"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Troca só o desenho da célula: a ordem, o filtro e a busca seguem o tipo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * da coluna (e o `accessor`). Para coluna sem semântica de tipo, use",light:`#66707B`,dark:`#8B949E`}],[{text:'   * `type: "custom"`.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`cell`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`row`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Largura da coluna na tabela larga (CSS, como `"12rem"`), aplicada por',light:`#66707B`,dark:`#8B949E`}],[{text:"   * `<colgroup>` à tabela com dados e à da primeira carga. Com largura em",light:`#66707B`,dark:`#8B949E`}],[{text:`   * toda coluna de dados (a de ações já tem a sua), a tabela usa layout fixo:`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * as colunas não mudam quando as linhas chegam no lugar do esqueleto, e o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * texto maior que a coluna corta (com tooltip). No layout fixo, `width`",light:`#66707B`,dark:`#8B949E`}],[{text:`   * funciona como peso mínimo e proporção, não como largura exata: a sobra do`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * quadro se reparte entre as colunas na proporção das larguras declaradas.`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Sem `width` em alguma coluna, o layout é automático: as colunas se ajustam",light:`#66707B`,dark:`#8B949E`}],[{text:`   * ao conteúdo, e a troca do esqueleto pelas linhas pode mexer nas larguras.`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * No cartão (abaixo do `cardBelow`) não pesa.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`width`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Largura mínima da coluna na tabela larga: quando falta espaço, as colunas`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * sem mínimo truncam primeiro, e esta segura a largura até o fim. Esgotados os`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * mínimos, a tabela rola. Com `minWidth` em alguma coluna, o layout fixo vira",light:`#66707B`,dark:`#8B949E`}],[{text:"   * o automático do navegador, com o conteúdo neutro (`max-width: 0` nas",light:`#66707B`,dark:`#8B949E`}],[{text:`   * células): as colunas continuam sem mexer quando as linhas chegam, a sobra`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * vai para as colunas sem largura, e o mínimo vale por `min-width` no",light:`#66707B`,dark:`#8B949E`}],[{text:"   * cabeçalho. Sem `minWidth` em nenhuma coluna, nada muda. No cartão (abaixo",light:`#66707B`,dark:`#8B949E`}],[{text:"   * do `cardBelow`) não pesa.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * // O título nunca abaixo de 16rem; o álbum cede até 8rem.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * [{ id: "title", header: "Título", width: "auto", minWidth: "16rem" },`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *  { id: "album", header: "Álbum", width: "28%", minWidth: "8rem" }]`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`minWidth`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ColumnMinWidth`,light:`#702C00`,dark:`#FFA657`,ref:`ColumnMinWidth`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Célula da linha de total, ao pé da coluna (com fio de 2px, em semibold);`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * no cartão do celular, uma linha do cartão "Totais" no fim da lista, com o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `header` como rótulo. No cliente, recebe os itens filtrados de todas as",light:`#66707B`,dark:`#8B949E`}],[{text:"   * páginas (o que passa nos filtros e na busca). No servidor (`mode:",light:`#66707B`,dark:`#8B949E`}],[{text:'   * "server"`), só a página: o total do servidor chega pelo app (o mesmo',light:`#66707B`,dark:`#8B949E`}],[{text:"   * `footer` lendo um valor de fora, por exemplo). Numa coluna `number`, o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * número devolvido sai no `format` (e nas `fractionDigits`) da coluna, como",light:`#66707B`,dark:`#8B949E`}],[{text:`   * as células; outro conteúdo vai como está.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * { id: "amount", header: "Valor", type: "number", format: "currency",`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *   footer: (invoices) => invoices.reduce((sum, invoice) => sum + invoice.amount, 0) }`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`footer`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`items`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`readonly`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`R`,light:`#702C00`,dark:`#FFA657`},{text:`[]) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};