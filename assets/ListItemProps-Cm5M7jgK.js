var e={id:`ListItemProps`,name:`ListItemProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface ListItemProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children" | "onClick">, KitCommonProps {
  /** A raiz: uma \`div\` solta, ou o \`li\` da linha dentro da \`List\`. */
  ref?: Ref<HTMLElement>;
  /**
   * Título do item, em UI; quebra linha inteiro, sem corte. Com \`title\`, o
   * item é montado por props (e os \`children\` são o conteúdo extra sob o
   * texto); sem ele, os \`children\` são as partes (\`ListItemTitle\`,
   * \`ListItemDescription\`…) e cada uma se posiciona sozinha na grade.
   */
  title?: ReactNode;
  /**
   * Texto de apoio na linha de baixo: começa na coluna do título e vai até a
   * borda direita. Quebra inteiro: nunca é cortado.
   */
  description?: ReactNode;
  /** Terceira linha: dados secundários (cliente, data, valor). */
  details?: ReactNode;
  /** Ícone antes do texto, alinhado à primeira linha do título. Decorativo. */
  icon?: ReactNode;
  /**
   * Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do
   * item. Não é escondida do leitor de tela: um texto \`sr-only\` dentro dela é
   * lido. Com \`media\`, o \`icon\` não aparece. Na forma por props, entra sem
   * placa nem tamanho; para controlá-los, componha com \`ListItemMedia\`.
   */
  media?: ReactNode;
  /**
   * Capa do item (\`ListItemCover\`): no cartão da grade da \`List\`, no topo, de
   * ponta a ponta; nas linhas e fora da \`List\`, a miniatura de 56px na casa
   * da mídia. Com \`media\`, a capa só aparece na grade.
   */
  cover?: ReactNode;
  /**
   * Dado curto na ponta (data, contagem, indicador), antes das ações. No
   * padrão, na linha do título, e nunca desce; com \`metaLayout="column"\`, em
   * coluna própria, ao lado do título e da descrição.
   */
  meta?: ReactNode;
  /**
   * Onde o \`meta\` fica. \`inline\` (o padrão): na linha do título, e a
   * descrição usa a linha de baixo inteira. \`column\`: numa coluna própria que
   * ocupa as linhas do título e da descrição; cada filho de bloco (\`div\`) do
   * \`meta\` é uma linha (o código e o pacote embaixo), e a descrição para
   * antes dela. Aceita padrão pelo \`KitDefaults\` (chave \`ListItem\`).
   */
  metaLayout?: ListItemMetaLayout;
  /**
   * Situação do registro, em geral um \`Chip\`. De \`sm\` do contêiner para cima
   * fica na ponta, na linha do título; abaixo, em linha própria sob o texto.
   */
  status?: ReactNode;
  /** Botões do item, na ponta direita. */
  actions?: ReactNode;
  /** Com \`title\`: conteúdo extra sob o texto. Sem \`title\`: as partes do item. */
  children?: ReactNode;
  /**
   * O nome do item quando o título não é texto. Com o título em nó e as
   * \`actions\` em config (\`ListItemActions\`), é o nome do menu; sem ele, avisa
   * em dev e o menu usa \`messages.moreActions\`.
   */
  textValue?: string;
  /**
   * Destino ao abrir o item: o título vira o link do \`linkRenderer\`, e o item
   * todo é a área de clique. Com \`onClick\` junto, vale o \`href\` (aviso em dev).
   */
  href?: string | undefined;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço
   * abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links
   * de dentro.
   */
  onClick?: (() => void) | undefined;
  /**
   * Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só
   * isso não basta como sinal: o pai soma um segundo (o fundo e o fio da
   * linha da List, o visto à direita da opção do Autocomplete). O item
   * só marca o estado (\`data-selected\`) para o estilo; na \`List\`, a linha leva
   * \`aria-current="true"\`.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, as ações inertes, e a mídia, o
   * título e as ações esmaecem. Com texto, ele é o motivo: aparece como linha
   * de apoio depois da descrição e é lido pelo leitor de tela. A descrição e
   * o \`meta\` ficam com o contraste normal. Na \`List\`, sem motivo nem
   * descrição, avisa em dev.
   */
  disabled?: boolean | string;
  /**
   * Respiro vertical. Solto, na escala de linha (4, 8 e 12px). Dentro de uma
   * \`List\` em linhas, na escala da célula (8, 12 e 16px), a mesma da
   * \`List.density\`, para o item não destoar dos irmãos; sem a prop nem padrão
   * (\`KitDefaults\`), herda a da lista. Fora dela, sem a prop nem padrão, segue
   * o \`data-density\` do ancestral (\`default\` sem nenhum). Aceita valor por
   * breakpoint (\`{ base: "compact", md: "default" }\`), resolvido por CSS; com
   * \`{ mobile: v }\`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /** Classes extras na raiz do item. */
  className?: string;
  /**
   * Classes por parte (\`listItemParts\`). A parte que não aparece não recebe
   * classe. Cada parte aceita texto ou função do estado (\`ListItemClassState\`):
   * \`{ title: ({ selected }) => (selected ? "text-primary" : undefined) }\`.
   */
  classNames?: ClassNames<ListItemPart, ListItemClassState>;
}`,types:[`ClassNames`,`KitCommonProps`,`KitDensity`,`ListItemClassState`,`ListItemMetaLayout`,`ListItemPart`,`Responsive`],usedIn:[],usedByTypes:[`AutocompleteFieldSlotProps`,`CommandPaletteSlotProps`,`SearchFieldSlotProps`,`SelectFieldSlotProps`,`TagsFieldSlotProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ListItemProps`,light:`#702C00`,dark:`#FFA657`}],[{text:`  `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`HTMLAttributes`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`HTMLElement`,light:`#702C00`,dark:`#FFA657`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"title"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"children"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"onClick"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** A raiz: uma `div` solta, ou o `li` da linha dentro da `List`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`ref`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Ref`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`HTMLElement`,light:`#702C00`,dark:`#FFA657`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Título do item, em UI; quebra linha inteiro, sem corte. Com `title`, o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * item é montado por props (e os `children` são o conteúdo extra sob o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * texto); sem ele, os `children` são as partes (`ListItemTitle`,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `ListItemDescription`…) e cada uma se posiciona sozinha na grade.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`title`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Texto de apoio na linha de baixo: começa na coluna do título e vai até a`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * borda direita. Quebra inteiro: nunca é cortado.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`description`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Terceira linha: dados secundários (cliente, data, valor). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`details`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone antes do texto, alinhado à primeira linha do título. Decorativo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é",light:`#66707B`,dark:`#8B949E`}],[{text:"   * lido. Com `media`, o `icon` não aparece. Na forma por props, entra sem",light:`#66707B`,dark:`#8B949E`}],[{text:"   * placa nem tamanho; para controlá-los, componha com `ListItemMedia`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`media`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Capa do item (`ListItemCover`): no cartão da grade da `List`, no topo, de",light:`#66707B`,dark:`#8B949E`}],[{text:"   * ponta a ponta; nas linhas e fora da `List`, a miniatura de 56px na casa",light:`#66707B`,dark:`#8B949E`}],[{text:"   * da mídia. Com `media`, a capa só aparece na grade.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`cover`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Dado curto na ponta (data, contagem, indicador), antes das ações. No`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * padrão, na linha do título, e nunca desce; com `metaLayout="column"`, em',light:`#66707B`,dark:`#8B949E`}],[{text:`   * coluna própria, ao lado do título e da descrição.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`meta`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Onde o `meta` fica. `inline` (o padrão): na linha do título, e a",light:`#66707B`,dark:`#8B949E`}],[{text:"   * descrição usa a linha de baixo inteira. `column`: numa coluna própria que",light:`#66707B`,dark:`#8B949E`}],[{text:"   * ocupa as linhas do título e da descrição; cada filho de bloco (`div`) do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `meta` é uma linha (o código e o pacote embaixo), e a descrição para",light:`#66707B`,dark:`#8B949E`}],[{text:"   * antes dela. Aceita padrão pelo `KitDefaults` (chave `ListItem`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`metaLayout`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ListItemMetaLayout`,light:`#702C00`,dark:`#FFA657`,ref:`ListItemMetaLayout`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Situação do registro, em geral um `Chip`. De `sm` do contêiner para cima",light:`#66707B`,dark:`#8B949E`}],[{text:`   * fica na ponta, na linha do título; abaixo, em linha própria sob o texto.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`status`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Botões do item, na ponta direita. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`actions`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Com `title`: conteúdo extra sob o texto. Sem `title`: as partes do item. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`children`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * O nome do item quando o título não é texto. Com o título em nó e as`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `actions` em config (`ListItemActions`), é o nome do menu; sem ele, avisa",light:`#66707B`,dark:`#8B949E`}],[{text:"   * em dev e o menu usa `messages.moreActions`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Destino ao abrir o item: o título vira o link do `linkRenderer`, e o item",light:`#66707B`,dark:`#8B949E`}],[{text:"   * todo é a área de clique. Com `onClick` junto, vale o `href` (aviso em dev).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * de dentro.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`onClick`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (() `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * isso não basta como sinal: o pai soma um segundo (o fundo e o fio da`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * linha da List, o visto à direita da opção do Autocomplete). O item`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * só marca o estado (`data-selected`) para o estilo; na `List`, a linha leva",light:`#66707B`,dark:`#8B949E`}],[{text:'   * `aria-current="true"`.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`selected`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Item indisponível: sem link nem clique, as ações inertes, e a mídia, o`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * título e as ações esmaecem. Com texto, ele é o motivo: aparece como linha`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * de apoio depois da descrição e é lido pelo leitor de tela. A descrição e`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * o `meta` ficam com o contraste normal. Na `List`, sem motivo nem",light:`#66707B`,dark:`#8B949E`}],[{text:`   * descrição, avisa em dev.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Respiro vertical. Solto, na escala de linha (4, 8 e 12px). Dentro de uma`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `List` em linhas, na escala da célula (8, 12 e 16px), a mesma da",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `List.density`, para o item não destoar dos irmãos; sem a prop nem padrão",light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`KitDefaults`), herda a da lista. Fora dela, sem a prop nem padrão, segue",light:`#66707B`,dark:`#8B949E`}],[{text:"   * o `data-density` do ancestral (`default` sem nenhum). Aceita valor por",light:`#66707B`,dark:`#8B949E`}],[{text:'   * breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com',light:`#66707B`,dark:`#8B949E`}],[{text:"   * `{ mobile: v }`, acima do celular volta ao padrão.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Classes extras na raiz do item. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`className`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Classes por parte (`listItemParts`). A parte que não aparece não recebe",light:`#66707B`,dark:`#8B949E`}],[{text:"   * classe. Cada parte aceita texto ou função do estado (`ListItemClassState`):",light:`#66707B`,dark:`#8B949E`}],[{text:'   * `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ListItemPart`,light:`#702C00`,dark:`#FFA657`,ref:`ListItemPart`},{text:`, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`ListItemClassState`,light:`#702C00`,dark:`#FFA657`,ref:`ListItemClassState`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};