var e={id:`CodeTheme`,name:`CodeTheme`,kind:`interface`,import:`@geminexus/reactify`,description:`Tema do realce: um para o modo claro e outro para o escuro. O shiki colore
por token de gramática, e só o tema sabe essas cores; por isso o tema é uma
prop configurável, não um token do kit. O AA das cores de um tema próprio
sobre a superfície do bloco é de quem o escolhe.

Os loaders precisam ter identidade estável (constante de módulo): cada
loader novo carrega o tema de novo e recolore o bloco.

O tema precisa ter \`name\`, e um \`name\` só dele: o shiki registra o tema por
esse nome, num registro único para o app. Dois temas diferentes com o mesmo
\`name\` colidem (vale o último carregado), e um tema sem \`name\` não carrega
(o bloco fica sem cor).`,definition:`interface CodeTheme {
  light: CodeThemeLoader;
  dark: CodeThemeLoader;
}`,types:[`CodeThemeLoader`],usedIn:[{path:`CodeBlock`,members:[`theme`]}],usedByTypes:[`MarkdownSlotProps`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`CodeTheme`,light:`#702C00`,dark:`#FFA657`},{text:` {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`light`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`CodeThemeLoader`,light:`#702C00`,dark:`#FFA657`,ref:`CodeThemeLoader`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`dark`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`CodeThemeLoader`,light:`#702C00`,dark:`#FFA657`,ref:`CodeThemeLoader`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};