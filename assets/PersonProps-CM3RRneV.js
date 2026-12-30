var e={id:`PersonProps`,name:`PersonProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface PersonProps
  extends Omit<ComponentProps<"div">, "children" | "color">, KitCommonProps {
  /** Nome da pessoa, da conta ou da empresa: o texto principal e a fonte das iniciais. */
  name: string;
  /**
   * A linha de apoio sob o nome: e-mail, cargo, cidade. Texto longo corta
   * com reticências e abre inteiro na dica (\`TruncatedText\`); um nó (um link,
   * um \`Chip\`) só corta.
   */
  description?: ReactNode;
  /** URL da foto. Sem ela (ou se falhar), as iniciais do \`name\`. */
  src?: string;
  /**
   * O avatar no lugar do padrão (um ícone, o logo já pronto); \`false\` tira o
   * avatar e deixa só o texto.
   */
  avatar?: ReactNode | false;
  /**
   * Marca no canto do avatar (presença, contagem): um \`StatusDot\`, um
   * \`Badge\`. O estado vai em texto para o leitor de tela (o \`label\` do
   * \`StatusDot\`), não só na cor.
   *
   * @example
   * <Person name="Renata Souza" badge={<StatusDot color="success" label="Online" />} />
   */
  badge?: ReactNode;
  /** Tom do fundo das iniciais: um tom do kit ou uma cor livre. Padrão: \`"neutral"\`. */
  color?: KitColor;
  /**
   * \`sm\`: avatar de 32px, para célula de tabela e linha densa. \`md\` (padrão):
   * 40px. \`lg\`: 48px, para o topo de um painel. No \`layout="vertical"\`, o
   * avatar sobe um degrau (48, 64 e 96px).
   *
   * @default "md"
   */
  size?: PersonSize;
  /**
   * \`horizontal\` (padrão): avatar ao lado do texto. \`vertical\`: avatar em
   * cima e o texto centrado, para o cartão de perfil.
   *
   * @default "horizontal"
   */
  layout?: PersonLayout;
  /** O avatar no fim da linha, com o texto alinhado ao fim (a pessoa no canto de um cabeçalho). */
  reverse?: boolean;
  /**
   * Conteúdo no fim da linha, depois do texto: um \`Chip\` de papel, a data, um
   * ícone. No \`vertical\`, fica embaixo.
   */
  meta?: ReactNode;
  /**
   * Destino ao tocar (o perfil): a pessoa inteira vira um link só, pelo
   * \`linkRenderer\` do \`KitProvider\`, com o nome como nome do link.
   */
  href?: string;
  /** Carregando: o esqueleto com a mesma caixa (avatar e duas linhas), sem salto ao chegar. */
  loading?: boolean;
  /** Classes por parte (\`personParts\`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<PersonPart>;
  /** Props das subpeças (\`PersonSlotProps\`): o \`Avatar\` em \`avatar\`. */
  slotProps?: SlotProps<PersonSlotProps>;
  ref?: Ref<HTMLDivElement>;
}`,types:[`ClassNames`,`KitColor`,`KitCommonProps`,`PersonLayout`,`PersonPart`,`PersonSize`,`PersonSlotProps`,`SlotProps`],usedIn:[],usedByTypes:[`UserMenuSlotProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`PersonProps`,light:`#702C00`,dark:`#FFA657`}],[{text:`  `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentProps`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"div"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"children"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"color"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Nome da pessoa, da conta ou da empresa: o texto principal e a fonte das iniciais. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`name`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * A linha de apoio sob o nome: e-mail, cargo, cidade. Texto longo corta`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * com reticências e abre inteiro na dica (`TruncatedText`); um nó (um link,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * um `Chip`) só corta.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`description`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** URL da foto. Sem ela (ou se falhar), as iniciais do `name`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`src`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * O avatar no lugar do padrão (um ícone, o logo já pronto); `false` tira o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * avatar e deixa só o texto.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`avatar`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`false`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Marca no canto do avatar (presença, contagem): um `StatusDot`, um",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `Badge`. O estado vai em texto para o leitor de tela (o `label` do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `StatusDot`), não só na cor.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * <Person name="Renata Souza" badge={<StatusDot color="success" label="Online" />} />`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`badge`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:'/** Tom do fundo das iniciais: um tom do kit ou uma cor livre. Padrão: `"neutral"`. */',light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`color`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitColor`,light:`#702C00`,dark:`#FFA657`,ref:`KitColor`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `sm`: avatar de 32px, para célula de tabela e linha densa. `md` (padrão):",light:`#66707B`,dark:`#8B949E`}],[{text:'   * 40px. `lg`: 48px, para o topo de um painel. No `layout="vertical"`, o',light:`#66707B`,dark:`#8B949E`}],[{text:`   * avatar sobe um degrau (48, 64 e 96px).`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@default`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`},{text:`md`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`size`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`PersonSize`,light:`#702C00`,dark:`#FFA657`,ref:`PersonSize`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `horizontal` (padrão): avatar ao lado do texto. `vertical`: avatar em",light:`#66707B`,dark:`#8B949E`}],[{text:`   * cima e o texto centrado, para o cartão de perfil.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@default`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`},{text:`horizontal`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`layout`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`PersonLayout`,light:`#702C00`,dark:`#FFA657`,ref:`PersonLayout`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** O avatar no fim da linha, com o texto alinhado ao fim (a pessoa no canto de um cabeçalho). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`reverse`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Conteúdo no fim da linha, depois do texto: um `Chip` de papel, a data, um",light:`#66707B`,dark:`#8B949E`}],[{text:"   * ícone. No `vertical`, fica embaixo.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`meta`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Destino ao tocar (o perfil): a pessoa inteira vira um link só, pelo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `linkRenderer` do `KitProvider`, com o nome como nome do link.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Carregando: o esqueleto com a mesma caixa (avatar e duas linhas), sem salto ao chegar. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`loading`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Classes por parte (`personParts`); somam às do kit e às dos padrões. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PersonPart`,light:`#702C00`,dark:`#FFA657`,ref:`PersonPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Props das subpeças (`PersonSlotProps`): o `Avatar` em `avatar`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`slotProps`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`SlotProps`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PersonSlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`PersonSlotProps`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`ref`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Ref`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`HTMLDivElement`,light:`#702C00`,dark:`#FFA657`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};