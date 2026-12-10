---
"@geminexus/reactify": minor
---

Lacunas das telas de prova: portas genéricas para o que o app montava à mão (largura do item da fileira, meta em coluna, amostra de cor, pares rótulo/valor, ação que abre diálogo, slots com o desenho padrão).

- `ScrollRow.itemWidth` (também em `KitDefaults.ScrollRow`): a largura de todos os itens, por token de espaço (`"44"`), valor CSS (`"176px"`) ou `"auto"`, por breakpoint; valor inválido avisa em dev e vale `auto`. Nas setas da fileira, um campo de texto dentro do item fica com `←`, `→`, `Home` e `End`.
- `ListItem.metaLayout` (`"inline" | "column"`, padrão `inline`; também em `KitDefaults.ListItem`): com `column`, a ponta ocupa as linhas do título e da descrição, e cada filho de bloco é uma linha. A raiz leva `data-meta-layout`.
- O `ListItem` por props numa `List ordered` desenha a posição; o item composto sem `ListItemPosition` avisa em dev.
- `DescriptionList` nova: pares rótulo/valor (`items`), `layout` `inline` ou `stacked` e `columns` por breakpoint (pelo contêiner), `density`, `loading`, `empty`, valor vazio como "—" com nome para o leitor de tela, `classNames`, `slots.label`/`slots.value` com `renderDefault` e a chave `DescriptionList` no `KitDefaults`. O "—" com nome vale também na `Metric` e na `DataTable`.
- Amostra de cor: `ChipGroupItem.color` desenha um ponto na cor exata; `Avatar.variant` (`"tonal" | "flat"`) pinta a cor cheia; `Image.fallbackColor` pinta a placa de reserva inteira. `ChipGroup.slots.chip` troca o chip inteiro, com o `renderDefault` e as props do botão (`slots` também na chave `ChipGroup`). `Avatar.fallback` aceita função (`{ name, initials }`) e entra no `KitDefaults`, e as chaves `Avatar` e `Image` aceitam `rounded` (o da `global` não chega a elas).
- Dentro do `AvatarGroup`, o avatar `xs` ou `sm` mostra uma inicial só.
- Tonal sobre tonal: tokens `--secondary-raised` e `--accent-raised` (utilitários `bg-secondary-raised` e `bg-accent-raised`); dentro do `Card` tonal, o chip, o avatar e os botões tonais neutros sobem um degrau, também no hover.
- Algarismos por papel: `--text-<papel>--font-variant-numeric` em todos os papéis de texto (o `count` segue `tabular-nums`).
- `ActionConfig.dialog` (as props do `Dialog`): a ação abre o diálogo, como o `confirm`. Na barra, no menu, no menu de contexto e na paleta, o diálogo mora na peça, com as props atuais e o contexto do app; no toast, no vazio e no `QueryState`, no `KitProvider` da raiz.
- Slots com `renderDefault`: `slots.header` do `Dialog` (caixa e sheet) e do `Popover`, `slots.icon`/`title`/`close` do `Alert`, `slots.item` da `CommandPalette`, `slots.level` do `Breadcrumbs`, `slots.value`/`slots.trend` da `Metric` (também no `KitDefaults`) e `slots.step` do `Stepper`; `slotProps.back`, `slotProps.next` e `slotProps.finish` nos botões do `Stepper`. `slots` entra nas chaves `Alert`, `Dialog` e `Popover` do `KitDefaults`.
- `Page`: o título `h1` usa o papel `text-display` (os níveis 2 a 6 seguem em `text-heading`); `divider` (`"line" | "none"`, também em `KitDefaults.Page`) tira o fio do cabeçalho `plain`; com `actionsPlacement="title"`, a barra de ações não recolhe a partir de `sm` (o `slotProps.actionBar.overflowBelow` vence).
- `Card`: `align` (`"start" | "center"`), `color` (tom do kit ou cor CSS, pelo vocabulário; com cor livre, o `tonal` tinge a folha e o `outlined` pinta só o fio, e o texto fica o do cartão) e `onClick`, que vira um botão esticado no título, como no `ListItem` (pede `title`; com `href`, vale o `href` e avisa em dev). `data-align` e `data-color` nos estados.
- `Button`: alternância com `pressed`, `defaultPressed`, `onPressedChange` e `pressedIcon`; `aria-pressed` e `data-pressed` (em `buttonStates`); marcado, o `outlined` e o `text` viram `tonal`, e o `tonal` vira `flat`.
- `AppBar`: `variant="plain"` (sem fundo nem fio); no celular com menu e sem `title`, a marca fica entre o menu e as ações quando cabe; cada barra registra a variante no shell pelo próprio id.
- Campos: `labelPlacement` (`"top" | "hidden" | "inline"`, por breakpoint, também em `KitDefaults.Field`; `data-label-placement`), `width` no campo convencional (`"full"`, `"auto"`, token de espaço ou valor CSS, por breakpoint), `slotProps.input` para os atributos nativos do input (`maxLength`, `autoComplete`, `enterKeyHint`, `inputMode`…) e a variante `tonal` (fundo, fio em volta e raio inteiro; com `rounded="full"`, a pílula preenchida).
- `CheckboxField` em grupo: `selectAll` (caixa mestre com estado misto e a contagem "3/5", parte `selectAll`) e `onChange` com o tipo do valor inferido de `options`. `FieldOption.group` aceita nó (`{ label, textValue }`). A caixa de marcar tem o raio com teto: não vira círculo com o fator de raio alto.

