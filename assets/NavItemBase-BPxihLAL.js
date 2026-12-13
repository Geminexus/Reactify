var e={id:`NavItemBase`,name:`NavItemBase`,kind:`interface`,internal:!0,description:`O que todo item da navegação tem: chave, rótulo, contagens, motivo de
indisponível e o gancho de teste.`,definition:`interface NavItemBase {
  /** Chave estável; o kit compara o \`activeId\` com ela. */
  id: string;
  /**
   * Rótulo do item: texto ou nó (\`<>Pedidos <Tag /></>\`). Quando não é texto,
   * passe também o \`textValue\`. Na \`BottomNav\`, a palavra que não cabe corta
   * com reticências só no rótulo em texto; em nó, o WebKit corta seco, sem "…".
   */
  label: ReactNode;
  /**
   * O texto do rótulo quando ele é um nó: nome acessível no rail, dica,
   * inicial (item sem ícone) e a largura do rótulo na \`BottomNav\`. Sem ele,
   * um rótulo em nó gera \`console.error\` em dev, na peça que precisa do texto.
   */
  textValue?: string;
  /** Contagem de pendências (aprovações, falhas novas); \`0\` não aparece. */
  badge?: number;
  /**
   * Total informativo ("12 artistas"); \`0\` não aparece. Na lista aberta é um
   * número discreto à direita, sem fundo, na cor do item (parte \`count\` do
   * \`classNames\`); no rail e na \`BottomNav\`, o selo sobre o ícone. O nome
   * acessível sai "Artistas, 12" (\`navItemTotal\`). Com \`badge\` positivo, o
   * \`badge\` vence em todos os modos e o \`count\` não aparece: a pendência é o
   * que pede atenção.
   */
  count?: number;
  /**
   * Item indisponível: fica visível com \`aria-disabled="true"\`, focável, sem
   * agir e nunca ativo. Em texto, é o motivo: o leitor de tela o lê como
   * descrição e a dica o mostra (mouse, foco e toque). Vale em link, ação e
   * grupo (o grupo desabilitado não abre).
   */
  disabled?: boolean | string;
  /** Vai no elemento interativo do item (o link, o botão do grupo ou da ação). */
  "data-testid"?: string;
}`,types:[],usedIn:[],usedByTypes:[`NavAction`,`NavChildGroup`,`NavChildLink`,`NavGroup`,`NavLink`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`NavItemBase`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Chave estável; o kit compara o `activeId` com ela. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`id`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Rótulo do item: texto ou nó (`<>Pedidos <Tag /></>`). Quando não é texto,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * passe também o `textValue`. Na `BottomNav`, a palavra que não cabe corta",light:`#66707B`,dark:`#8B949E`}],[{text:`   * com reticências só no rótulo em texto; em nó, o WebKit corta seco, sem "…".`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * O texto do rótulo quando ele é um nó: nome acessível no rail, dica,`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * inicial (item sem ícone) e a largura do rótulo na `BottomNav`. Sem ele,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * um rótulo em nó gera `console.error` em dev, na peça que precisa do texto.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`badge`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Total informativo ("12 artistas"); `0` não aparece. Na lista aberta é um',light:`#66707B`,dark:`#8B949E`}],[{text:"   * número discreto à direita, sem fundo, na cor do item (parte `count` do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `classNames`); no rail e na `BottomNav`, o selo sobre o ícone. O nome",light:`#66707B`,dark:`#8B949E`}],[{text:'   * acessível sai "Artistas, 12" (`navItemTotal`). Com `badge` positivo, o',light:`#66707B`,dark:`#8B949E`}],[{text:"   * `badge` vence em todos os modos e o `count` não aparece: a pendência é o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * que pede atenção.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`count`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Item indisponível: fica visível com `aria-disabled="true"`, focável, sem',light:`#66707B`,dark:`#8B949E`}],[{text:`   * agir e nunca ativo. Em texto, é o motivo: o leitor de tela o lê como`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * descrição e a dica o mostra (mouse, foco e toque). Vale em link, ação e`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * grupo (o grupo desabilitado não abre).`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Vai no elemento interativo do item (o link, o botão do grupo ou da ação). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`"data-testid"`,light:`#032563`,dark:`#A5D6FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};