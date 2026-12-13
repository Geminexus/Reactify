var e={id:`MetricDelta`,name:`MetricDelta`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface MetricDelta {
  /** Diferença em relação ao período de comparação, no \`format\` da variação. */
  value: number;
  /** Período de comparação ("vs. semana anterior"). */
  label?: string;
  /**
   * Qual direção é boa. Tempo de atendimento e devoluções melhoram para baixo
   * (\`down\`); pedidos e receita, para cima (\`up\`). Sem ela, a variação fica
   * neutra.
   */
  goodWhen?: "up" | "down";
  /**
   * Formato da variação; padrão, o da métrica. Receita em \`currency\` com a
   * variação em \`percent\` (\`value: 0.12\` vira "+12%").
   */
  format?: NumberFormat;
  /**
   * Casas fixas da variação (\`decimal\` e \`percent\`). Padrão: as da métrica,
   * quando a variação usa o formato dela; com \`format\` próprio, as do formato.
   */
  fractionDigits?: number;
}`,types:[`NumberFormat`],usedIn:[{path:`Metric`,members:[`delta`]}],usedByTypes:[`MetricTrendSlotVars`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`MetricDelta`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Diferença em relação ao período de comparação, no `format` da variação. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`value`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Período de comparação ("vs. semana anterior"). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Qual direção é boa. Tempo de atendimento e devoluções melhoram para baixo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`down`); pedidos e receita, para cima (`up`). Sem ela, a variação fica",light:`#66707B`,dark:`#8B949E`}],[{text:`   * neutra.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`goodWhen`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"up"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"down"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Formato da variação; padrão, o da métrica. Receita em `currency` com a",light:`#66707B`,dark:`#8B949E`}],[{text:'   * variação em `percent` (`value: 0.12` vira "+12%").',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`format`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`NumberFormat`,light:`#702C00`,dark:`#FFA657`,ref:`NumberFormat`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Casas fixas da variação (`decimal` e `percent`). Padrão: as da métrica,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * quando a variação usa o formato dela; com `format` próprio, as do formato.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`fractionDigits`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};