var e={id:`NavLink`,name:`NavLink`,kind:`interface`,import:`@geminexus/reactify`,description:`Link de primeiro nível da navegação.`,definition:`interface NavLink {
  /** Chave estável; o kit compara o \`activeId\` com ela. */
  id: string;
  label: string;
  /** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */
  icon?: ReactNode;
  href: string;
  /** Contagem de pendências (aprovações, falhas novas); \`0\` não aparece. */
  badge?: number;
  /**
   * Casa só o caminho igual ao \`href\` (com \`currentPath\`), não as páginas
   * dentro dele. Padrão: casa também \`href/...\`.
   */
  exact?: boolean;
  /**
   * Item indisponível: fica visível com \`aria-disabled="true"\`, sem navegar e
   * nunca ativo. Em texto, é o motivo: o leitor de tela o lê como descrição
   * e a drawer aberta e o rail o mostram numa dica.
   */
  disabled?: boolean | string;
  /** Onde abrir o link. Com \`_blank\`, o kit soma \`rel="noopener noreferrer"\`. */
  target?: string;
  /** \`true\` põe o link na barra inferior do celular (\`BottomNav\`). */
  mobile?: boolean;
  /** Vai no \`<a>\` do link. */
  "data-testid"?: string;
}`,types:[],usedIn:[],usedByTypes:[`NavItem`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`NavLink`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Chave estável; o kit compara o `activeId` com ela. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`id`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Ícone do item. Sem ele, a lista aberta mostra só o rótulo e o rail, a inicial. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`href`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`badge`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Casa só o caminho igual ao `href` (com `currentPath`), não as páginas",light:`#66707B`,dark:`#8B949E`}],[{text:"   * dentro dele. Padrão: casa também `href/...`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`exact`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Item indisponível: fica visível com `aria-disabled="true"`, sem navegar e',light:`#66707B`,dark:`#8B949E`}],[{text:`   * nunca ativo. Em texto, é o motivo: o leitor de tela o lê como descrição`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * e a drawer aberta e o rail o mostram numa dica.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:'/** Onde abrir o link. Com `_blank`, o kit soma `rel="noopener noreferrer"`. */',light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`target`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** `true` põe o link na barra inferior do celular (`BottomNav`). */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`mobile`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Vai no `<a>` do link. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`"data-testid"`,light:`#032563`,dark:`#A5D6FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};