var e={id:`BreadcrumbConfig`,name:`BreadcrumbConfig`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface BreadcrumbConfig {
  /**
   * O texto do nível, ou um nó (ícone, selo, texto com destaque). Com um nó,
   * passe \`textValue\`: ele dá o nome acessível, a dica do texto cortado e o
   * item do menu do \`…\`.
   */
  label: ReactNode;
  /** O texto do \`label\` quando ele é um nó (nome acessível e dica do corte). */
  textValue?: string;
  /**
   * Link pronto. O último item é a página atual e ignora o \`href\`; um nível do
   * meio sem \`href\` (seção sem página própria) vira texto, sem link.
   */
  href?: string;
  /**
   * Ícone antes do rótulo (elemento de qualquer biblioteca). Fica
   * dentro do link (ou da página atual), com o rótulo, no mesmo alvo de
   * clique; é decorativo: o nome acessível continua o \`label\`.
   */
  icon?: ReactNode;
}`,types:[],usedIn:[{path:`Breadcrumbs`,members:[`items`,`slots`,`slots.level`,`slots.separator`]}],usedByTypes:[`BreadcrumbItemPropsFn`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`BreadcrumbConfig`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * O texto do nível, ou um nó (ícone, selo, texto com destaque). Com um nó,`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * passe `textValue`: ele dá o nome acessível, a dica do texto cortado e o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * item do menu do `…`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** O texto do `label` quando ele é um nó (nome acessível e dica do corte). */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Link pronto. O último item é a página atual e ignora o `href`; um nível do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * meio sem `href` (seção sem página própria) vira texto, sem link.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ícone antes do rótulo (elemento de qualquer biblioteca). Fica`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * dentro do link (ou da página atual), com o rótulo, no mesmo alvo de`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * clique; é decorativo: o nome acessível continua o `label`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};