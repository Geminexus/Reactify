---
"@geminexus/reactify": minor
---

Ações e conteúdo: o `Button` mostra o motivo do desabilitado, toda ação passa a ter `loading` e `confirm`, a `ActionBar` aceita conteúdo no início e entram três peças novas, o `ContextMenu`, o `ButtonToggle` e o `ChipGroup`. O `Card` ganha `media`, `href` e `loading`, o `Markdown` passa os links internos pelo `linkRenderer` e o `TruncatedText` corta em várias linhas.

- **Quebra:** a prop `primary` da `ActionBar` virou `primaryAction`, o mesmo nome da `Page`. Migração: renomeie a prop.
- **Quebra:** sem `overflowBelow`, a `ActionBar` agora recolhe abaixo de 360 px. Antes, sem a prop, ela nunca recolhia. Com `children`, a medida desconta o início. Migração: `overflowBelow={false}` volta ao comportamento antigo. No `headerActions` do `Card`, o `false` já vem.
- **Quebra:** com `aria-label`, a `ActionBar` recebe `role="group"` sozinha. Um `role` passado explicitamente continua valendo.
- **Quebra:** no `Button` com `loading`, só o `prependIcon` (ou um `<svg>` que seja filho direto) dá lugar ao indicador. Antes, o primeiro filho elemento era trocado, e um rótulo dentro de um elemento sumia junto com o nome acessível. Nos estilos `text` e `plain`, um ícone componente passado como filho continua à vista ao lado do indicador. Migração: passe o ícone em `prependIcon`.
- **Quebra:** o `success` do `Button` volta sozinho depois de `SUCCESS_VISIBLE_MS`, contado depois que o `loading` acaba, e chama `onSuccessEnd`. Migração: apague o timer do app. Para um novo sucesso, passe `success` de `false` a `true`.
- **Quebra:** o tipo de `disabled` do `Button` passou de `boolean` a `boolean | string`: o texto é o motivo. A função pública `disabledReason` devolve `undefined` para `disabled: ""` (antes devolvia `""`).
- **Quebra:** no `Chip` estático, `onClose` sozinho já mostra o fechar. Migração: quem passava `onClose` sem querer o botão passa `closable={false}`. No `Chip` clicável, o `onClick` recebe o evento e o anel de foco passa a ser o `focus-outline` do kit.
- **Quebra:** com `density` explícito, o `--density-block-padding` dentro do `Card` passa a seguir a densidade do cartão. Antes, seguia a do ancestral. `cardParts` ganhou `media`, `prependIcon` e `loader`. Migração: uma mídia de ponta a ponta feita à mão, com margem negativa e `calc()`, passa a `media`.
- **Quebra:** no `Markdown`, link relativo ou da mesma origem passa pelo `linkRenderer` e abre na mesma aba. Antes, todo link abria em nova aba. A imagem absoluta da própria origem é link no primeiro render e vira `<img>` depois da montagem. Migração: para outra regra, use o slot `a` ou `externalLinks`.
- **Quebra:** o `<pre>` do `CodeBlock` (e do `CodeBlockContent` de `./primitives`) agora tem `role="group"` e nome acessível: o título ou "Código" com a linguagem. Migração: um teste que buscava o `<pre>` sem papel passa a usar `getByRole("group", { name })`.
- **Quebra:** o `withOpenOnClick` não sobrescreve mais o `aria-haspopup` que o app passou no `trigger` (`Dialog`, `Confirmation`, `CommandPalette`, `FormDialog`).
- **Quebra:** na `ActionBar`, no `ActionMenu`, no `ContextMenu` e na `CommandPalette`, uma ação com `href` e `confirm` agora ignora o `confirm` e avisa em dev. Antes, cada peça fazia uma coisa. Migração: confirme no destino, ou troque o `href` por `onSelect`.
- Correção: o `Button` com `loading` mantém o rótulo de um filho elemento.
- Correção: a mídia do `Card` não passa mais da borda em `density="compact"`.
- Correção: o `Stepper` não chama `onValueChange` ao clicar na etapa desenhada no lugar de um valor inválido, e não avisa "etapa atual \"\"" quando as etapas chegam depois.
- Correção: `/\host` e `\\host` contam como links externos, também no `findActiveNavId`.
- Novidades:
  - `Button`: `disabled="motivo"` (focável; a dica abre no foco e no toque e é a descrição acessível), `block`, `onSuccessEnd` e `size` nos padrões;
  - `ActionConfig`: `loading` (desabilita e mostra o indicador na barra, no menu e na paleta) e `confirm` (pergunta antes do `onSelect`);
  - `ActionBar`: `children` no início, `actions` opcional e `overflowBelow` no `KitDefaults`;
  - `ActionMenu`: `trigger` livre ("Exportar ▾"), com `label` para o `trigger` só de ícone e as props nativas do botão;
  - `ContextMenu`, novo: as mesmas `ActionConfig` no clique direito ou no toque longo; o primitivo entra em `./primitives`;
  - `ButtonToggle` e `ChipGroup`, novos: grupos de alternância sobre o `ToggleGroup` de `./primitives`, com `value`/`defaultValue`/`onValueChange` (lista), `multiple`, `mandatory`, motivo no item desabilitado e setas dentro;
  - `Chip` clicável: `selected` e `disabled`;
  - `Card`: `media`, `href` (link esticado no título), `loading` e `prependIcon`;
  - `Markdown`: `externalLinks`, e as partes `h5`, `h6`, `em` e `del`;
  - `TruncatedText`: `lines`, `children` em nó e as props nativas;
  - `CodeBlock`: `title` em nó, `actions` e as props nativas.
