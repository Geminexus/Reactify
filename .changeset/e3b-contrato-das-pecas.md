---
"@geminexus/reactify": minor
---

Contrato de peça em todas as peças.

- `slotProps` nas peças que desenham outra peça do kit, com o mapa em `<Nome>SlotProps` e a precedência instância > `slotProps` da peça nos `KitDefaults` > padrão da peça > chave da subpeça nos `KitDefaults` > padrão da subpeça (`className` e `classNames` somam em todas as camadas):
  - `ActionBar` (`primaryButton`, `button`, `overflowMenu`), `ActionMenu` (`popup`), `Button` e `ButtonToggle` (`tooltip`), `Tabs` (`scrollButton`, `tooltip`), `Stepper` (`tooltip`);
  - `Card` (`progress`), `ChipGroup` (`chip`), `CodeBlock` (`copy`), `Markdown` (`codeBlock`), `TruncatedText` (`tooltip`), `Metric` (`link`);
  - `DataTable` (`pagination`, `actionMenu`, `bulkBar`, `statusChip`, `truncatedText`, `tableFilters`, `progress`, `queryState`), `List` (`end`, além de `queryState` e `actionMenu`), `TableFilters` (`card`, `dialog`, `chip`, `clearButton`);
  - `Confirmation` e `confirm()` (`dialog`, `confirmButton`, `cancelButton`, `alert`), `CommandPalette` (`listItem`), `Page` (`actionBar`);
  - `FormBuilder` e `FormSections` (`card`, `repeatItemCard`, `submitButton`, `saveErrorAlert`, `loadErrorAlert`), `FormDialog` (as do formulário e `dialog`, `stepper`, `cancelButton`);
  - campos: `popover` (os demais erros) em todos; `listItem` no `select` e no `autocomplete`; `chip` no `autocomplete`. Valem também nas chaves `Field`, `SelectField` e `AutocompleteField` dos `KitDefaults`.
- Rótulo em `ReactNode` com `textValue` (o nome acessível e o texto de busca quando o rótulo é nó) em `ActionConfig`, `TabConfig`, `BreadcrumbConfig`, `ButtonToggleItem`, `ChipGroupItem`, `FieldOption`, `CommandGroupConfig`, `Metric` e no `header` da `Column`. Rótulo em nó sem `textValue` onde o texto é preciso avisa no console em dev.
- `itemProps` (props e eventos por item, com o estado) em `Tabs`, `Breadcrumbs`, `ButtonToggle`, `ChipGroup`, `ActionMenu`, `ActionBar`, `ContextMenu` e `CommandPalette`; `rowProps` na `DataTable`, na linha e no cartão.
- `renderItem` (`FieldOptionState`) no `select`, no `radio` e no `checkbox`; `FieldOption` ganha `icon`, `description` em nó e `disabled` com motivo. O `select`, o `autocomplete` e o `date` aceitam `defaultOpen`.
- `disabled` com motivo (`boolean | string`) nas abas, nas etapas e nas opções de campo: o item segue focável, mostra o motivo numa dica e não é escolhido.
- A `CommandPalette` desenha o comando `destructive` no tom de erro, com ícone de alerta, no fim do grupo; ganha `slots.empty`, `slots.footer` e `classNames.groupHeading`.
- `DataTable`: `headerClassName`, `cellClassName` (texto ou função da linha) e `hint` (o "?" com a explicação) na coluna, e `slots.headerCell` para o desenho de todo cabeçalho, com o botão de ordenar do kit em volta.
- `List`: `scrollRoot` (o rolador quando não é o `main` da casca), `slots.end` (troca o fim da rolagem infinita, com `retry`, `hasMore` e o `renderDefault`) e `slotProps.end`. `KitDefaults.List` aceita `slots`.
- `toast.custom(render, options)`: o conteúdo todo do app, com a posição, o tempo, a pilha, o gesto e o anúncio do kit.
- `Page`: `slots.header` troca o cabeçalho inteiro (`renderDefault`, `renderActions`, `stuck`), mantendo o preso no topo, a medida e a `saveBar`.
- Props nativas e `ref` na raiz de `DataTable`, `Tabs`, `Metric` (no `dl`), `CommandPalette`, `ContextMenu`, `ActionBar`, `Chip`, `Markdown`, `CodeBlock`, `Alert`, `Progress`, `QueryState`, `Confirmation`, `Popover`, `Tooltip`, `FormBuilder`, `FormSections`, `FormDialog` (na caixa) e `TableFilters`. `ActionMenu` e `ContextMenu` ganham `open`, `defaultOpen` e `onOpenChange`.
- `Parts` e `States` completos em todas as peças, com partes novas (o indicador das `Tabs`, o ícone da `Metric`, o fechar da `Drawer`, as do `Stepper`, do `FormBuilder`, dos campos, da `DataTable` e do `Markdown`) e os `data-*` de estado que as peças já emitiam (`data-variant` e `data-color` em `Button`, `Chip`, `ButtonToggle`, `ActionBar` e `Card`; `data-location` e `data-mode` da `Drawer`; `data-stuck` da `Page`; entre outros). `formDialogParts` é novo.
- Partes novas: `listFrame` nas `Tabs` (a moldura da lista com os botões de rolar); `close` da `CommandPalette` com `data-slot` próprio; o ícone do `Alert` e do `Toast` com o `data-slot` da parte `icon`. O `classNames.groupHeading` da `CommandPalette` recebe o recuo do título (o visual padrão não muda).
- `Progress`: `label` em `ReactNode` com `textValue` (o nome acessível da barra).
- `ListItemActionMenuProps`, `ActionButtonSlotProps` e `ReasonTooltipProps` saem pela raiz (os tipos públicos que os citam passam a ser nomeáveis).
- Ícone de papel novo `hint` (a ajuda da coluna).
- O primitivo `primitives/tabs` passa a ser do kit (não segue mais a cópia do shadcn) e o `TabsList` ganha `indicatorClassName`.

