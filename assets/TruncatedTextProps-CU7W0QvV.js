var e={id:`TruncatedTextProps`,name:`TruncatedTextProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface TruncatedTextProps
  extends Omit<ComponentProps<"span">, "children">, KitCommonProps {
  /**
   * O texto inteiro: é o que aparece no tooltip e, sem \`children\`, o que se
   * desenha e se mede.
   */
  text: string;
  /**
   * Conteúdo desenhado no lugar do texto (o termo da busca em destaque, um
   * trecho em negrito). É ele que o leitor de tela lê (o elemento não tem nome
   * próprio), e o \`text\` segue no tooltip e na medida: precisa dizer o mesmo
   * que \`text\`, só com formatação (como \`<mark>\`). Trocar \`children\` exige
   * trocar \`text\` junto.
   */
  children?: ReactNode;
  /**
   * Quantas linhas mostrar antes de cortar com reticências. Padrão \`1\`; com
   * mais, o texto quebra e o corte é na altura (descrição num cartão).
   */
  lines?: number;
  /** Classes extras no elemento que trunca (largura máxima, tipografia). */
  className?: string;
  /**
   * Elemento a desenhar no lugar do \`<span>\` (um link, o título de uma peça):
   * ele é que trunca, recebe o foco quando cortado e abre o tooltip.
   */
  render?: ReactElement;
  /** Classes por parte (\`truncatedTextParts\`): \`tooltip\`, o balão com o texto inteiro. */
  classNames?: ClassNames<TruncatedTextPart>;
  /**
   * Props da subpeça \`tooltip\` (\`TruncatedTextSlotProps\`), somadas às do
   * texto: o alinhamento do balão e a classe dele.
   *
   * @example
   * <TruncatedText text={nome} slotProps={{ tooltip: { align: "start" } }} />
   */
  slotProps?: SlotProps<TruncatedTextSlotProps>;
}`,types:[`ClassNames`,`KitCommonProps`,`SlotProps`,`TruncatedTextPart`,`TruncatedTextSlotProps`],usedIn:[],usedByTypes:[`DataTableSlotProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`TruncatedTextProps`,light:`#702C00`,dark:`#FFA657`}],[{text:`  `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentProps`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"span"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"children"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * O texto inteiro: é o que aparece no tooltip e, sem `children`, o que se",light:`#66707B`,dark:`#8B949E`}],[{text:`   * desenha e se mede.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`text`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Conteúdo desenhado no lugar do texto (o termo da busca em destaque, um`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * trecho em negrito). É ele que o leitor de tela lê (o elemento não tem nome`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * próprio), e o `text` segue no tooltip e na medida: precisa dizer o mesmo",light:`#66707B`,dark:`#8B949E`}],[{text:"   * que `text`, só com formatação (como `<mark>`). Trocar `children` exige",light:`#66707B`,dark:`#8B949E`}],[{text:"   * trocar `text` junto.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`children`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Quantas linhas mostrar antes de cortar com reticências. Padrão `1`; com",light:`#66707B`,dark:`#8B949E`}],[{text:`   * mais, o texto quebra e o corte é na altura (descrição num cartão).`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`lines`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Classes extras no elemento que trunca (largura máxima, tipografia). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`className`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Elemento a desenhar no lugar do `<span>` (um link, o título de uma peça):",light:`#66707B`,dark:`#8B949E`}],[{text:`   * ele é que trunca, recebe o foco quando cortado e abre o tooltip.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`render`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactElement`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Classes por parte (`truncatedTextParts`): `tooltip`, o balão com o texto inteiro. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`TruncatedTextPart`,light:`#702C00`,dark:`#FFA657`,ref:`TruncatedTextPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Props da subpeça `tooltip` (`TruncatedTextSlotProps`), somadas às do",light:`#66707B`,dark:`#8B949E`}],[{text:`   * texto: o alinhamento do balão e a classe dele.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * <TruncatedText text={nome} slotProps={{ tooltip: { align: "start" } }} />`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`slotProps`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`SlotProps`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`TruncatedTextSlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`TruncatedTextSlotProps`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};