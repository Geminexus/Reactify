var e={id:`ChipGroupItem`,name:`ChipGroupItem`,kind:`interface`,import:`@geminexus/reactify`,description:"Um chip do `ChipGroup`: o valor, o rótulo, o ícone e o bloqueio.",definition:`interface ChipGroupItem {
  /** Valor que entra na lista do grupo quando o chip está marcado. Único no grupo. */
  value: string;
  /**
   * Rótulo do chip: texto ou nó (um selo ao lado do nome). Com nó, passe o
   * \`textValue\`, que vira o nome acessível.
   */
  label: ReactNode;
  /**
   * O texto do \`label\` quando ele é um nó: o nome acessível do chip. Sem ele,
   * o nome sai do conteúdo do nó e não há aviso em dev: o chip sempre mostra o
   * rótulo (ao contrário do \`ButtonToggle\` só ícone, onde o nome depende do texto).
   */
  textValue?: string;
  /** Ícone antes do rótulo (decorativo). */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (quantos itens o filtro tem), em número
   * tabular. Entra no nome acessível ("Pendentes 12").
   */
  count?: number;
  /**
   * Amostra de cor: um ponto na cor exata antes do rótulo (o sólido do tom,
   * ou a cor livre como veio), também no chip marcado. Decorativo: o rótulo
   * diz a cor.
   */
  color?: KitColor;
  /**
   * Bloqueia o chip. \`true\` o tira das setas. Texto não vazio é o motivo: o
   * chip segue nas setas e não tem \`aria-disabled\` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (\`unavailableReason\` das mensagens).
   */
  disabled?: boolean | string;
}`,types:[`KitColor`],usedIn:[{path:`ChipGroup`,members:[`items`,`itemProps`]}],usedByTypes:[`ChipGroupChipSlotVars`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ChipGroupItem`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Valor que entra na lista do grupo quando o chip está marcado. Único no grupo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`value`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Rótulo do chip: texto ou nó (um selo ao lado do nome). Com nó, passe o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `textValue`, que vira o nome acessível.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * O texto do `label` quando ele é um nó: o nome acessível do chip. Sem ele,",light:`#66707B`,dark:`#8B949E`}],[{text:`   * o nome sai do conteúdo do nó e não há aviso em dev: o chip sempre mostra o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * rótulo (ao contrário do `ButtonToggle` só ícone, onde o nome depende do texto).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone antes do rótulo (decorativo). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Contagem ao lado do rótulo (quantos itens o filtro tem), em número`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * tabular. Entra no nome acessível ("Pendentes 12").`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`count`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Amostra de cor: um ponto na cor exata antes do rótulo (o sólido do tom,`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * ou a cor livre como veio), também no chip marcado. Decorativo: o rótulo`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * diz a cor.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`color`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitColor`,light:`#702C00`,dark:`#FFA657`,ref:`KitColor`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Bloqueia o chip. `true` o tira das setas. Texto não vazio é o motivo: o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * chip segue nas setas e não tem `aria-disabled` (o grupo o pularia); o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};