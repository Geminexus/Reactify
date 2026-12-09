var e={id:`AlertProps`,name:`AlertProps`,kind:`interface`,import:`@geminexus/reactify`,description:``,definition:`interface AlertProps extends KitCommonProps {
  /**
   * Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (\`danger\` e
   * \`warning\` são anunciados na hora). Padrão: \`info\`.
   */
  tone?: AlertTone;
  /**
   * Cor no lugar da cor do tom: outro tom do kit (\`primary\`, \`neutral\`,
   * \`progress\`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do
   * \`tone\`. Com cor livre, o contraste AA do texto fica com quem passa a cor.
   */
  color?: KitColor;
  /** Superfície. Padrão: \`tonal\`. */
  variant?: AlertVariant;
  /**
   * Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou
   * \`false\` para tirar o ícone. Sem ícone, o título carrega o tom sozinho:
   * escreva-o de modo que o sentido não dependa da cor.
   */
  icon?: ReactNode | false;
  /** Frase curta do que aconteceu, em destaque. */
  title?: ReactNode;
  /** Detalhe e próximo passo. */
  children?: ReactNode;
  /**
   * Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar
   * a cor do aviso em qualquer variante, use \`color="currentColor"\` no Button.
   */
  actions?: ReactNode | ((api: { close: () => void }) => ReactNode);
  /**
   * Respiro e vão do aviso. Sem a prop nem padrão (\`KitDefaults\`), segue a
   * densidade da subárvore (\`data-density\` num ancestral, \`data-kit-density\` do
   * \`<html>\`; \`default\` sem nenhum). Aceita valor por breakpoint
   * (\`{ base: "compact", md: "default" }\`), resolvido por CSS; com
   * \`{ mobile: v }\`, acima do celular volta à da subárvore.
   */
  density?: Responsive<KitDensity>;
  /** Raio dos cantos. Padrão: \`xl\`. */
  rounded?: KitRounded;
  /**
   * \`start\`: faixa de 4px na cor sólida do tom (a do traço do \`Progress\`) na
   * borda inicial. Sem ela, o aviso só tem o contorno da variante.
   */
  border?: "start";
  /** Classes extras na raiz do aviso (margem, largura). */
  className?: string;
  /**
   * Classes por parte (\`alertParts\`): \`icon\` (a casa do ícone), \`title\`,
   * \`content\` (o detalhe), \`actions\` e \`close\` (o X). O \`close\` já tem classes
   * responsivas de margem (\`sm:-my-2 sm:-me-2\`): para trocá-las, use o mesmo
   * prefixo (\`sm:my-0\`).
   */
  classNames?: ClassNames<AlertPart>;
  /**
   * Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou
   * mouse) além de 80px pede o fechamento; abaixo disso, volta ao lugar.
   * Espace os avisos com \`gap\` no contêiner: o vão recolhe junto; com
   * \`space-y-*\`, os vizinhos saltam esse espaço.
   */
  closable?: boolean;
  /** Aviso visível (controlado). Padrão: aberto, sem estado no app. */
  open?: boolean;
  /** Estado inicial do modo não controlado. Padrão: \`true\`. */
  defaultOpen?: boolean;
  /**
   * Chamado quando o X, o arrasto ou o \`close\` de \`actions\` pedem fechar
   * (\`false\`). Controlado, quem usa decide: se o \`open\` não mudar, o aviso
   * fica e o X segue valendo.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Chamado uma vez, ao fim da saída (depois de deslizar e de a altura
   * recolher): é onde o app tira o aviso da lista.
   */
  onExited?: () => void;
  /** Nome acessível do X. Padrão: o \`dismissAlert\` das mensagens do kit. */
  dismissLabel?: string;
}`,types:[`AlertPart`,`AlertTone`,`AlertVariant`,`ClassNames`,`KitColor`,`KitCommonProps`,`KitDensity`,`KitRounded`,`Responsive`],usedIn:[],usedByTypes:[`PageAlert`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`AlertProps`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitCommonProps`,light:`#023B95`,dark:`#79C0FF`,ref:`KitCommonProps`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (`danger` e",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `warning` são anunciados na hora). Padrão: `info`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`tone`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`AlertTone`,light:`#702C00`,dark:`#FFA657`,ref:`AlertTone`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Cor no lugar da cor do tom: outro tom do kit (`primary`, `neutral`,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `progress`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `tone`. Com cor livre, o contraste AA do texto fica com quem passa a cor.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`color`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitColor`,light:`#702C00`,dark:`#FFA657`,ref:`KitColor`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Superfície. Padrão: `tonal`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`variant`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`AlertVariant`,light:`#702C00`,dark:`#FFA657`,ref:`AlertVariant`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `false` para tirar o ícone. Sem ícone, o título carrega o tom sozinho:",light:`#66707B`,dark:`#8B949E`}],[{text:`   * escreva-o de modo que o sentido não dependa da cor.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`icon`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`false`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Frase curta do que aconteceu, em destaque. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`title`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Detalhe e próximo passo. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`children`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * a cor do aviso em qualquer variante, use `color="currentColor"` no Button.',light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`actions`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` ((`,light:`#0E1116`,dark:`#E6EDF3`},{text:`api`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` { `,light:`#0E1116`,dark:`#E6EDF3`},{text:`close`,light:`#622CBC`,dark:`#D2A8FF`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` () `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:` }) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`);`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Respiro e vão do aviso. Sem a prop nem padrão (`KitDefaults`), segue a",light:`#66707B`,dark:`#8B949E`}],[{text:"   * densidade da subárvore (`data-density` num ancestral, `data-kit-density` do",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `<html>`; `default` sem nenhum). Aceita valor por breakpoint",light:`#66707B`,dark:`#8B949E`}],[{text:'   * (`{ base: "compact", md: "default" }`), resolvido por CSS; com',light:`#66707B`,dark:`#8B949E`}],[{text:"   * `{ mobile: v }`, acima do celular volta à da subárvore.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`density`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`KitDensity`,light:`#702C00`,dark:`#FFA657`,ref:`KitDensity`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Raio dos cantos. Padrão: `xl`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`rounded`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`KitRounded`,light:`#702C00`,dark:`#FFA657`,ref:`KitRounded`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `start`: faixa de 4px na cor sólida do tom (a do traço do `Progress`) na",light:`#66707B`,dark:`#8B949E`}],[{text:`   * borda inicial. Sem ela, o aviso só tem o contorno da variante.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`border`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"start"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Classes extras na raiz do aviso (margem, largura). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`className`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Classes por parte (`alertParts`): `icon` (a casa do ícone), `title`,",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `content` (o detalhe), `actions` e `close` (o X). O `close` já tem classes",light:`#66707B`,dark:`#8B949E`}],[{text:"   * responsivas de margem (`sm:-my-2 sm:-me-2`): para trocá-las, use o mesmo",light:`#66707B`,dark:`#8B949E`}],[{text:"   * prefixo (`sm:my-0`).",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`AlertPart`,light:`#702C00`,dark:`#FFA657`,ref:`AlertPart`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * mouse) além de 80px pede o fechamento; abaixo disso, volta ao lugar.`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Espace os avisos com `gap` no contêiner: o vão recolhe junto; com",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `space-y-*`, os vizinhos saltam esse espaço.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`closable`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Aviso visível (controlado). Padrão: aberto, sem estado no app. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`open`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Estado inicial do modo não controlado. Padrão: `true`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`defaultOpen`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Chamado quando o X, o arrasto ou o `close` de `actions` pedem fechar",light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`false`). Controlado, quem usa decide: se o `open` não mudar, o aviso",light:`#66707B`,dark:`#8B949E`}],[{text:`   * fica e o X segue valendo.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`onOpenChange`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`open`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Chamado uma vez, ao fim da saída (depois de deslizar e de a altura`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * recolher): é onde o app tira o aviso da lista.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`onExited`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` () `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`void`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`dismissLabel`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};