Quebra (antes da 1.0, entra como minor):

- `Avatar.fallback` virou slot: `fallback={null}` esvazia a reserva (antes caía nas iniciais).
- `KitThemeValues` ganha `secondary-raised` e `accent-raised`: só quebra quem tipa um tema completo sem partir de `kitThemeValues`; o `checkThemeContrast` de um tema próprio passa a pedir os dois.
- Dentro do `Card` tonal, o `--secondary` dos filhos é o degrau elevado: quem pintava `bg-secondary` ali vê o degrau acima.
- `ActionConfig` ganhou o ramo `dialog`: código que chama `action.onSelect()` depois de estreitar só por `href === undefined` deixa de compilar (use `action.onSelect?.()`). `CommandPaletteSlotMap` ganha `item` (só quebra quem tipa o mapa completo).
- Com um slot de cabeçalho no `Popover`, o `label` passa a dar o nome ao painel quando o título não é desenhado.
- Com `slots.step` sem o `renderDefault`, o painel do assistente é nomeado pelo texto inteiro da etapa.
- `Card.onClick` deixa de ser o evento nativo da raiz: agora é `() => void` e vira o botão do título (para ouvir o clique na raiz, use `onClickCapture`). `Card.color` deixa de ser o atributo HTML e passa a `KitColor`.
- O título `h1` da `Page` passa de `text-heading` a `text-display`: muda o visual de toda página sem `headingLevel`.
- Na `Page`, a partir de `sm`, com `actionsPlacement="title"` (o padrão), as ações quebram linha em vez de recolher em "Mais ações"; para o antigo, `slotProps.actionBar.overflowBelow: 360`.
- `AppShellState.setAppBarVariant` passa a `(id, variant | null) => void`: só quebra quem monta o estado do shell à mão.
- `KitMessages` ganha `selectAllOptions` e `optionsChecked(checked, total, count)`: só quebra quem tipa um catálogo completo; o `messages` é parcial; num idioma sem catálogo, os textos novos saem em pt-BR até traduzir.
- `Card` com cor livre no `tonal` e no `outlined`: o texto fica o do cartão, não a cor (com cor escura no tema escuro, o texto sumia). Os tons do kit não mudam.
- `FieldOption.group` e `SearchItem.group` passam a `string | FieldOptionGroup` (`{ label, textValue }`): quem lê o `group` como `string` estreita o tipo.
- `CheckboxField` passa a ter duas assinaturas (grupo com `options` e caixa solta), com o tipo do valor inferido das `options`: um `onChange` anotado com um tipo que não casa com o das `options` deixa de compilar.
- `FieldVariant` ganha `tonal`, e `KitDefaults.Field.slotProps` ganha `input`: só quebra quem trata todos os valores ou monta o tipo completo.
- `checkboxFieldParts` ganha `selectAll`, e `fieldStates` ganha `data-label-placement` (a ordem das listas muda).
- `FieldBase.labelPlacement` e `KitDefaults.Field.labelPlacement` são `Responsive<FieldLabelPlacement>`: quem lê o valor como texto estreita o tipo.
- `KitMessages.optionsChecked` recebe um 3º argumento, `count`: quem tipa um catálogo completo ajusta a função.
- O fio do campo `tonal` fica mais forte (o tom do texto apagado).
- No `AutocompleteField` `multiple`, o input vazio e sem foco deixa de ocupar 64px na linha dos chips (cresce com o foco ou o texto).
- O `ListItem` por props numa `List ordered` passa a mostrar a posição (antes, não mostrava nada).
- No celular, com menu e sem `title`, a marca da `AppBar` aparece quando cabe; antes, saía sempre.
- `Button`: as props do app entram antes do `data-slot` e dos `data-*` de estado do kit, que passam a vencer (dentro de uma dica, o botão segue com `data-slot="button"`); `aria-pressed` e `aria-busy` do app só perdem quando o botão alterna ou carrega.
