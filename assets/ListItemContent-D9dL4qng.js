var e={id:`ListItemContent`,name:`ListItemContent`,kind:`interface`,import:`@geminexus/reactify`,description:"O que um item mostra; a tela converte o registro nisto no `render`.",definition:`interface ListItemContent {
  /** Chave estável do item. */
  id: string;
  /**
   * Título do item; quebra inteiro, sem corte. Aceita nó (selo, ícone): com
   * \`actions\`, passe também \`textValue\`, o nome do menu de ações.
   */
  title: ReactNode;
  /** O nome do item quando o \`title\` não é texto (o menu de ações, o aviso do desabilitado). */
  textValue?: string;
  /** Texto de apoio na linha de baixo, da coluna do título até a borda direita. */
  description?: ReactNode;
  /** Ícone, avatar ou miniatura (formas \`media\` e \`grid\`). */
  media?: ReactNode;
  /**
   * Capa do cartão na grade: no topo, de ponta a ponta, com o raio do cartão
   * menos o fio. Nas linhas (\`simple\`, \`media\`), sem \`media\`, vira a
   * miniatura na casa da mídia, no \`mediaSize\` (padrão \`lg\`, 56px). Com
   * \`layout\` por breakpoint (\`{ base: "media", md: "grid" }\`), o mesmo item
   * serve às duas formas. Em geral uma \`Image\` com \`aspect\` e \`alt=""\` (o
   * título já nomeia o item).
   *
   * @example
   * cover: <Image src={product.photo} alt="" aspect="square" />
   */
  cover?: ReactNode;
  /**
   * Tinge a placa da mídia com a via de um estado, para marcar um tipo de
   * registro (pedido, fatura…). É reforço: o ícone e o texto dizem o tipo;
   * a borda do item não muda.
   */
  accent?: ListAccent;
  /** Linha discreta com dados secundários (cliente, data, valor), sob a descrição. */
  details?: ReactNode;
  /**
   * Situação do registro: em geral um \`Chip\` (\`variant="stamp"\` na vitrine).
   * No contêiner largo fica ao lado das ações; abaixo de \`sm\` (640px de
   * contêiner), abaixo do texto.
   */
  status?: ReactNode;
  actions?: ReadonlyArray<ActionConfig>;
  /** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */
  href?: string | undefined;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado, como o link
   * (o item todo é a área de clique; Enter e Espaço no título abrem). Vence o
   * \`onItemClick\` da lista. Com \`href\` junto, vale o \`href\` (aviso em dev).
   */
  onClick?: (() => void) | undefined;
  /**
   * Item atual (o aberto ao lado, o escolhido): o fundo de destaque neutro
   * (\`accent\`), fio interno no raio do item, título no peso 600 e
   * \`aria-current="true"\` para o leitor de tela. Marcada (caixa de seleção,
   * várias, como na tabela) = \`muted\`; atual (\`aria-current\`, uma) =
   * \`accent\` + fio.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, e o menu de ações fica inerte
   * (desabilitado, fora do Tab). A mídia, o título e o menu esmaecem; o
   * carimbo (\`status\`) e a \`description\` ficam com o contraste normal. Com
   * texto (\`disabled="Sem estoque"\`), ele é o motivo, mostrado e lido; sem
   * texto, diga o motivo na \`description\` (sem ela, aviso em dev).
   */
  disabled?: boolean | string;
}`,types:[`ActionConfig`,`ListAccent`],usedIn:[{path:`List`,members:[`render`]}],usedByTypes:[],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ListItemContent`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Chave estável do item. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`id`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Título do item; quebra inteiro, sem corte. Aceita nó (selo, ícone): com`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `actions`, passe também `textValue`, o nome do menu de ações.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`title`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** O nome do item quando o `title` não é texto (o menu de ações, o aviso do desabilitado). */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Texto de apoio na linha de baixo, da coluna do título até a borda direita. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`description`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Ícone, avatar ou miniatura (formas `media` e `grid`). */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`media`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Capa do cartão na grade: no topo, de ponta a ponta, com o raio do cartão`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * menos o fio. Nas linhas (`simple`, `media`), sem `media`, vira a",light:`#66707B`,dark:`#8B949E`}],[{text:"   * miniatura na casa da mídia, no `mediaSize` (padrão `lg`, 56px). Com",light:`#66707B`,dark:`#8B949E`}],[{text:'   * `layout` por breakpoint (`{ base: "media", md: "grid" }`), o mesmo item',light:`#66707B`,dark:`#8B949E`}],[{text:'   * serve às duas formas. Em geral uma `Image` com `aspect` e `alt=""` (o',light:`#66707B`,dark:`#8B949E`}],[{text:`   * título já nomeia o item).`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * cover: <Image src={product.photo} alt="" aspect="square" />`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`cover`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Tinge a placa da mídia com a via de um estado, para marcar um tipo de`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * registro (pedido, fatura…). É reforço: o ícone e o texto dizem o tipo;`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * a borda do item não muda.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`accent`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ListAccent`,light:`#702C00`,dark:`#FFA657`,ref:`ListAccent`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Linha discreta com dados secundários (cliente, data, valor), sob a descrição. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`details`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Situação do registro: em geral um `Chip` (`variant="stamp"` na vitrine).',light:`#66707B`,dark:`#8B949E`}],[{text:"   * No contêiner largo fica ao lado das ações; abaixo de `sm` (640px de",light:`#66707B`,dark:`#8B949E`}],[{text:`   * contêiner), abaixo do texto.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`status`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`actions`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReadonlyArray`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ActionConfig`,light:`#702C00`,dark:`#FFA657`,ref:`ActionConfig`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Abre o item na mesma tela: o título vira um botão esticado, como o link`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * (o item todo é a área de clique; Enter e Espaço no título abrem). Vence o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `onItemClick` da lista. Com `href` junto, vale o `href` (aviso em dev).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`onClick`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (() `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Item atual (o aberto ao lado, o escolhido): o fundo de destaque neutro`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`accent`), fio interno no raio do item, título no peso 600 e",light:`#66707B`,dark:`#8B949E`}],[{text:'   * `aria-current="true"` para o leitor de tela. Marcada (caixa de seleção,',light:`#66707B`,dark:`#8B949E`}],[{text:"   * várias, como na tabela) = `muted`; atual (`aria-current`, uma) =",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `accent` + fio.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`selected`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Item indisponível: sem link nem clique, e o menu de ações fica inerte`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * (desabilitado, fora do Tab). A mídia, o título e o menu esmaecem; o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * carimbo (`status`) e a `description` ficam com o contraste normal. Com",light:`#66707B`,dark:`#8B949E`}],[{text:'   * texto (`disabled="Sem estoque"`), ele é o motivo, mostrado e lido; sem',light:`#66707B`,dark:`#8B949E`}],[{text:"   * texto, diga o motivo na `description` (sem ela, aviso em dev).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};