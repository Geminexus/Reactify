---
"@geminexus/reactify": minor
---

Densidade, padrões ajustáveis e mecanismos únicos: opções, menus, abas, nav e paleta seguem a densidade, os tempos que a pessoa percebe moram no `KitDefaults.Timing` e os mecanismos que o kit usa por dentro viram públicos em `helpers`.

**Quebra (antes da 1.0, entra como minor):** saem da raiz `useIsClipped`, `useSaveBarPlacement`, `visibleCount`, `navItemName`, `getDismissDirection`, `SUCCESS_VISIBLE_MS` e `TEXT_FILTER_DELAY_MS`; a `List` com densidade passa à escala da célula; a `DataTable` vira cartão abaixo de 48rem, com a variante `table-card:` no lugar do `@max-2xl:`. A lista completa, com o substituto de cada uma, está na seção "Quebra" no fim.

Densidade:

- Tokens novos de altura por papel, nos 19 blocos do `density.css`: `--density-item-height` (aba, item de nav, de menu e da paleta), `--density-option-height` (opção do `SelectField` e do `AutocompleteField`; 44px no celular e 28/32/36px a partir de `md`) e `--density-option-padding-y` (o respiro do `ListItem` nas opções e na paleta).
- Abas, itens da `NavList`, do flyout e da `AppBar`, itens de menu, do `ColumnMenu` e da paleta, o botão de fixar o rail da `Drawer` e as opções do `SearchField` e do `AutocompleteField` seguem a densidade; o item de menu troca a altura em `md`, não mais em `sm`.
- A `List` em linhas usa a escala da célula da `DataTable` (8, 12 e 16px em `compact`, `default` e `comfortable`); "Padrão" fica igual a sem escolha (12px). Com `{ mobile: v }`, a lista volta à subárvore acima do celular. A densidade da `List` vence o `KitDefaults.ListItem.density` nos itens das linhas. O raio do cartão da grade sai da variável `--list-card-radius`.
- `FieldBoxStyle.density` (o `Field.density` do `KitDefaults` e da `global`) e o `Skeleton.density` (presets `table`, `list` e `card`) aceitam valor por breakpoint.
- O erro do `Confirmation` e o esqueleto da paleta seguem a densidade; o `ChipGroup` sem `density` segue a subárvore.

Padrões:

- Chave `KitDefaults.Timing`: `debounce` (padrão 300 ms) e `success` (padrão 2000 ms); o `Timing.success` ganha leitores: o sucesso do `Button`, o envio do `FormBuilder` e o `useCopy`.
- A espera da digitação unificada em 300 ms: a busca do `AutocompleteField` e o `SearchField` eram 250 ms; o filtro de texto da `DataTable` já era 300. O `debounce` da instância (ou da chave `SearchField`) segue vencendo.
- O "feito" unificado em 2000 ms: o sucesso do `Button` e do envio do `FormBuilder` eram 1600 ms.
- `Toaster.actionDuration` (padrão 8000 ms): o tempo do toast com ação; o `duration` da chamada vence.
- O `TruncatedText` segue o `Tooltip.delay` e o grupo de dicas em volta.
- `DataTable.cardBelow` (`KitBreakpoint | false`, padrão `"md"`; também em `KitDefaults.DataTable` e no `Skeleton preset="table"`): o breakpoint de contêiner abaixo do qual a linha vira cartão, com a variante CSS `table-card:` para a classe só do cartão. A troca lê o `--container-kit-<bp>` do tema no CSS e no JS. `data-card-below` na raiz, em `dataTableStates` e `skeletonStates`.
- `DataTable.skeletonRows` (padrão: a página até 8) e `DataTable.divider` (`"line" | "none"`, sem o fio entre as linhas), também no `KitDefaults.DataTable`.
- A barra de ordem do cartão da `DataTable` fica numa linha que rola na horizontal, com esmaecimento na ponta; a rolagem lateral da tabela larga ganha o esmaecimento do `useScrollRegion`.
- `mergeSlotProps`: a chave `slotProps` aninhada mescla subpeça a subpeça (o `slotProps.filterOptions.slotProps` da `DataTable` não apaga mais o do `KitDefaults`).
- `maxLabels` no `select` (também em `KitDefaults.SelectField`): rótulos no gatilho do `multiple` antes do "+N".

