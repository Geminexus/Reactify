var e={id:`DialogControls`,name:`DialogControls`,kind:`interface`,import:`@geminexus/reactify`,description:`O que o conteúdo em função recebe para agir no diálogo.`,definition:`interface DialogControls {
  /**
   * Fecha o diálogo. É um fechar explícito, como o Cancelar: não passa pelo
   * \`confirmOnClose\`.
   */
  close: () => void;
  /** Se o diálogo está em forma de bottom sheet (celular, com \`mobile="sheet"\`). */
  sheet: boolean;
  /** Se o sheet ocupa a tela inteira; na caixa, sempre \`false\`. */
  maximized: boolean;
  /**
   * Se a pessoa está puxando a alça para cima (o sheet cresce com o dedo e
   * ainda não foi solto): para adiantar o que só aparece maximizado, antes do
   * soltar. Volta a \`false\` ao soltar ou cancelar; na caixa, sempre \`false\`.
   */
  expanding: boolean;
  /**
   * Maximiza (\`true\`) ou volta à altura do conteúdo (\`false\`), como a alça.
   * Na caixa, não faz nada. Com \`maximized\` controlado, só avisa o app.
   */
  setMaximized: (maximized: boolean) => void;
}`,types:[],usedIn:[{path:`Dialog`,members:[`onSubmit`]}],usedByTypes:[`DialogContent`,`DialogProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`DialogControls`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Fecha o diálogo. É um fechar explícito, como o Cancelar: não passa pelo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `confirmOnClose`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`close`,light:`#622CBC`,dark:`#D2A8FF`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` () `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:'/** Se o diálogo está em forma de bottom sheet (celular, com `mobile="sheet"`). */',light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`sheet`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Se o sheet ocupa a tela inteira; na caixa, sempre `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`maximized`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Se a pessoa está puxando a alça para cima (o sheet cresce com o dedo e`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * ainda não foi solto): para adiantar o que só aparece maximizado, antes do`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * soltar. Volta a `false` ao soltar ou cancelar; na caixa, sempre `false`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`expanding`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Maximiza (`true`) ou volta à altura do conteúdo (`false`), como a alça.",light:`#66707B`,dark:`#8B949E`}],[{text:"   * Na caixa, não faz nada. Com `maximized` controlado, só avisa o app.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`setMaximized`,light:`#622CBC`,dark:`#D2A8FF`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`maximized`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};