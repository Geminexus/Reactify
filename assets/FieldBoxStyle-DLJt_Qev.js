var e={id:`FieldBoxStyle`,name:`FieldBoxStyle`,kind:`interface`,import:`@geminexus/reactify`,description:`Aparência da moldura dos campos de texto (vocabulário do kit). Os campos de
marcar (checkbox, switch, radio) e o slider não têm moldura e não a aceitam.`,definition:`interface FieldBoxStyle {
  /**
   * Estilo da moldura: \`outlined\` tem o fio em volta; \`filled\`, fundo tingido
   * e o fio só embaixo.
   *
   * @default "outlined"
   */
  variant?: FieldVariant;
  /**
   * Altura da moldura; \`default\` é 44px no celular e 36px a partir de \`md\`. Sem
   * a prop nem padrão (\`KitDefaults\`, chave \`Field\`), segue o \`data-density\`
   * do ancestral (\`default\` sem nenhum).
   *
   * @default "default"
   */
  density?: KitDensity;
  /** Raio no lugar do raio do papel do campo (\`sm\`); no \`filled\`, só nos cantos de cima. */
  rounded?: KitRounded;
  /** Ícone antes do controle, dentro da moldura. Decorativo. */
  prependIcon?: ReactNode;
  /** Ícone depois do controle, dentro da moldura. Decorativo. */
  appendIcon?: ReactNode;
  /**
   * Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP",
   * um seletor de unidade). \`prependInner\` fica depois do \`prependIcon\`, antes
   * do controle; \`appendInner\` fica depois do controle (e do "Limpar"), antes
   * do \`appendIcon\`. Clicar num botão ou campo deles não move o foco para o
   * controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que
   * for interativo.
   */
  slots?: { prependInner?: ReactNode; appendInner?: ReactNode };
  /**
   * Carregando (opções, validação no servidor): um traço percorre a borda da
   * moldura e o controle fica \`aria-busy\`. O campo segue editável.
   */
  loading?: boolean;
}`,types:[`FieldVariant`,`KitDensity`,`KitRounded`],usedIn:[],usedByTypes:[`FieldConfig`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldBoxStyle`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido",light:`#66707B`,dark:`#8B949E`}],[{text:`   * e o fio só embaixo.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@default`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`},{text:`outlined`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`variant`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldVariant`,light:`#702C00`,dark:`#FFA657`,ref:`FieldVariant`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem",light:`#66707B`,dark:`#8B949E`}],[{text:"   * a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density`",light:`#66707B`,dark:`#8B949E`}],[{text:"   * do ancestral (`default` sem nenhum).",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@default`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`},{text:`default`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`rounded`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitRounded`,light:`#702C00`,dark:`#FFA657`,ref:`KitRounded`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone antes do controle, dentro da moldura. Decorativo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`prependIcon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone depois do controle, dentro da moldura. Decorativo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`appendIcon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP",`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes",light:`#66707B`,dark:`#8B949E`}],[{text:'   * do controle; `appendInner` fica depois do controle (e do "Limpar"), antes',light:`#66707B`,dark:`#8B949E`}],[{text:"   * do `appendIcon`. Clicar num botão ou campo deles não move o foco para o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * for interativo.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`slots`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` { `,light:`#0E1116`,dark:`#E6EDF3`},{text:`prependInner`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`; `,light:`#0E1116`,dark:`#E6EDF3`},{text:`appendInner`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:` };`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Carregando (opções, validação no servidor): um traço percorre a borda da`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * moldura e o controle fica `aria-busy`. O campo segue editável.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`loading`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};