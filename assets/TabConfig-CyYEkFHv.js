var e={id:`TabConfig`,name:`TabConfig`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface TabConfig {
  value: string;
  /**
   * Rótulo da aba. Aceita nó (um selo, um ícone ao lado do texto); com nó, passe
   * o \`textValue\`, que dá o nome acessível e entra na contagem ("Itens, 12").
   */
  label: ReactNode;
  /** O texto do \`label\` quando ele não é texto: nome acessível da aba. */
  textValue?: string;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (itens, faturas); número tabular. Entra no nome
   * acessível da aba ("Itens, 12").
   */
  count?: number;
  /**
   * Aba desabilitada. Com texto, é o motivo: a aba segue focável nas setas,
   * mostra o motivo numa dica (mouse, foco e toque), é descrita como
   * "Indisponível: <motivo>" e não troca no clique nem no Enter.
   */
  disabled?: boolean | string;
  /** Painel da aba. Sem ele, a tela mostra o conteúdo por conta própria. */
  content?: ReactNode;
  /**
   * Destino da aba: ela vira link, desenhado pelo \`linkRenderer\` do kit, e
   * mantém o papel de aba. Com \`currentPath\` no \`KitProvider\`, a aba cujo
   * \`href\` casa a rota fica ativa (a de \`href\` mais longo; ver \`exact\`).
   * Desabilitada, não navega.
   */
  href?: string;
  /** Só casa a rota igual ao \`href\`, não as páginas dentro dele (a aba "Resumo" de \`/pedidos/42\`). */
  exact?: boolean;
}`,types:[],usedIn:[{path:`Tabs`,members:[`tabs`,`slots`,`itemProps`,`slots.tab`]}],usedByTypes:[`TabsOwnProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`TabConfig`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`value`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Rótulo da aba. Aceita nó (um selo, um ícone ao lado do texto); com nó, passe`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * o `textValue`, que dá o nome acessível e entra na contagem ("Itens, 12").',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** O texto do `label` quando ele não é texto: nome acessível da aba. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Contagem ao lado do rótulo (itens, faturas); número tabular. Entra no nome`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * acessível da aba ("Itens, 12").`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`count`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Aba desabilitada. Com texto, é o motivo: a aba segue focável nas setas,`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * mostra o motivo numa dica (mouse, foco e toque), é descrita como`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * "Indisponível: <motivo>" e não troca no clique nem no Enter.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Painel da aba. Sem ele, a tela mostra o conteúdo por conta própria. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`content`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Destino da aba: ela vira link, desenhado pelo `linkRenderer` do kit, e",light:`#66707B`,dark:`#8B949E`}],[{text:"   * mantém o papel de aba. Com `currentPath` no `KitProvider`, a aba cujo",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `href` casa a rota fica ativa (a de `href` mais longo; ver `exact`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   * Desabilitada, não navega.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:'/** Só casa a rota igual ao `href`, não as páginas dentro dele (a aba "Resumo" de `/pedidos/42`). */',light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`exact`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};