Tipos alargados (quem só escreve não muda; quem lê o campo precisa ajustar):

- `label` de `ActionConfig`, `TabConfig`, `BreadcrumbConfig`, `ButtonToggleItem`, `ChipGroupItem`, `FieldOption`, `CommandGroupConfig` e `Metric` e `Progress`, `Column.header` e `FieldOption.description` passam de `string` a `ReactNode`. Para ler o texto: `textValue ?? (typeof label === "string" ? label : "")`.
- `disabled` de `TabConfig`, `StepConfig` e `FieldOption` passa de `boolean` a `boolean | string`: para um atributo booleano, `Boolean(x.disabled)`.
- `AutocompleteItemState` vira alias de `FieldOptionState` (ganha `disabled`).
- As props nativas na raiz entram por `Omit` das chaves próprias. Quem estende essas interfaces com uma prop de mesmo nome de um atributo nativo pode colidir.

Quebra:

- O `data-slot` é interno (o público é o `classNames`) e passa a levar o prefixo da raiz. Seletor `[data-slot=…]` no CSS ou no teste do app deve virar `classNames`, `data-testid` ou o papel acessível. Renomeados:
  - `ActionMenu`: `dropdown-menu-content`, `-item` e `-separator` → `action-menu-popup`, `-item` e `-separator`; `ContextMenu`: `context-menu-trigger` → `context-menu`, `context-menu-content` → `context-menu-popup`, e os itens e separadores do menu → `context-menu-*`;
  - `Tabs`: `tabs-trigger` → `tabs-tab`, `tabs-content` → `tabs-panel`;
  - `Breadcrumbs`: `breadcrumb` → `breadcrumbs`, `breadcrumb-list`, `-item`, `-separator`, `-ellipsis` e `-link` → `breadcrumbs-*`, `breadcrumb-page` → `breadcrumbs-current`;
  - `CommandPalette`: `command-input`, `-list`, `-empty`, `-group` e `-item` → `command-palette-*`;
  - campos: `field-description` → `field-hint`; no `select`, `select-content` e `select-item` → `select-field-popup` e `select-field-option`; no `autocomplete`, `combobox-content`, `-item` e `-empty` → `autocomplete-field-popup`, `-option` e `-empty`; no `DateField`, `popover-content` → `date-field-popup`; no `OtpField`, `field-box` → `otp-field-cell`;
  - `Dialog`: `dialog-content` (e `drawer-popup` no sheet) → `dialog`; no sheet, `drawer-header`, `-title`, `-description`, `-footer` e `-close` → `dialog-*`; `dialog-sheet-handle` → `dialog-handle`; `Popover`: `popover-content` → `popover`; `Tooltip`: `tooltip-content` → `tooltip`; a raiz da `Confirmation` (e do `confirm()`) → `confirmation`;
  - `CodeBlock`: `code-block-copy-button` → `code-block-copy`;
  - `Progress` (anel): `progress-ring-indicator` → `progress-indicator`; `QueryState`: `empty`, `empty-header`, `-icon`, `-title`, `-description` e `-content` → `query-state` e `query-state-*`; `Skeleton`: as formas dos presets passam de `skeleton` a `skeleton-block` (a região do preset é `skeleton`);
  - `Page`: o contêiner, `container` → `page-container`.
- A opção padrão do `select` passa a ser um `ListItem` compacto (o texto longo quebra linha).
- Props desconhecidas de um campo convencional, antes descartadas, chegam à raiz `Field` (a `ref` segue no controle).
- As opções lidas por `optionLabel` e `optionValue` trazem o item original em `item`: quem compara a opção inteira (`toEqual`) vê a chave nova.
- A `CommandPalette` põe o comando destrutivo no fim do grupo e dos recentes.
- O fechar do `Chip` com texto se chama "Remover <texto>" (antes, "Remover"); o `closeLabel` vence.
- `confirm()` com `confirmLabel` vazio mostra o `messages.yes` em vez de um botão vazio.
- Os `data-*` de estado do kit e o `data-slot` na raiz de `Alert`, `Toast`, `SaveBar`, `AppBar`, `AppShell`, `Page`, `NavList`, `BottomNav`, `Confirmation`, `Popover` e `Tooltip` não podem mais ser sobrescritos pelas props do app (antes, um `data-tone`, `data-variant` ou `data-slot` passado pelo app vencia o do kit). O `role` do `Alert` também passa a ser do kit.
- `itemProps` segue uma base única de chaves que o app não troca em toda peça (`role`, `tabIndex`, `aria-disabled`, `aria-describedby`, `data-slot`, `data-variant`, `data-disabled`), somada ao estado de cada peça: no `Breadcrumbs`, na navegação e nas linhas da `DataTable`, essas chaves vindas do app deixam de valer.
- O `onClick` do `itemProps` das `Tabs` roda depois da escolha da aba (o `onValueChange` já foi chamado), como nas demais peças.
- `KitMessages` ganha duas chaves obrigatórias (`columnHint`, `chipCloseNamed`): quem tem catálogo próprio precisa traduzi-las.
