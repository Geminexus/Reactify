var e={id:`RadioFieldLayoutConfig`,name:`RadioFieldLayoutConfig`,kind:`type`,import:`@geminexus/reactify`,description:'A forma das opções do `radio`, em união: o `indicatorPlacement` só existe\ncom `layout: "cards"`.',definition:`type RadioFieldLayoutConfig =
  | {
      /** A linha com o botão antes do texto (padrão). */
      layout?: "list";
      indicatorPlacement?: never;
    }
  | {
      /**
       * Cada opção é um cartão clicável inteiro, com o rótulo como título, a
       * \`description\` como linha de apoio e a borda em destaque quando
       * marcado. Com \`inline\`, os cartões ficam lado a lado a partir de \`md\`.
       *
       * @example layout: "cards"
       */
      layout: "cards";
      /**
       * O lado do botão no cartão: \`end\` (padrão, no fim) ou \`start\` (no
       * começo). Lógicos: no RTL, \`end\` fica à esquerda. Sai em
       * \`data-indicator-placement\` na raiz.
       *
       * @example layout: "cards", indicatorPlacement: "start"
       */
      indicatorPlacement?: RadioIndicatorPlacement;
    };`,types:[`RadioIndicatorPlacement`],usedIn:[],usedByTypes:[`FieldConfig`],lines:[[{text:`type`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`RadioFieldLayoutConfig`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** A linha com o botão antes do texto (padrão). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`layout`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"list"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`indicatorPlacement`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`never`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    }`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * Cada opção é um cartão clicável inteiro, com o rótulo como título, a`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * `description` como linha de apoio e a borda em destaque quando",light:`#66707B`,dark:`#8B949E`}],[{text:"       * marcado. Com `inline`, os cartões ficam lado a lado a partir de `md`.",light:`#66707B`,dark:`#8B949E`}],[{text:`       *`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` layout: "cards"`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`layout`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"cards"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * O lado do botão no cartão: `end` (padrão, no fim) ou `start` (no",light:`#66707B`,dark:`#8B949E`}],[{text:"       * começo). Lógicos: no RTL, `end` fica à esquerda. Sai em",light:`#66707B`,dark:`#8B949E`}],[{text:"       * `data-indicator-placement` na raiz.",light:`#66707B`,dark:`#8B949E`}],[{text:`       *`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` layout: "cards", indicatorPlacement: "start"`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`indicatorPlacement`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`RadioIndicatorPlacement`,light:`#702C00`,dark:`#FFA657`,ref:`RadioIndicatorPlacement`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    };`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};