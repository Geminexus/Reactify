var e={id:`ToasterProps`,name:`ToasterProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão:
   * \`bottom-right\`. Abaixo de 600px o toast ocupa a largura da tela e só o
   * lado de cima ou de baixo vale.
   *
   * @example position={{ base: "bottom-center", md: "top-center" }}
   */
  position?: Responsive<ToastPosition>;
  /**
   * Distância da borda livre da tela: o kit soma a casca (\`--shell-top\`,
   * \`--shell-bottom\`) e a área segura (\`--shell-left\`, \`--shell-right\`), então
   * o toast nunca fica sob a app bar nem sob a \`BottomNav\`. Número (px),
   * texto CSS ou um valor por lado. Padrão: 24px; abaixo de 600px, o
   * \`mobileOffset\` (padrão 16px).
   */
  offset?: SonnerToasterProps["offset"];
  /** Como \`offset\`, para telas abaixo de 600px. Padrão: 16px. */
  mobileOffset?: SonnerToasterProps["mobileOffset"];
  /**
   * Tempo na tela do toast com \`action\`, em ms: o maior entre este e o
   * \`duration\`. Padrão 8000. O \`duration\` da chamada sempre vence. Com mais de
   * um host montado vale o maior \`actionDuration\` entre eles; um valor menor
   * que o padrão de 8000 só vale se algum host o configurar.
   *
   * @example <KitProvider toaster={{ actionDuration: 10000 }}>
   */
  actionDuration?: number;
  /**
   * Onde fica o botão de ação do toast: \`"start"\` (padrão) no início, ou
   * \`"end"\` no fim da linha (à direita no LTR), abaixo da descrição. A opção
   * \`actionPlacement\` do \`toast(...)\` e a chave \`Toast\` dos padrões vencem este valor.
   *
   * @example <KitProvider toaster={{ actionPlacement: "end" }}>
   */
  actionPlacement?: "start" | "end";
}`,types:[`Responsive`,`ToastPosition`],usedIn:[{path:`KitProvider`,members:[`toaster`]}],usedByTypes:[`KitConfig`,`KitProviderProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ToasterProps`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`SonnerToasterProps`,light:`#702C00`,dark:`#FFA657`},{text:`, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"position"`,light:`#032563`,dark:`#A5D6FF`},{text:`> {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão:`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `bottom-right`. Abaixo de 600px o toast ocupa a largura da tela e só o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * lado de cima ou de baixo vale.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` position={{ base: "bottom-center", md: "top-center" }}`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`position`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ToastPosition`,light:`#702C00`,dark:`#FFA657`,ref:`ToastPosition`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Distância da borda livre da tela: o kit soma a casca (`--shell-top`,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `--shell-bottom`) e a área segura (`--shell-left`, `--shell-right`), então",light:`#66707B`,dark:`#8B949E`}],[{text:"   * o toast nunca fica sob a app bar nem sob a `BottomNav`. Número (px),",light:`#66707B`,dark:`#8B949E`}],[{text:`   * texto CSS ou um valor por lado. Padrão: 24px; abaixo de 600px, o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `mobileOffset` (padrão 16px).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`offset`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SonnerToasterProps`,light:`#702C00`,dark:`#FFA657`},{text:`[`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"offset"`,light:`#032563`,dark:`#A5D6FF`},{text:`];`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Como `offset`, para telas abaixo de 600px. Padrão: 16px. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`mobileOffset`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SonnerToasterProps`,light:`#702C00`,dark:`#FFA657`},{text:`[`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"mobileOffset"`,light:`#032563`,dark:`#A5D6FF`},{text:`];`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Tempo na tela do toast com `action`, em ms: o maior entre este e o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `duration`. Padrão 8000. O `duration` da chamada sempre vence. Com mais de",light:`#66707B`,dark:`#8B949E`}],[{text:"   * um host montado vale o maior `actionDuration` entre eles; um valor menor",light:`#66707B`,dark:`#8B949E`}],[{text:`   * que o padrão de 8000 só vale se algum host o configurar.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` <KitProvider toaster={{ actionDuration: 10000 }}>`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`actionDuration`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Onde fica o botão de ação do toast: `"start"` (padrão) no início, ou',light:`#66707B`,dark:`#8B949E`}],[{text:'   * `"end"` no fim da linha (à direita no LTR), abaixo da descrição. A opção',light:`#66707B`,dark:`#8B949E`}],[{text:"   * `actionPlacement` do `toast(...)` e a chave `Toast` dos padrões vencem este valor.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` <KitProvider toaster={{ actionPlacement: "end" }}>`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`actionPlacement`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"start"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"end"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};