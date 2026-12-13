var e={id:`SkeletonProps`,name:`SkeletonProps`,kind:`type`,import:`@geminexus/reactify`,description:'Sem `preset`, é o bloco simples: só a forma, decorativo, e quem o usa\nanuncia o carregamento. Com `preset`, é o lugar inteiro de uma região que\ncarrega: anuncia "Carregando" (`role="status"`; um `aria-label` próprio,\ncomo "Carregando clientes", troca o nome) e esconde as formas do leitor de\ntela.',definition:`type SkeletonProps =
  | (ComponentProps<"div"> &
      KitCommonProps & {
        preset?: undefined;
        /**
         * Classes por parte: \`block\` é cada forma que pulsa (as do preset e o
         * próprio bloco simples). \`className\` é a região (no bloco simples, o
         * próprio bloco).
         */
        classNames?: ClassNames<SkeletonPart>;
      })
  | (PresetBase & {
      /** Parágrafo: \`lines\` linhas, a última mais curta. */
      preset: "text";
      /** Quantidade de linhas do parágrafo. Padrão: 3. */
      lines?: number;
    })
  | (PresetBase & {
      /**
       * Tabela: cabeçalho e \`rows\` linhas. \`columns\` é a quantidade ou a
       * descrição das colunas reais (cabeçalho e largura). Abaixo do
       * \`cardBelow\` (padrão \`md\`, 48rem do contêiner) vira cartões, como a
       * \`DataTable\`. É contêiner de consulta: a largura vem do pai (num pai
       * que encolhe ao conteúdo, dê largura a ele).
       */
      preset: "table";
      /**
       * O mesmo \`cardBelow\` da \`DataTable\` que o esqueleto imita: abaixo dessa
       * largura do contêiner, cartões; \`false\`, sempre tabela. Padrão \`"md"\`;
       * aceita padrão pelo \`KitDefaults\` (chave \`Skeleton\`).
       */
      cardBelow?: KitBreakpoint | false;
      /** Linhas abaixo do cabeçalho. Padrão: 5. */
      rows?: number;
      /**
       * Quantidade de colunas ou a descrição das colunas reais (cabeçalho e
       * largura), para o esqueleto ter a forma da tabela. Padrão: 4.
       */
      columns?: number | readonly SkeletonColumn[];
      /**
       * Respiro das linhas, o mesmo da \`DataTable\`: a linha do esqueleto tem a
       * altura da linha real; os cartões do contêiner estreito usam o mesmo
       * degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Lista: \`rows\` itens de título e descrição, com ou sem avatar à esquerda. */
      preset: "list";
      /** Quantidade de itens. Padrão: 4. */
      rows?: number;
      /** Círculo de avatar à esquerda de cada item. Padrão: \`false\`. */
      avatar?: boolean;
      /**
       * Respiro de cada item, o do \`ListItem\` real. Padrão: o da subárvore.
       * Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Cartão: título (com avatar, se pedido) e \`lines\` linhas de texto. */
      preset: "card";
      /** Linhas de texto sob o título. Padrão: 3. */
      lines?: number;
      /** Círculo de avatar ao lado do título. Padrão: \`false\`. */
      avatar?: boolean;
      /**
       * Respiro interno do cartão, o do \`Card\` real. Padrão: o da subárvore.
       * Aceita valor por breakpoint, resolvido por CSS.
       */
      density?: Responsive<KitDensity>;
    })
  | (PresetBase & {
      /** Avatar: o círculo de 40px. */
      preset: "avatar";
    });`,types:[`ClassNames`,`KitBreakpoint`,`KitCommonProps`,`KitDensity`,`PresetBase`,`Responsive`,`SkeletonColumn`,`SkeletonPart`],usedIn:[],usedByTypes:[`SkeletonPreset`],lines:[[{text:`type`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SkeletonProps`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentProps`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"div"`,light:`#032563`,dark:`#A5D6FF`},{text:`> `,light:`#0E1116`,dark:`#E6EDF3`},{text:`&`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`      `},{text:`KitCommonProps`,light:`#702C00`,dark:`#FFA657`,ref:`KitCommonProps`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`        `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`        `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"         * Classes por parte: `block` é cada forma que pulsa (as do preset e o",light:`#66707B`,dark:`#8B949E`}],[{text:"         * próprio bloco simples). `className` é a região (no bloco simples, o",light:`#66707B`,dark:`#8B949E`}],[{text:`         * próprio bloco).`,light:`#66707B`,dark:`#8B949E`}],[{text:`         */`,light:`#66707B`,dark:`#8B949E`}],[{text:`        `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`SkeletonPart`,light:`#702C00`,dark:`#FFA657`,ref:`SkeletonPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Parágrafo: `lines` linhas, a última mais curta. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"text"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Quantidade de linhas do parágrafo. Padrão: 3. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`lines`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a",light:`#66707B`,dark:`#8B949E`}],[{text:`       * descrição das colunas reais (cabeçalho e largura). Abaixo do`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a",light:`#66707B`,dark:`#8B949E`}],[{text:"       * `DataTable`. É contêiner de consulta: a largura vem do pai (num pai",light:`#66707B`,dark:`#8B949E`}],[{text:`       * que encolhe ao conteúdo, dê largura a ele).`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"table"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa",light:`#66707B`,dark:`#8B949E`}],[{text:'       * largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`;',light:`#66707B`,dark:`#8B949E`}],[{text:"       * aceita padrão pelo `KitDefaults` (chave `Skeleton`).",light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`cardBelow`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitBreakpoint`,light:`#702C00`,dark:`#FFA657`,ref:`KitBreakpoint`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`false`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Linhas abaixo do cabeçalho. Padrão: 5. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`rows`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * Quantidade de colunas ou a descrição das colunas reais (cabeçalho e`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * largura), para o esqueleto ter a forma da tabela. Padrão: 4.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`columns`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`readonly`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SkeletonColumn`,light:`#702C00`,dark:`#FFA657`,ref:`SkeletonColumn`},{text:`[];`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a",light:`#66707B`,dark:`#8B949E`}],[{text:`       * altura da linha real; os cartões do contêiner estreito usam o mesmo`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"list"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Quantidade de itens. Padrão: 4. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`rows`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Círculo de avatar à esquerda de cada item. Padrão: `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`avatar`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore.",light:`#66707B`,dark:`#8B949E`}],[{text:`       * Aceita valor por breakpoint, resolvido por CSS.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Cartão: título (com avatar, se pedido) e `lines` linhas de texto. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"card"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Linhas de texto sob o título. Padrão: 3. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`lines`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Círculo de avatar ao lado do título. Padrão: `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`avatar`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore.",light:`#66707B`,dark:`#8B949E`}],[{text:`       * Aceita valor por breakpoint, resolvido por CSS.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Avatar: o círculo de 40px. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"avatar"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    });`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};