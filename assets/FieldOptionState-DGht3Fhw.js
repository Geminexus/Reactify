var e={id:`FieldOptionState`,name:`FieldOptionState`,kind:`interface`,import:`@geminexus/reactify`,description:"Estado de uma opção para o `renderItem` (select, radio, checkbox e\nautocomplete).",definition:`interface FieldOptionState {
  /** A opção está no valor do campo. */
  selected: boolean;
  /**
   * Destaque do teclado ou do ponteiro (select e autocomplete): Enter a
   * escolhe. No radio e no checkbox, sempre \`false\`.
   */
  active: boolean;
  /** A opção não se escolhe (\`disabled\` da opção ou do campo). */
  disabled: boolean;
}`,types:[],usedIn:[],usedByTypes:[`FieldOptionRender`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldOptionState`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** A opção está no valor do campo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`selected`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Destaque do teclado ou do ponteiro (select e autocomplete): Enter a`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * escolhe. No radio e no checkbox, sempre `false`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`active`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** A opção não se escolhe (`disabled` da opção ou do campo). */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};