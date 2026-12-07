var e={id:`SkeletonColumn`,name:`SkeletonColumn`,kind:`interface`,import:`@geminexus/reactify`,description:`Uma coluna do esqueleto de tabela, copiada da coluna real.`,definition:`interface SkeletonColumn {
  /** Cabeçalho; sem ele, o cabeçalho fica vazio (seleção, ações). */
  header?: ReactNode;
  /** Largura do traço no corpo (CSS, por exemplo \`"10rem"\`); a coluna cresce até ele. */
  width?: string;
  /**
   * Altura do traço quando a célula guarda um controle (o botão de ações, de
   * 36px: \`"2.25rem"\`). Sem ela, o traço tem a altura de uma linha de texto.
   */
  height?: string;
  /**
   * \`end\` encosta o traço à direita e o mantém igual em toda linha (número,
   * ações); \`start\`, o padrão, varia o comprimento por linha, como texto.
   */
  align?: "start" | "end";
  /**
   * A coluna fica do tamanho do traço, sem ganhar a sobra da largura da
   * tabela (seleção, ações), como as colunas de largura fixa da \`DataTable\`.
   */
  shrink?: boolean;
}`,types:[],usedIn:[{path:`Skeleton`,members:[`columns`]}],usedByTypes:[`SkeletonProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SkeletonColumn`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Cabeçalho; sem ele, o cabeçalho fica vazio (seleção, ações). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`header`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:'/** Largura do traço no corpo (CSS, por exemplo `"10rem"`); a coluna cresce até ele. */',light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`width`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Altura do traço quando a célula guarda um controle (o botão de ações, de`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * 36px: `"2.25rem"`). Sem ela, o traço tem a altura de uma linha de texto.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`height`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `end` encosta o traço à direita e o mantém igual em toda linha (número,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * ações); `start`, o padrão, varia o comprimento por linha, como texto.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`align`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"start"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"end"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * A coluna fica do tamanho do traço, sem ganhar a sobra da largura da`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * tabela (seleção, ações), como as colunas de largura fixa da `DataTable`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`shrink`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};