Mecanismos (públicos em `helpers` e na raiz):

- `useCopy` (`CopyOptions`, `CopyState`): copiar com o estado "copiado" e o anúncio; o botão de copiar do `CodeBlock` usa o mesmo. Mensagens novas `copied` e `copyFailed`.
- `useElementMeasure`, `useHideClass`, `isExternalHref`, `matchActivePath` e o tipo `PathCandidate`.
- Já públicos e agora usados por todas as peças: `formatPlural` (todas as mensagens com contagem; "Mostrar 1.000 níveis ocultos" passa a formatar o número), `useAnnounce` (o contador dos campos não monta mais região viva própria) e `useDebouncedValue`/`useDebouncedCallback`.

Quebra (antes da 1.0, entra como minor):

- Saem da raiz do pacote, sem substituto público, porque eram mecanismo interno de uma peça: `useIsClipped` (use o `TruncatedText`), `useSaveBarPlacement` (a `Page` e o `FormBuilder` já posicionam a `SaveBar`), `visibleCount` e `navItemName` (use `messages.navItemWithCount(rótulo, contagem)`), `getDismissDirection` (interno do gesto do `Alert`). Os arquivos seguem nos subcaminhos `./components/*`, sem garantia.
- Saem sem substituto com o mesmo nome: `SUCCESS_VISIBLE_MS` (use `Timing.success` no `KitDefaults`) e `TEXT_FILTER_DELAY_MS` (use `Timing.debounce`).
- `KitMessages` ganha `copied` e `copyFailed`: só quebra quem tipa um catálogo completo; o `messages` é parcial; num idioma sem catálogo, os textos novos saem em pt-BR até traduzir.
- A `List` em linhas com densidade (a prop, o `KitDefaults.List`, um `data-density` de ancestral ou a `global`) passa da escala 4/8/12px à da célula, 8/12/16px; sem densidade nenhuma, segue em 12px. Dentro de uma `List` em linhas, a `density` própria do `ListItem` também passa à escala da célula (8/12/16px); o `ListItem` solto segue em 4/8/12px.
- `KitDefaults.ListItem.density` passa a alcançar as opções do `SelectField` e os itens da paleta (antes, `compact` fixo); `KitDefaults.Skeleton.density` chega ao esqueleto da paleta.
- `SearchField` com `Field.density` `comfortable` não troca mais o item da lista por `default`: o item segue o token de opção da subárvore. Sai a prop interna `listDensity` das opções de busca.
- O `Skeleton preset="list"` solto, sem densidade, passa de 8px para 12px por linha (a escala da célula, igual à `List`).
- Um objeto por breakpoint em `KitDefaults.global.density` agora chega aos campos e ao `Skeleton` (antes avisava e ficava no padrão).
- A `DataTable` vira cartão abaixo de 48rem de contêiner (`cardBelow="md"`), não mais de 42rem (672px, o `@2xl` do Tailwind): a tabela de 672 a 767px passa a cartão. A classe só do cartão troca o prefixo `@max-2xl:` pela variante `table-card:` (no `cellClassName`, no `rowClassName` e em `classNames.card`, `row`, `cell`, `totals` e `cardSort`).
- A barra de ordem do cartão não quebra mais em linhas: rola na horizontal.
- `mergeSlotProps`: um `slotProps` aninhado mescla por subpeça (antes, a camada mais forte vencia inteira).
- `ChipGroup` sem `density` segue o `data-density` do ancestral (antes, `default` fixo); o `Alert` do `Confirmation` deixa de ser `compact` fixo.
