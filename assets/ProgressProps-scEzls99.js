var e={id:`ProgressProps`,name:`ProgressProps`,kind:`interface`,import:`@geminexus/reactify`,description:"As props do Progress. As nativas de `div` (`id`, `data-*`, eventos, `ref`)\nchegam à raiz; o valor, o `role` e os `aria-value*` são do kit.",definition:`interface ProgressProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className" | "defaultValue">,
    KitCommonProps {
  /**
   * O que está andando ("Importando pedidos"); é o nome acessível. Sem ele, o
   * nome é \`messages.loading\` ("Carregando") e o rótulo fica oculto. Aceita um
   * nó (com ênfase, selo); então passe \`textValue\`, que dá o nome acessível.
   */
  label?: ReactNode;
  /** O texto do \`label\` quando ele não é texto; o nome acessível da barra. */
  textValue?: string;
  /**
   * De 0 a \`max\`. Ausente = indeterminado (não sabemos quanto falta): um traço
   * percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra
   * ou o anel fica cheio e esmaecido, parado.
   */
  value?: number;
  /** Valor que fecha a tarefa (\`value === max\` é 100%). Padrão: 100. */
  max?: number;
  /**
   * Texto do valor, mostrado e anunciado (\`aria-valuetext\`): \`(3, 18) => "3 de
   * 18 arquivos"\`. Sem ele, o valor é a porcentagem de \`value/max\`.
   */
  formatValue?: (value: number, max: number) => string;
  /** Tamanho: \`sm\`, \`md\` (padrão), \`lg\` ou um número em px. Ver \`ProgressSize\`. */
  size?: ProgressSize;
  /** \`linear\` (padrão) é a barra; \`circular\`, o anel. */
  type?: ProgressType;
  /** Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. */
  showValue?: boolean;
  /**
   * Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a
   * barra sob o cabeçalho da \`DataTable\`, a do arquivo no \`FileField\`).
   */
  hideLabel?: boolean;
  /**
   * Cor do traço: um tom do kit ou uma cor CSS livre. Padrão \`progress\`, o
   * índigo de andamento (a primária da marca fica só no botão principal). Todo
   * tom passa 3:1 contra o trilho e as superfícies (\`warning\` usa a cor de
   * texto do tom, mais escura que o amarelo sólido). Com cor livre, o
   * contraste fica com quem passa a cor.
   */
  color?: KitColor;
  /**
   * Classes do root. No anel, \`--progress-size\` sobrescreve o diâmetro que
   * \`size\` dá (\`[--progress-size:--spacing(10)]\`), na instância ou num
   * ancestral. Abaixo de 56px o valor fica oculto.
   */
  className?: string;
  /**
   * Classes por parte (\`progressParts\`): \`label\`, \`track\` (o trilho da barra
   * ou o círculo de fundo do anel), \`indicator\` (o traço de progresso) e
   * \`value\` (a porcentagem). No anel, a cor do traço vem de \`stroke-*\`.
   */
  classNames?: ClassNames<ProgressPart>;
}`,types:[`ClassNames`,`KitColor`,`KitCommonProps`,`ProgressPart`,`ProgressSize`,`ProgressType`],usedIn:[],usedByTypes:[`DataTableSlotProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ProgressProps`,light:`#702C00`,dark:`#FFA657`}],[{text:`  `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`    `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentPropsWithRef`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"div"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"children"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"color"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"className"`,light:`#032563`,dark:`#A5D6FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"defaultValue"`,light:`#032563`,dark:`#A5D6FF`},{text:`>,`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`    `},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * O que está andando ("Importando pedidos"); é o nome acessível. Sem ele, o`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * nome é `messages.loading` ("Carregando") e o rótulo fica oculto. Aceita um',light:`#66707B`,dark:`#8B949E`}],[{text:"   * nó (com ênfase, selo); então passe `textValue`, que dá o nome acessível.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** O texto do `label` quando ele não é texto; o nome acessível da barra. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`textValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * De 0 a `max`. Ausente = indeterminado (não sabemos quanto falta): um traço",light:`#66707B`,dark:`#8B949E`}],[{text:`   * percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * ou o anel fica cheio e esmaecido, parado.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`value`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Valor que fecha a tarefa (`value === max` é 100%). Padrão: 100. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`max`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * Texto do valor, mostrado e anunciado (`aria-valuetext`): `(3, 18) => "3 de',light:`#66707B`,dark:`#8B949E`}],[{text:'   * 18 arquivos"`. Sem ele, o valor é a porcentagem de `value/max`.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`formatValue`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`value`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`max`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Tamanho: `sm`, `md` (padrão), `lg` ou um número em px. Ver `ProgressSize`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`size`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ProgressSize`,light:`#702C00`,dark:`#FFA657`,ref:`ProgressSize`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** `linear` (padrão) é a barra; `circular`, o anel. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`type`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ProgressType`,light:`#702C00`,dark:`#FFA657`,ref:`ProgressType`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`showValue`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * barra sob o cabeçalho da `DataTable`, a do arquivo no `FileField`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`hideLabel`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Cor do traço: um tom do kit ou uma cor CSS livre. Padrão `progress`, o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * índigo de andamento (a primária da marca fica só no botão principal). Todo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * tom passa 3:1 contra o trilho e as superfícies (`warning` usa a cor de",light:`#66707B`,dark:`#8B949E`}],[{text:`   * texto do tom, mais escura que o amarelo sólido). Com cor livre, o`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * contraste fica com quem passa a cor.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`color`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitColor`,light:`#702C00`,dark:`#FFA657`,ref:`KitColor`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Classes do root. No anel, `--progress-size` sobrescreve o diâmetro que",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `size` dá (`[--progress-size:--spacing(10)]`), na instância ou num",light:`#66707B`,dark:`#8B949E`}],[{text:`   * ancestral. Abaixo de 56px o valor fica oculto.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`className`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Classes por parte (`progressParts`): `label`, `track` (o trilho da barra",light:`#66707B`,dark:`#8B949E`}],[{text:"   * ou o círculo de fundo do anel), `indicator` (o traço de progresso) e",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `value` (a porcentagem). No anel, a cor do traço vem de `stroke-*`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ProgressPart`,light:`#702C00`,dark:`#FFA657`,ref:`ProgressPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};