var e={id:`NavItemIcons`,name:`NavItemIcons`,kind:`interface`,import:`@geminexus/reactify`,description:"Os ícones do item de primeiro nível, por estado e por plataforma. A escolha\né do kit (`navItemIcon`), igual em todas as peças:\n\n- lista da `Drawer`, rail, flyout e `AppBar`: `activeIcon ?? icon` no item\n  ativo, `icon` no resto;\n- `BottomNav`: inativo, `mobileIcon ?? icon`; ativo,\n  `mobileActiveIcon ?? activeIcon ?? mobileIcon ?? icon`, nessa ordem.\n\nCom `activeIcon: false` na peça (ou na chave `NavList`, `Drawer` ou\n`BottomNav` dos padrões), o ativo mantém o ícone do inativo.",definition:`interface NavItemIcons {
  /** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */
  icon?: ReactNode;
  /**
   * Ícone do item ativo (a página aberta, ou o grupo que a contém), como a
   * versão preenchida do \`icon\`. Vale em todos os modos; sem ele, o ativo usa
   * o \`icon\`.
   */
  activeIcon?: ReactNode;
  /**
   * Ícone na barra do celular (\`BottomNav\`), par do \`shortLabel\`. Sem ele, a
   * barra usa o \`icon\`.
   */
  mobileIcon?: ReactNode;
  /**
   * Ícone do item ativo na \`BottomNav\`. Sem ele, vale o \`activeIcon\`, depois
   * o \`mobileIcon\` e por fim o \`icon\`.
   */
  mobileActiveIcon?: ReactNode;
}`,types:[],usedIn:[],usedByTypes:[`NavAction`,`NavGroup`,`NavLink`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`NavItemIcons`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ícone do item ativo (a página aberta, ou o grupo que a contém), como a`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * versão preenchida do `icon`. Vale em todos os modos; sem ele, o ativo usa",light:`#66707B`,dark:`#8B949E`}],[{text:"   * o `icon`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`activeIcon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Ícone na barra do celular (`BottomNav`), par do `shortLabel`. Sem ele, a",light:`#66707B`,dark:`#8B949E`}],[{text:"   * barra usa o `icon`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`mobileIcon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Ícone do item ativo na `BottomNav`. Sem ele, vale o `activeIcon`, depois",light:`#66707B`,dark:`#8B949E`}],[{text:"   * o `mobileIcon` e por fim o `icon`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`mobileActiveIcon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};