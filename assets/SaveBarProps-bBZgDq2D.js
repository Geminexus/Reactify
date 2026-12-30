var e={id:`SaveBarProps`,name:`SaveBarProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface SaveBarProps extends Omit<ComponentProps<"div">, "children">, KitCommonProps {
  /** Há alteração não salva. Sem ela, a barra não desenha nada. */
  dirty: boolean;
  /**
   * "Salvar": grava a alteração. Se devolve uma \`Promise\`, a barra fica em
   * "salvando" até ela terminar (sem precisar de \`saving\`).
   */
  onSave: () => void | Promise<unknown>;
  /** "Descartar": volta ao que estava salvo. */
  onDiscard: () => void;
  /**
   * Gravação em andamento: Descartar fica desabilitado e Salvar, carregando.
   * Quando passado, vence o automático da \`Promise\` do \`onSave\`.
   */
  saving?: boolean;
  /**
   * Onde a pílula fica no contêiner que rola: centro-inferior (padrão),
   * início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo
   * (\`bottom*\`) ou no começo (\`top\`).
   */
  placement?: SaveBarPlacement;
  /**
   * Fica à vista também sem alteração pendente, com "Alterações salvas" e os
   * botões desabilitados: a pessoa vê o estado o tempo todo (editor,
   * configurações). Sem ela, a barra só existe com \`dirty\` e, depois de um
   * salvar que deu certo, confirma "Alterações salvas" por \`Timing.success\`
   * (padrão 2000 ms) antes de sair. Padrão: \`false\`.
   */
  persistent?: boolean;
  /**
   * Com \`dirty\`, o navegador pergunta antes de fechar ou recarregar a aba
   * (o \`useUnsavedChanges\`). \`false\` desliga. Padrão: \`true\`.
   */
  warnOnUnload?: boolean;
  /** Classes por parte (\`saveBarParts\`); somam às do kit. */
  classNames?: ClassNames<SaveBarPart>;
  /**
   * Conteúdo das partes. Cada slot recebe \`{ saving, saved }\` e o padrão
   * (\`renderDefault\`); \`actions\` não tem slot: troque \`discard\` e \`save\`.
   * Sem alteração pendente (\`saved\`), só o slot em função é chamado; o nó
   * fixo vale para o aviso de pendência.
   */
  slots?: Slots<{
    indicator: SaveBarSlotVars;
    text: SaveBarSlotVars;
    discard: SaveBarSlotVars;
    save: SaveBarSlotVars;
  }>;
}`,types:[`ClassNames`,`KitCommonProps`,`SaveBarPart`,`SaveBarPlacement`,`SaveBarSlotVars`,`Slots`],usedIn:[{path:`FormBuilder`,members:[`saveBar`]}],usedByTypes:[`PageSaveBarProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SaveBarProps`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentProps`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"div"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"children"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Há alteração não salva. Sem ela, a barra não desenha nada. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`dirty`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em',light:`#66707B`,dark:`#8B949E`}],[{text:'   * "salvando" até ela terminar (sem precisar de `saving`).',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`onSave`,light:`#622CBC`,dark:`#D2A8FF`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` () `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Promise`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`unknown`,light:`#023B95`,dark:`#79C0FF`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** "Descartar": volta ao que estava salvo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`onDiscard`,light:`#622CBC`,dark:`#D2A8FF`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` () `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Gravação em andamento: Descartar fica desabilitado e Salvar, carregando.`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Quando passado, vence o automático da `Promise` do `onSave`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`saving`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Onde a pílula fica no contêiner que rola: centro-inferior (padrão),`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`bottom*`) ou no começo (`top`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`placement`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SaveBarPlacement`,light:`#702C00`,dark:`#FFA657`,ref:`SaveBarPlacement`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Fica à vista também sem alteração pendente, com "Alterações salvas" e os`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * botões desabilitados: a pessoa vê o estado o tempo todo (editor,`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * configurações). Sem ela, a barra só existe com `dirty` e, depois de um",light:`#66707B`,dark:`#8B949E`}],[{text:'   * salvar que deu certo, confirma "Alterações salvas" por `Timing.success`',light:`#66707B`,dark:`#8B949E`}],[{text:"   * (padrão 2000 ms) antes de sair. Padrão: `false`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`persistent`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba",light:`#66707B`,dark:`#8B949E`}],[{text:"   * (o `useUnsavedChanges`). `false` desliga. Padrão: `true`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`warnOnUnload`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Classes por parte (`saveBarParts`); somam às do kit. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`SaveBarPart`,light:`#702C00`,dark:`#FFA657`,ref:`SaveBarPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Conteúdo das partes. Cada slot recebe `{ saving, saved }` e o padrão",light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`renderDefault`); `actions` não tem slot: troque `discard` e `save`.",light:`#66707B`,dark:`#8B949E`}],[{text:"   * Sem alteração pendente (`saved`), só o slot em função é chamado; o nó",light:`#66707B`,dark:`#8B949E`}],[{text:`   * fixo vale para o aviso de pendência.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`slots`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Slots`,light:`#702C00`,dark:`#FFA657`,ref:`Slots`},{text:`<{`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    `},{text:`indicator`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SaveBarSlotVars`,light:`#702C00`,dark:`#FFA657`,ref:`SaveBarSlotVars`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    `},{text:`text`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SaveBarSlotVars`,light:`#702C00`,dark:`#FFA657`,ref:`SaveBarSlotVars`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    `},{text:`discard`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SaveBarSlotVars`,light:`#702C00`,dark:`#FFA657`,ref:`SaveBarSlotVars`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    `},{text:`save`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SaveBarSlotVars`,light:`#702C00`,dark:`#FFA657`,ref:`SaveBarSlotVars`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  }>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};