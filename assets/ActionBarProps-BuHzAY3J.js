var e={id:`ActionBarProps`,name:`ActionBarProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface ActionBarProps
  extends Omit<ComponentPropsWithRef<"div">, "children">, KitCommonProps {
  /**
   * Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro).
   * Encolhe antes das ações. Texto solto (string ou número) corta com o texto
   * inteiro em tooltip. A largura do início vem do conteúdo e entra na medida
   * do recolher: texto longo dentro de um elemento vai num \`TruncatedText\`,
   * senão ele é medido já encolhido.
   */
  children?: ReactNode;
  /** Superfície da barra. Padrão: \`plain\`. */
  variant?: ActionBarVariant;
  /** Classes por parte (\`actionBarParts\`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionBarPart>;
  /** A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). */
  primaryAction?: ActionConfig;
  /** As demais ações, na ordem em que aparecem. Padrão: nenhuma. */
  actions?: ReadonlyArray<ActionConfig>;
  /**
   * Largura, em px, que sobra para as ações (a barra menos o início) abaixo
   * da qual só a primária e as ações \`overflow: "never"\` ficam à vista e as
   * demais vão para "Mais ações". Acima dela, a barra recolhe ação por ação o
   * que não cabe, pela \`priority\` de cada uma (sem ela, de trás para frente).
   * A barra ocupa a largura do contêiner, então recolhe igual num painel
   * estreito, num diálogo ou no celular. Padrão: 360. \`false\` nunca recolhe
   * pela largura (as \`always\` e as destrutivas seguem no menu).
   * A barra mede a própria largura; num contêiner do tamanho do conteúdo
   * (ações num cabeçalho em linha), passe \`false\`. No \`headerActions\` do
   * \`Card\`, o \`false\` já vem por padrão.
   */
  overflowBelow?: number | false;
  /**
   * Props do elemento de cada ação (\`ActionItemPropsFn\`): o botão à vista, a
   * primária e o item de "Mais ações". O kit vence no estado; classes somam;
   * o clique do kit (o \`onSelect\`, a confirmação) roda antes do seu.
   *
   * @example
   * itemProps={(action) => ({ "data-testid": \`acao-\${action.id}\` })}
   */
  itemProps?: ActionItemPropsFn;
  /**
   * Props das subpeças do kit (\`ActionBarSlotProps\`): \`primaryButton\`,
   * \`button\` e \`overflowMenu\`. Aceita padrão pelo \`KitDefaults\` (chave
   * \`ActionBar\`); a instância vence.
   *
   * @example
   * <ActionBar primaryAction={send} slotProps={{ primaryButton: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<ActionBarSlotProps>;
}`,types:[`ActionBarPart`,`ActionBarSlotProps`,`ActionBarVariant`,`ActionConfig`,`ActionItemPropsFn`,`ClassNames`,`KitCommonProps`,`SlotProps`],usedIn:[],usedByTypes:[`DataTableSlotProps`,`PageSlotProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ActionBarProps`,light:`#702C00`,dark:`#FFA657`}],[{text:`  `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Omit`,light:`#023B95`,dark:`#79C0FF`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ComponentPropsWithRef`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`"div"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`"children"`,light:`#032563`,dark:`#A5D6FF`},{text:`>, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro).`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Encolhe antes das ações. Texto solto (string ou número) corta com o texto`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * inteiro em tooltip. A largura do início vem do conteúdo e entra na medida`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * do recolher: texto longo dentro de um elemento vai num `TruncatedText`,",light:`#66707B`,dark:`#8B949E`}],[{text:`   * senão ele é medido já encolhido.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`children`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Superfície da barra. Padrão: `plain`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`variant`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ActionBarVariant`,light:`#702C00`,dark:`#FFA657`,ref:`ActionBarVariant`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Classes por parte (`actionBarParts`); somam às do kit e às dos padrões. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ActionBarPart`,light:`#702C00`,dark:`#FFA657`,ref:`ActionBarPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`primaryAction`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ActionConfig`,light:`#702C00`,dark:`#FFA657`,ref:`ActionConfig`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** As demais ações, na ordem em que aparecem. Padrão: nenhuma. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`actions`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReadonlyArray`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ActionConfig`,light:`#702C00`,dark:`#FFA657`,ref:`ActionConfig`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Largura, em px, que sobra para as ações (a barra menos o início) abaixo`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * da qual só a primária e as ações `overflow: "never"` ficam à vista e as',light:`#66707B`,dark:`#8B949E`}],[{text:`   * demais vão para "Mais ações". Acima dela, a barra recolhe ação por ação o`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * que não cabe, pela `priority` de cada uma (sem ela, de trás para frente).",light:`#66707B`,dark:`#8B949E`}],[{text:`   * A barra ocupa a largura do contêiner, então recolhe igual num painel`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * estreito, num diálogo ou no celular. Padrão: 360. `false` nunca recolhe",light:`#66707B`,dark:`#8B949E`}],[{text:"   * pela largura (as `always` e as destrutivas seguem no menu).",light:`#66707B`,dark:`#8B949E`}],[{text:`   * A barra mede a própria largura; num contêiner do tamanho do conteúdo`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * (ações num cabeçalho em linha), passe `false`. No `headerActions` do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `Card`, o `false` já vem por padrão.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`overflowBelow`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`number`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`false`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Props do elemento de cada ação (`ActionItemPropsFn`): o botão à vista, a",light:`#66707B`,dark:`#8B949E`}],[{text:`   * primária e o item de "Mais ações". O kit vence no estado; classes somam;`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * o clique do kit (o `onSelect`, a confirmação) roda antes do seu.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:'   * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`itemProps`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ActionItemPropsFn`,light:`#702C00`,dark:`#FFA657`,ref:`ActionItemPropsFn`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Props das subpeças do kit (`ActionBarSlotProps`): `primaryButton`,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `button` e `overflowMenu`. Aceita padrão pelo `KitDefaults` (chave",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `ActionBar`); a instância vence.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * <ActionBar primaryAction={send} slotProps={{ primaryButton: { variant: "tonal" } }} />`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`slotProps`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`SlotProps`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ActionBarSlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`ActionBarSlotProps`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};