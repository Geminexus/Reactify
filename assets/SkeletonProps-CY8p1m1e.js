var e={id:`SkeletonProps`,name:`SkeletonProps`,kind:`type`,import:`@geminexus/reactify`,description:'Sem `preset`, é o bloco simples: só a forma, decorativo, e quem o usa\nanuncia o carregamento. Com `preset`, é o lugar inteiro de uma região que\ncarrega: anuncia "Carregando" (`role="status"`; um `aria-label` próprio,\ncomo "Carregando clientes", troca o nome) e esconde as formas do leitor de\ntela.',definition:`type SkeletonProps =
  | (ComponentProps<"div"> &
      KitCommonProps & {
        preset?: undefined;
        /**
         * Como o bloco se move enquanto carrega: \`pulse\` (a opacidade vai e
         * volta) ou \`shimmer\` (um brilho atravessa o bloco). Aceita padrão
         * pelo \`KitDefaults\` (chave \`Skeleton\`). Padrão: \`"pulse"\`.
         */
        animation?: "pulse" | "shimmer";
        /**
         * Quantos blocos iguais desenhar, um depois do outro, como irmãos (o
         * contêiner de fora dá o espaço entre eles): seis cartões de uma grade,
         * oito linhas de uma lista própria. Padrão: 1.
         */
        count?: number;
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
    })
  | (PresetBase & {
      /**
       * Métrica: o rótulo e o valor, na caixa da \`Metric\` real (as mesmas
       * linhas de texto), para o número chegar sem deslocar a grade. Liga a
       * variação e o gráfico que a métrica real mostra.
       */
      preset: "metric";
      /** Guarda o lugar do selo de variação (\`delta\` da \`Metric\`). Padrão: \`false\`. */
      delta?: boolean;
      /** Guarda o lugar do gráfico de tendência (\`sparkline\` da \`Metric\`). Padrão: \`false\`. */
      sparkline?: boolean;
      /** O tamanho do valor, o mesmo \`size\` da \`Metric\`. Padrão: \`"md"\`. */
      size?: "md" | "lg";
      /** A ordem visual, o mesmo \`layout\` da \`Metric\`. Padrão: \`"label-first"\`. */
      layout?: "label-first" | "value-first";
    })
  | (PresetBase & {
      /**
       * Formulário: \`fields\` pares de rótulo e campo, na grade do
       * \`FormBuilder\`, e a linha de ações no fim. O campo tem a altura do campo
       * real na densidade da subárvore.
       */
      preset: "form";
      /** Quantidade de campos. Padrão: 3. */
      fields?: number;
      /**
       * Campos por linha a partir de \`md\` (768px da tela ou, num escopo de
       * contêiner como a \`Drawer\`, dele); abaixo, um por linha, como a grade do
       * \`FormBuilder\`. Padrão: 1.
       */
      columns?: 1 | 2 | 3 | 4;
      /** Botões na linha de ações, à direita; \`0\` tira a linha. Padrão: 1. */
      actions?: number;
    });`,types:[`ClassNames`,`KitBreakpoint`,`KitCommonProps`,`KitDensity`,`PresetBase`,`Responsive`,`SkeletonColumn`,`SkeletonPart`],usedIn:[],usedByTypes:[`SkeletonPreset`],lines:[[{text:`type`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SkeletonProps`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentProps`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"div"`,light:`#032563`,dark:`#A5D6FF`},{text:`> `,light:`#0E1116`,dark:`#E6EDF3`},{text:`&`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`      `},{text:`KitCommonProps`,light:`#702C00`,dark:`#FFA657`,ref:`KitCommonProps`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`        `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`undefined`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`        `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"         * Como o bloco se move enquanto carrega: `pulse` (a opacidade vai e",light:`#66707B`,dark:`#8B949E`}],[{text:"         * volta) ou `shimmer` (um brilho atravessa o bloco). Aceita padrão",light:`#66707B`,dark:`#8B949E`}],[{text:'         * pelo `KitDefaults` (chave `Skeleton`). Padrão: `"pulse"`.',light:`#66707B`,dark:`#8B949E`}],[{text:`         */`,light:`#66707B`,dark:`#8B949E`}],[{text:`        `},{text:`animation`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"pulse"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"shimmer"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`        `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`         * Quantos blocos iguais desenhar, um depois do outro, como irmãos (o`,light:`#66707B`,dark:`#8B949E`}],[{text:`         * contêiner de fora dá o espaço entre eles): seis cartões de uma grade,`,light:`#66707B`,dark:`#8B949E`}],[{text:`         * oito linhas de uma lista própria. Padrão: 1.`,light:`#66707B`,dark:`#8B949E`}],[{text:`         */`,light:`#66707B`,dark:`#8B949E`}],[{text:`        `},{text:`count`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`        `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"         * Classes por parte: `block` é cada forma que pulsa (as do preset e o",light:`#66707B`,dark:`#8B949E`}],[{text:"         * próprio bloco simples). `className` é a região (no bloco simples, o",light:`#66707B`,dark:`#8B949E`}],[{text:`         * próprio bloco).`,light:`#66707B`,dark:`#8B949E`}],[{text:`         */`,light:`#66707B`,dark:`#8B949E`}],[{text:`        `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`SkeletonPart`,light:`#702C00`,dark:`#FFA657`,ref:`SkeletonPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Parágrafo: `lines` linhas, a última mais curta. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"text"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Quantidade de linhas do parágrafo. Padrão: 3. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`lines`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a",light:`#66707B`,dark:`#8B949E`}],[{text:`       * descrição das colunas reais (cabeçalho e largura). Abaixo do`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a",light:`#66707B`,dark:`#8B949E`}],[{text:"       * `DataTable`. É contêiner de consulta: a largura vem do pai (num pai",light:`#66707B`,dark:`#8B949E`}],[{text:`       * que encolhe ao conteúdo, dê largura a ele).`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"table"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa",light:`#66707B`,dark:`#8B949E`}],[{text:'       * largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`;',light:`#66707B`,dark:`#8B949E`}],[{text:"       * aceita padrão pelo `KitDefaults` (chave `Skeleton`).",light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`cardBelow`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitBreakpoint`,light:`#702C00`,dark:`#FFA657`,ref:`KitBreakpoint`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`false`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Linhas abaixo do cabeçalho. Padrão: 5. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`rows`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * Quantidade de colunas ou a descrição das colunas reais (cabeçalho e`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * largura), para o esqueleto ter a forma da tabela. Padrão: 4.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`columns`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`readonly`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SkeletonColumn`,light:`#702C00`,dark:`#FFA657`,ref:`SkeletonColumn`},{text:`[];`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a",light:`#66707B`,dark:`#8B949E`}],[{text:`       * altura da linha real; os cartões do contêiner estreito usam o mesmo`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"list"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Quantidade de itens. Padrão: 4. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`rows`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Círculo de avatar à esquerda de cada item. Padrão: `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`avatar`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore.",light:`#66707B`,dark:`#8B949E`}],[{text:`       * Aceita valor por breakpoint, resolvido por CSS.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Cartão: título (com avatar, se pedido) e `lines` linhas de texto. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"card"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Linhas de texto sob o título. Padrão: 3. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`lines`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Círculo de avatar ao lado do título. Padrão: `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`avatar`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore.",light:`#66707B`,dark:`#8B949E`}],[{text:`       * Aceita valor por breakpoint, resolvido por CSS.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Avatar: o círculo de 40px. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"avatar"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Métrica: o rótulo e o valor, na caixa da `Metric` real (as mesmas",light:`#66707B`,dark:`#8B949E`}],[{text:`       * linhas de texto), para o número chegar sem deslocar a grade. Liga a`,light:`#66707B`,dark:`#8B949E`}],[{text:`       * variação e o gráfico que a métrica real mostra.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"metric"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Guarda o lugar do selo de variação (`delta` da `Metric`). Padrão: `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`delta`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Guarda o lugar do gráfico de tendência (`sparkline` da `Metric`). Padrão: `false`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`sparkline`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:'/** O tamanho do valor, o mesmo `size` da `Metric`. Padrão: `"md"`. */',light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`size`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"md"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"lg"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:'/** A ordem visual, o mesmo `layout` da `Metric`. Padrão: `"label-first"`. */',light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`layout`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"label-first"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"value-first"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    })`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`PresetBase`,light:`#702C00`,dark:`#FFA657`,ref:`PresetBase`},{text:` `},{text:`&`,light:`#A0111F`,dark:`#FF7B72`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Formulário: `fields` pares de rótulo e campo, na grade do",light:`#66707B`,dark:`#8B949E`}],[{text:"       * `FormBuilder`, e a linha de ações no fim. O campo tem a altura do campo",light:`#66707B`,dark:`#8B949E`}],[{text:`       * real na densidade da subárvore.`,light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`preset`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"form"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/** Quantidade de campos. Padrão: 3. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`fields`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"       * Campos por linha a partir de `md` (768px da tela ou, num escopo de",light:`#66707B`,dark:`#8B949E`}],[{text:"       * contêiner como a `Drawer`, dele); abaixo, um por linha, como a grade do",light:`#66707B`,dark:`#8B949E`}],[{text:"       * `FormBuilder`. Padrão: 1.",light:`#66707B`,dark:`#8B949E`}],[{text:`       */`,light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`columns`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`1`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`2`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`3`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`4`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`      `},{text:"/** Botões na linha de ações, à direita; `0` tira a linha. Padrão: 1. */",light:`#66707B`,dark:`#8B949E`}],[{text:`      `},{text:`actions`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    });`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};