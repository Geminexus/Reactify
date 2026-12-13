var e={id:`SearchItem`,name:`SearchItem`,kind:`interface`,import:`@geminexus/reactify`,description:"Uma sugestão do `search`. Rótulo em nó pede `textValue`.",definition:`interface SearchItem {
  /** Chave estável. */
  id: string;
  label: ReactNode;
  /**
   * O texto da sugestão: nome acessível, destaque do termo e o que vai ao
   * campo no preenchimento. Padrão: o \`label\`, se for texto.
   */
  textValue?: string;
  /** Linha de apoio sob o rótulo. */
  description?: ReactNode;
  /** Ícone, avatar ou capa à frente. */
  media?: ReactNode;
  /** A sugestão leva a outra página: o item vira o link do \`linkRenderer\`. */
  href?: string;
  /**
   * Grupo: os do mesmo \`group\` ficam juntos, com o nome, na ordem da primeira
   * aparição. Texto, ou nó com o texto (\`FieldOptionGroup\`).
   */
  group?: string | FieldOptionGroup;
  /** Não se escolhe; texto é o motivo, mostrado e lido junto do item. */
  disabled?: boolean | string;
}`,types:[`FieldOptionGroup`],usedIn:[{path:`SearchField`,members:[`render`]}],usedByTypes:[`FieldConfig`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SearchItem`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Chave estável. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`id`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * O texto da sugestão: nome acessível, destaque do termo e o que vai ao`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * campo no preenchimento. Padrão: o `label`, se for texto.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Linha de apoio sob o rótulo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`description`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone, avatar ou capa à frente. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`media`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** A sugestão leva a outra página: o item vira o link do `linkRenderer`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Grupo: os do mesmo `group` ficam juntos, com o nome, na ordem da primeira",light:`#66707B`,dark:`#8B949E`}],[{text:"   * aparição. Texto, ou nó com o texto (`FieldOptionGroup`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`group`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldOptionGroup`,light:`#702C00`,dark:`#FFA657`,ref:`FieldOptionGroup`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Não se escolhe; texto é o motivo, mostrado e lido junto do item. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};