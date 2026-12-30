var e={id:`TourStep`,name:`TourStep`,kind:`interface`,import:`@geminexus/reactify`,description:`Um passo do passeio.`,definition:`interface TourStep {
  /** Chave estável do passo; sem ela, vale a posição. */
  id?: string;
  /**
   * O que o passo mostra: um seletor CSS (\`"#novo-pedido"\`), um \`ref\` ou uma
   * função que devolve o elemento. Sem alvo, o cartão fica no centro da tela
   * (a abertura e o fim do passeio). Alvo que não existe na tela é pulado, com
   * aviso em dev.
   */
  target?: TourTarget;
  /** O título do cartão; é o nome acessível do passo. */
  title: ReactNode;
  /** O texto do \`title\` quando ele é nó: é o que o leitor de tela anuncia. */
  textValue?: string;
  /** A frase que explica o que a pessoa vê. */
  description?: ReactNode;
  /** Conteúdo próprio entre o texto e os botões (uma imagem, um atalho). */
  content?: ReactNode;
  /** O lado do alvo em que o cartão fica; sem espaço, o kit troca de lado. Padrão: \`bottom\`. */
  placement?: TourPlacement;
  /**
   * Ações extras do passo, antes de Voltar e Próximo ("Ver um exemplo", "Abrir
   * a ajuda"), no formato das ações do kit.
   */
  actions?: ReadonlyArray<IdlessAction>;
  /**
   * Deixa clicar e digitar no alvo com o passeio aberto ("clique aqui para
   * criar o primeiro pedido"). Vence o \`interactive\` do \`Tour\`.
   */
  interactive?: boolean;
}`,types:[`IdlessAction`,`TourPlacement`,`TourTarget`],usedIn:[{path:`Tour`,members:[`steps`]}],usedByTypes:[`TourCardVars`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`TourStep`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Chave estável do passo; sem ela, vale a posição. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`id`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * O que o passo mostra: um seletor CSS (`"#novo-pedido"`), um `ref` ou uma',light:`#66707B`,dark:`#8B949E`}],[{text:`   * função que devolve o elemento. Sem alvo, o cartão fica no centro da tela`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * (a abertura e o fim do passeio). Alvo que não existe na tela é pulado, com`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * aviso em dev.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`target`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`TourTarget`,light:`#702C00`,dark:`#FFA657`,ref:`TourTarget`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** O título do cartão; é o nome acessível do passo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`title`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** O texto do `title` quando ele é nó: é o que o leitor de tela anuncia. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** A frase que explica o que a pessoa vê. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`description`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Conteúdo próprio entre o texto e os botões (uma imagem, um atalho). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`content`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** O lado do alvo em que o cartão fica; sem espaço, o kit troca de lado. Padrão: `bottom`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`placement`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`TourPlacement`,light:`#702C00`,dark:`#FFA657`,ref:`TourPlacement`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ações extras do passo, antes de Voltar e Próximo ("Ver um exemplo", "Abrir`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * a ajuda"), no formato das ações do kit.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`actions`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReadonlyArray`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`IdlessAction`,light:`#702C00`,dark:`#FFA657`,ref:`IdlessAction`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Deixa clicar e digitar no alvo com o passeio aberto ("clique aqui para`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * criar o primeiro pedido"). Vence o `interactive` do `Tour`.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`interactive`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};