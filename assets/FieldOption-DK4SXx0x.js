var e={id:`FieldOption`,name:`FieldOption`,kind:`interface`,import:`@geminexus/reactify`,description:"Opção de select, radio, checkbox e autocomplete. O `value` é o que vai no\nformulário. `T` é o objeto da API de onde a opção saiu (`item`).",definition:`interface FieldOption<T = unknown> {
  value: FieldOptionValue;
  /**
   * Rótulo da opção; aceita nó (ícone, selo, ênfase). Quando não é texto, dê
   * o \`textValue\`: o select o usa no gatilho e na busca por letra, e o
   * autocomplete, no texto do campo e no filtro.
   */
  label: ReactNode;
  /**
   * O texto da opção quando o \`label\` é nó. Vira também o nome acessível da
   * opção: o que mais o nó desenha (um selo "novo") não entra no nome.
   */
  textValue?: string;
  /** Texto de apoio sob o rótulo da opção, em \`text-meta\`. */
  description?: ReactNode;
  /**
   * Ícone antes do rótulo, no desenho padrão dos quatro campos (decorativo:
   * \`aria-hidden\`). Com \`renderItem\`, quem desenha decide.
   */
  icon?: ReactNode;
  /**
   * Não se escolhe: a opção aparece esmaecida, com \`aria-disabled\`. Um texto
   * é o motivo, que aparece legível como a linha de apoio da opção (no lugar
   * da \`description\`) e é lido junto com o nome.
   */
  disabled?: boolean | string;
  /**
   * Cabeçalho do grupo na lista do \`select\`: as opções do mesmo grupo ficam
   * juntas num \`role="group"\` com esse nome, na ordem da primeira aparição.
   * Texto, ou nó com o texto (\`FieldOptionGroup\`). O radio e o autocomplete
   * não agrupam.
   */
  group?: string | FieldOptionGroup;
  /**
   * O objeto original da API, quando as \`options\` são lidas por
   * \`optionLabel\`/\`optionValue\`: o \`renderItem\` chega ao avatar e aos dados
   * dele. Vazio nas opções no formato do kit e nos textos.
   */
  item?: T;
}`,types:[`FieldOptionGroup`,`FieldOptionValue`],usedIn:[{path:`AutocompleteField`,members:[`filter`,`loadOptions`,`loadOption`]},{path:`CheckboxField`,members:[`options`]}],usedByTypes:[`AutocompleteSource`,`FieldOptionRender`,`FieldOptions`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldOption`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`T`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`unknown`,light:`#023B95`,dark:`#79C0FF`},{text:`> {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`value`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldOptionValue`,light:`#702C00`,dark:`#FFA657`,ref:`FieldOptionValue`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Rótulo da opção; aceita nó (ícone, selo, ênfase). Quando não é texto, dê`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * o `textValue`: o select o usa no gatilho e na busca por letra, e o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * autocomplete, no texto do campo e no filtro.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * O texto da opção quando o `label` é nó. Vira também o nome acessível da",light:`#66707B`,dark:`#8B949E`}],[{text:`   * opção: o que mais o nó desenha (um selo "novo") não entra no nome.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Texto de apoio sob o rótulo da opção, em `text-meta`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`description`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ícone antes do rótulo, no desenho padrão dos quatro campos (decorativo:`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `aria-hidden`). Com `renderItem`, quem desenha decide.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Não se escolhe: a opção aparece esmaecida, com `aria-disabled`. Um texto",light:`#66707B`,dark:`#8B949E`}],[{text:`   * é o motivo, que aparece legível como a linha de apoio da opção (no lugar`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * da `description`) e é lido junto com o nome.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Cabeçalho do grupo na lista do `select`: as opções do mesmo grupo ficam",light:`#66707B`,dark:`#8B949E`}],[{text:'   * juntas num `role="group"` com esse nome, na ordem da primeira aparição.',light:`#66707B`,dark:`#8B949E`}],[{text:"   * Texto, ou nó com o texto (`FieldOptionGroup`). O radio e o autocomplete",light:`#66707B`,dark:`#8B949E`}],[{text:`   * não agrupam.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`group`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldOptionGroup`,light:`#702C00`,dark:`#FFA657`,ref:`FieldOptionGroup`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * O objeto original da API, quando as `options` são lidas por",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `optionLabel`/`optionValue`: o `renderItem` chega ao avatar e aos dados",light:`#66707B`,dark:`#8B949E`}],[{text:`   * dele. Vazio nas opções no formato do kit e nos textos.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`item`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`T`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};