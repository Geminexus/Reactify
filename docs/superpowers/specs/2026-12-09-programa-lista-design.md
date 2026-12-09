# Programa: lacunas apontadas pelo app Lista

Data: 2026-12-09. Base: `@geminexus/reactify` 0.2.0 (`4d3b816f`).

Um app que usa o kit (a Lista de Músicas) contornou cerca de 2.300 linhas e 17
seletores internos do kit. Este programa triou os 30 apontamentos dele pela
**natureza** do defeito e varreu o kit inteiro atrás da mesma natureza. Cada
entrega corrige o conceito, não só o caso concreto. As ocorrências com
`arquivo:linha` estão no apêndice.

## Decisões do dono

1. **Duas portas nas peças de coleção.** A config continua servindo ao caso
   comum, em uma linha. A composição é a escotilha: `renderItem` devolve as
   peças compostas do kit (`ListItem`, `ListItemTitle`…), e o kit segue
   cuidando de `li`, teclado, foco e divisores. Vale para `List`, `Tabs`,
   `Nav`/`BottomNav`, `Breadcrumbs`, menus e a busca.
2. **`data-slot` é interno.** Ele sai da API pública. O ajuste oficial de uma
   parte é `classNames` (as `Parts`) ou a composição.
3. **Eventos completos.** Toda peça repassa props nativas e eventos à raiz, e
   todo item aceita eventos e atributos (por `itemProps` ou composição).
   Evento é forma de customizar comportamento.
4. **Corte das peças ausentes.** Entram `Avatar`, campo de busca com texto
   livre, rolagem infinita na `List`, nav da `AppBar` com `brandHref`, `Image`
   e `useOnline` com slot `banner`. Ficam fora o "voltar ao topo" (sai de
   graça da casca), o hero da `Page` e a aba única como título.
5. **Ritmo.** As entregas são rápidas e objetivas, porque o app precisa delas
   para as próximas telas. Não há e2e novo nem teste pesado.

## Contratos (o conceito que cada entrega cobra)

- **K1. Contrato de peça.**
  - A raiz recebe `className`, `ref` e as props nativas, com eventos.
  - Toda parte visível é alcançável por `classNames` ou por composição.
  - A subpeça recebe as partes do pai por chave aninhada.
  - Todo `data-*` de estado está em `<nome>States`.
  - Cada conteúdo é montado uma vez só; a posição por largura sai do CSS.
  - Título de cabeçalho aceita `headingLevel`.
  - O tipo das props segue o elemento renderizado.
  - `ReactNode` nunca vai dentro de `<p>`.
- **K2. Contrato de item.**
  - O conteúdo do item é `ReactNode`. `string` fica só onde serve de nome
    acessível ou de busca; nesse caso há um `textValue`.
  - Há `itemProps(item)` para eventos e atributos por item.
  - Há `renderItem` com as peças compostas onde a forma varia.
  - `disabled` vale `boolean | string` (o motivo) em todo item.
  - Toda superfície de uma família desenha a união inteira de tipos de item.
- **K3. Densidade e breakpoint.**
  - A densidade sempre herda a da subárvore (`inherit`).
  - A altura de controle sai do token de densidade.
  - O vocabulário de layout (`density`, `size`, `layout`, `columns`, `hide`,
    `iconOnly`) aceita valor por breakpoint.
- **K4. Padrões ajustáveis.** Tempo e limite que a pessoa percebe (debounce,
  "copiado", duração da ação do toast, atraso do tooltip) vão para o
  `KitDefaults`. Geometria interna continua constante.
- **K5. CSP estrita.**
  - O kit funciona com `style-src 'self'` e `script-src 'self'`.
  - CSS de terceiros vai no build.
  - O `nonce` do `KitProvider` chega ao Base UI.
  - A regra do SSR (`style-src-attr`) fica documentada.
- **K6. Casca.**
  - A geometria da casca (rolador, insets da `AppBar` e da `BottomNav`,
    safe-area) é publicada uma vez: variáveis no `:root` e um hook público.
  - Toda peça flutuante, sticky ou que observa rolagem a consome.
- **K7. Tema.**
  - Todo token ligado à marca deriva dela.
  - Os papéis tipográficos ficam completos (rótulo/eyebrow, código, caixa
    alta como token), e as peças usam o papel, não classe solta.
  - Há uma camada base opcional para `h1`–`h3`, `p`, `small`, `code` e `mark`.
- **K8. Mecanismo público.**
  - Cada ideia tem um mecanismo só, público em `helpers`: `useCopy`,
    `useAnnounce`, `useDebouncedValue`/`useDebouncedCallback`,
    `useScrollRegion`, `useInView` e plural (`formatPlural`) nas `messages`.
  - As peças passam a usá-lo.
  - Fecham-se os vazamentos pela raiz.

## Entregas (ordem: o que destrava o app primeiro)

Cada entrega tem spec própria (escritas todas antes dos planos), branch e PR.
Não há release por entrega: o lote inteiro sai numa release só, no fim, com o
sim do dono.

### E1. CSP e bugs pontuais (pequena)

- **K5:**
  - folha do sonner no `theme.css`;
  - `nonce` do `KitProvider` para o `CSPProvider` do Base UI;
  - regra do SSR no guia.
- **Bugs:**
  - o `CodeBlock` troca o `data-slot` da raiz e as ações param de flutuar;
  - `aria-live` montado junto com o texto, em 2 lugares;
  - mensagens sem plural ("1 caracteres");
  - as `Tabs` com `scrollIntoView` que esconde a aba sob a `AppBar`;
  - o `markdownStates` aponta a parte errada;
  - os presets `list`/`card` do `Skeleton` fixam a densidade;
  - a contagem da nav sai sem `formatCount` e sem teto 99+;
  - o `useAppShell().mainRef` não aponta o rolador real com `scroll="document"`.
- **Texto:**
  - o JSDoc do `KitProvider` sobre o `KitScript`;
  - o TSDoc do `Button` que induz a `render`.
- **Guarda:** o `theme.css` do `dist` contém `[data-sonner-toaster]`.

### E2. List e Nav (K1 + K2 nas peças que o app mais usa)

- **`List`:**
  - composição (`ListItem` e partes) e `renderItem`;
  - `itemProps`;
  - props nativas na raiz;
  - `status` montado uma vez;
  - mídia livre (tamanho ou sem caixa);
  - `ordered` (`ol`);
  - `title` e `description` como `ReactNode`;
  - `skeleton` e `slots` do `QueryState` repassados.
- **Nav:**
  - `onSelect` e props extras em todo item;
  - ação em todos os níveis;
  - a `BottomNav` desenha ação e mostra o motivo do desabilitado;
  - a `NavAction` aceita `badge`, `disabled` e `mobile`.
- **Guarda de contrato:** um teste unitário genérico que, para cada peça com
  fixture mínima, confere três coisas:
  - props nativas e eventos chegam à raiz;
  - todo `data-slot` emitido tem parte ou está na lista explícita de internos;
  - todo `data-*` de estado está em `States`.

  Entra com a `List` e a Nav e é estendido na E3b.

### E3. Casca e rolagem (K6)

- **Geometria da casca:**
  - variáveis no `:root`, para os portais herdarem;
  - hook público do rolador e dos insets.
- **Toaster:**
  - acima da `BottomNav`;
  - `position` por breakpoint.
- **Peças flutuantes e sticky:**
  - popovers e menus com `collisionPadding` pela `AppBar` e pela `BottomNav`;
  - safe-area na `AppBar`, no wrapper da nav do celular, no skip link e na
    `Drawer` temporária;
  - `scrollKey` que convive com roteador que restaura a rolagem;
  - o rolador de 70dvh da `DataTable` segue a casca.
- **Rolagem infinita:**
  - `useInView` público;
  - na `List`: `hasMore`, `onEndReached`, `loadingMore`, `loadMoreError` e
    `endLabel`.

### E3b. Contrato nas demais peças (K1 + K2, varredura)

- **K2:**
  - `label` como `ReactNode` com `textValue` em `Tabs`, `Breadcrumbs`,
    `ActionConfig`, `ButtonToggle`, `ChipGroup`, opções de campo, `Column` e
    `Metric`;
  - `itemProps` e `rowProps` na `DataTable`, nas `Tabs`, nos `Breadcrumbs` e
    nas ações;
  - `renderItem` em `Select`, `Radio` e `Checkbox`;
  - `disabled` com motivo em `Tabs`, `Stepper` e opções;
  - a `CommandPalette` respeita `destructive`.
- **K1:**
  - props nativas na raiz de `DataTable`, `Tabs`, `Metric` e `CommandPalette`;
  - subpeças recebem as partes do pai (`DataTable`, `Confirmation`,
    `FormGrid`, `ChipGroup`, `AutocompleteField`, `CommandPalette`…);
  - `Parts` e `States` completos;
  - a guarda da E2 cobre todas as peças.

### E4. Estados e semântica (K1)

- **`QueryState` e `Empty`:**
  - moldura configurável (`frame`);
  - `classNames` por parte separados do conteúdo;
  - `headingLevel`;
  - erro por tipo (rede, 5xx, 403, 404), com dica nas `messages`;
  - `EmptyState` público, sem query.
- **`headingLevel` em mais peças:** `Dialog`, `Popover`, `Page`, `Alert` e
  `Toast`.
- **Montagem única:** `DataTable` (cabeçalho, ordenação e "marcar página" em
  tabela e cartão), `Pagination` e `BottomNav`.
- **Tipos:**
  - `description` fora de `<p>`;
  - o tipo segue o elemento em `Chip`, `Card`, `Drawer` e `Button`.

### E5. Busca

- **Campo de busca** sobre o `Autocomplete` do Base UI:
  - Enter busca o texto (`onSubmit`) e a sugestão chama `onSelect`;
  - `value`/`onValueChange` sem reescrita ao fechar;
  - `loading` e `clearable`;
  - header e footer do painel alcançáveis pelo teclado;
  - `renderOption`;
  - debounce por prop.
- **Variante sublinhada** nos campos.
- **`AutocompleteField`:** ganha header e footer pelo mesmo painel.

### E6. Peças novas e Chip

- **`Avatar`:** tamanhos até `2xl`, anel, iniciais pelo nome e `srcSet`.
- **`Image`:** `aspect`, `fallback`, `rounded` e `srcSet`.
- **`List` grid:** mídia de capa.
- **`Chip`:** `size` com alvo de 44–52px e conteúdo centralizado.
- **`AppBar`:** nav no desktop e `brandHref`.
- **Rede:** `useOnline` e slot `banner` no `AppShell`.
- **`Metric`:** `label` como `ReactNode` e plural.

### E6b. Fileira deslizante

Pedido do dono em 2026-12-09: uma peça genérica para fileiras de chips,
avatares, cards e capas.

- **Rolagem:** setas automáticas, sempre visíveis ou escondidas, com valor
  por breakpoint. O item rola pelo dedo, pelo arraste ou só pelas setas.
- **Item ativo:** o item clicado ou ativo vai para o centro. A seleção é
  opcional (`value`/`onValueChange`).
- **Unificação do mecanismo de rolagem lateral:**
  - `useOverflowEdges`;
  - o esmaecimento das pontas;
  - o `scroll-fade-*` do shadcn;
  - o "trazer item à vista";
  - o passo de rolagem.

  `Tabs`, `ButtonToggle` e `Stepper` passam a usar esse mecanismo por dentro.
- **Fora:** autoplay, pontos de paginação e loop.

### E7. Tema e tipografia (K7)

- **Tokens da marca:** `--accent`, `--sidebar-accent` e
  `--brand-accent-foreground` derivam da marca. Há um guarda de colisão de
  matiz para `destructive` e `state-progress`, e um token de link.
- **Papéis tipográficos:** rótulo/eyebrow e código, com `text-transform` como
  token. O selo de contagem fica com um papel só.
- **Camada base opcional:** `h1`–`h3`, `p`, `small`, `code` e `mark`, com
  `--text-highlight`.

### E8. Densidade, padrões e mecanismos (K3 + K4 + K8)

- **Densidade:**
  - herdada nos 14 usos internos que a fixam;
  - altura por token nos 8 controles de altura fixa;
  - `Field` e `Skeleton` aceitam valor por breakpoint;
  - pendências 1 e 2 da config (a `List` com "Padrão" e com `{ mobile: v }`).
- **Padrões:** tempos no `KitDefaults` (debounce, "copiado", ação do toast,
  atraso do `TruncatedText` lido do `Tooltip`).
- **Mecanismos:**
  - hooks públicos de K8;
  - um sistema só de esmaecimento de rolagem;
  - fecham-se os vazamentos (`useIsClipped`, `useSaveBarPlacement`,
    `visibleCount`, `navItemName`, `NavIconBadge`).

### E9. Documentação completa

Site, stories e exemplos variados do que entrou, com crítica de UX em 390.

## Execução

- **Subagentes.** Um implementador por task (sonnet) e um revisor forte por
  task. Os minors se corrigem na própria task. Tasks com arquivos disjuntos
  rodam em paralelo (`make check:fast PATHS=…`).
- **Testes são secundários neste lote; a entrega é rápida.**
  - Por task, só o `make check:fast PATHS=…` (formatação, lint e tipos do
    que mudou).
  - Unitário só onde há lógica ou bug corrigido.
  - Os guardas genéricos (contrato de peça, folha do Toaster) cobrem as
    classes inteiras.
  - Nenhum e2e novo. Story nova só para peça visual nova, sem `play`.
  - Os PRs do lote se mesclam sem o `gate:full` (pulo explícito
    `GATE_SKIP`, autorizado pelo dono). A suíte roda de vez em quando, sem
    data fixa, e o `gate:full` é obrigatório antes da release final.
- **Documentação mínima por entrega.**
  - TSDoc das props novas.
  - A página do componente só no essencial (props e um exemplo), porque é dela
    que sai o guia do consumidor (`make docs:agent-guide`), lido pelo agente
    do app.
  - O resto fica para a E9.
- **API.** O kit está antes da 1.0, e o único consumidor é do próprio dono.
  Quebra de API ou de DOM entra direto, sem ciclo de depreciação (decisão do
  dono em 2026-12-09): raiz da `List`, `data-slot` renomeados, exports que
  vazam pela raiz, `BOTTOM_NAV_INSET`, `errorMessage`. Tudo fica registrado
  numa seção "Quebra" do changeset.

## Specs por entrega e resoluções entre elas

| Entrega | Spec |
| --- | --- |
| E1 | `2026-12-09-e1-csp-e-bugs-design.md` |
| E2 | `2026-12-09-e2-list-e-nav-design.md` |
| E3 | `2026-12-09-e3-casca-e-rolagem-design.md` |
| E3b | `2026-12-09-e3b-contrato-das-pecas-design.md` |
| E4 | `2026-12-09-e4-estados-e-semantica-design.md` |
| E5 | `2026-12-09-e5-busca-design.md` |
| E6 | `2026-12-09-e6-pecas-novas-design.md` |
| E6b | `2026-12-09-e6b-fileira-deslizante-design.md` |
| E7 | `2026-12-09-e7-tema-e-tipografia-design.md` |
| E8 | `2026-12-09-e8-densidade-padroes-mecanismos-design.md` |

A revisão cruzada das specs fixou estas resoluções. Elas valem sobre o texto
de cada spec.

- **R1. E0, as fundações, vêm primeiro.** Um PR pequeno antecipa o que várias
  entregas consomem:
  - `slotProps` e `PickDefaults` (E2, task 1);
  - `formatPlural` (E8 §3.1);
  - `KitDefaults.Timing` com `useDebouncedValue` e `useDebouncedCallback`
    (E8);
  - `useAnnounce` (E8).

  As outras entregas usam esses mecanismos e não criam variantes próprias.
- **R2. A rolagem lateral é da E6b.** O helper público é o `useScrollRegion`,
  e o `useOverflowEdges` fica interno. A fila de nav da `AppBar` (E6) usa o
  `useScrollRegion`. A lista de K8 passa a ter `useScrollRegion` no lugar de
  `useOverflowEdges`.
- **R3. O rótulo duplicado da `BottomNav` sai na E2,** com a técnica da E4: o
  negrito reservado vira `::after` com o texto, e o DOM fica com um nó só. A
  E4 não mexe mais na `BottomNav`.
- **R4. O `label` do `Metric` como `ReactNode` é da E3b.** A E6 fica só com o
  plural e o `order="value-first"`.
- **R5. O `--page-gutter` nasce na E3** (casca), antes da E6b, que o consome
  na sangria.
- **R6. Espera da digitação.** O `SearchField` tem prop própria. Na ausência
  dela, vale o padrão de `KitDefaults.Timing` (300 ms). `AutocompleteField` e
  `TableFilters` usam só o `Timing`.
- **R7. Bugs de layout sem `play`.** O vão da mídia alta (E2) e as ações do
  `CodeBlock` (E1) são conferidos uma vez com `make docs:shots`, sem teste
  novo de story, conforme o ritmo do lote.
- **R8. Ordem:** E0 → E1 → E2 → E3 → E3b → E4 → E5 → E6b → E6 → E7 → E8 →
  E9. A E6b vem antes da E6 porque a fila da `AppBar` usa o mecanismo dela. A
  E8 fecha o lote porque mexe em arquivos de quase todas as entregas.
- **R9. Decisões em aberto das specs.** O dono aprovou as recomendações em
  bloco (2026-12-09), salvo o que R10 e R11 ajustam.
- **R10. Primitivos `legacy`.** Primeiro tenta-se o ajuste de fora, pelos
  componentes do kit que usam o primitivo (ex.: `collisionPadding` na E3),
  sem editar o primitivo e portanto sem convertê-lo. Só se converte o que não
  tiver outro jeito.
- **R11. Maquetes.** Uma página de maquete por entrega visual (E6, E6b, E7),
  só com os itens que têm escolha real, aprovada de uma vez. Os demais itens
  visuais se implementam direto e o dono revisa nas capturas.

## Pendências da configuração do kit (handoff de 2026-12-09)

1. A `List` com "Padrão" (12px para 8px): E8, com decisão do dono.
2. A `List` com `{ mobile: v }`: E8.
3. O provider da raiz apaga `--brand`, `--font-*` e `data-density` postos pelo
   app no `<html>`: E3, com decisão do dono. A opção (b), em que o script
   registra o que escreveu, conversa com K6.
4. O e2e fraco do `ButtonToggle`: fica fora, porque o programa não amplia
   e2e.
5. O teto da `BottomNav` em `large`/`x-large`: fechado, salvo pedido do dono.

## Apêndice: ocorrências por natureza

A natureza A abaixo corresponde a K1 (partes); B, a K1 (semântica); C, a K2;
D, a K3; E, a K4; F, a K5; G, a K6; H, a K7; I, a K8. Caminhos relativos a
`packages/reactify/src/`.

### A. Parte sem porta de customização

- **Casos do relatório:** `List` (`list.tsx:164`, `:477`, `:499`, `:203`),
  `Empty` (`query-state.tsx:154`) e `Chip` com `items-start` (`chip.tsx:417`).
- **`data-slot` emitido fora de `Parts`:**
  - `list-item.tsx:188` e `:220`;
  - `stepper.tsx:521`, `:584`; `stepper-parts.tsx:39`, `:134`, `:136`, `:175`,
    `:181`;
  - `tabs.tsx:272` (indicador);
  - `field-frame.tsx:216`, `:223`, `:235`, `:248`, `:252`;
  - `code-block.tsx:118-126`;
  - `markdown-elements.tsx:400-401`;
  - `table-parts.tsx:64`, `:330`; `row-card.tsx:89`, `:117`;
  - `metric.tsx:263`;
  - `breadcrumbs.tsx:194`, `:251`;
  - `drawer.tsx:433`;
  - `nav-badge.tsx:68-77`; `nav-list.tsx:633`; `bottom-nav.tsx:135-136`;
  - `page.tsx:236`;
  - `query-state.tsx:155`, `:169`, `:323`, `:340`, `:382`;
  - `form-repeat.tsx:284`; `form-grid.tsx:151`;
  - `stepper-wizard.tsx:245`, `:254`.
- **`data-*` fora de `States`:**
  - `row-card.tsx:449`, `:451`; `row-radio.tsx:38`;
  - `field-frame.tsx:192`, `:528`;
  - `file-field.tsx:536`, `:542`;
  - `dialog.tsx:520`, `:588`; `dialog-internals.tsx:83`;
  - `drawer.tsx:422`, `:478`, `:659`;
  - `nav-list.tsx:308`, `:396`, `:547`;
  - `markdown.tsx:59-70`, que aponta a parte errada;
  - `data-variant` e `data-color` nunca listados (`button.tsx:386`,
    `chip.tsx:477`, `button-toggle.tsx:377`, `action-bar.tsx:266`,
    `card.tsx:715`).
- **Subpeça sem as partes do pai:**
  - `action-bar.tsx:312`, `:343`, `:357`;
  - `card.tsx:806`;
  - `chip-group.tsx:33`, `:123-139`;
  - `markdown-elements.tsx:368-371`;
  - `truncated-text.tsx:161`;
  - `data-table.tsx:684`, `:702`, `:719`; `table-parts.tsx:87`, `:253`, `:285`;
    `table-view.tsx:307`; `columns.tsx:192`, `:211`;
  - `list.tsx:355`, `:356`, `:365`, `:373`, `:468`;
  - `table-filters-panel.tsx:113`; `table-filters.tsx:410`, `:584`;
  - `query-state.tsx:158`, `:304-307`;
  - `confirmation.tsx:210`, `:236`;
  - `form-grid.tsx:96-101`, `:168-173`; `form-body.tsx:89`;
    `form-loading.tsx:82`; `form-dialog.tsx:319`;
  - `autocomplete-field.tsx:77-85`, `:434`;
  - `field-frame.tsx:340`;
  - `command-palette.tsx:260`, `:440-462`;
  - `page-header.tsx:76`;
  - `button-parts.tsx:275`.
- **Estilo estrutural fixo:**
  - `stepper-parts.tsx:284`;
  - `skeleton.tsx:336`;
  - `file-field.tsx:240`, `:285`, `:319`, `:625`;
  - `table-view.tsx:49`;
  - `drawer.tsx:438-447`;
  - `metric.tsx:252-256`.
- **Sem `Parts` nem `States`:** `Row`, `Col`, `Container`, `Stack` e
  `FormDialog`.
- **Sem `States`:** `Alert`, `Toast`, `Progress`, `QueryState`, `SaveBar`,
  `Metric`, `CodeBlock`, `TruncatedText`, `ActionMenu`, `ContextMenu`,
  `CommandPalette`, `Breadcrumbs`, `Popover`, `Tooltip`, `Confirmation`,
  `TableFilters`, `FormBuilder`, `Skeleton`, todos os `*Field`, `AppBar`,
  `AppShell`, `Page` e `SplitLayout`.

### B. Semântica e DOM

- **Montado duas vezes:**
  - `list.tsx:504`/`:519`;
  - `row-card.tsx:89`, `:117`, `:304`; `table-parts.tsx:330`;
  - `pagination.tsx:374`/`:382`;
  - `bottom-nav.tsx:217-222`; `nav-badge.tsx:45-49`.
- **Título sem nível:**
  - `Dialog` (`dialog.tsx:603`, `:713`) e `Popover` (`popover.tsx:134`):
    `h2` fixo;
  - `Page` (`page-header.tsx:120`): `h1` fixo;
  - `Alert` (`alert.tsx:582`), `Toast` (`toast.tsx:162`), `Empty`
    (`empty.tsx:65`) e `CodeBlock` (`code-block.tsx:106`): `div`;
  - `RepeatItem` (`form-repeat.tsx:278`);
  - seção da `NavList` (`nav-list.tsx:173`).
- **Tipo diferente do elemento:**
  - `chip.tsx:35`, `card.tsx:80`, `drawer.tsx:94`, `button.tsx:155`;
  - `description` dentro de `<p>`: `dialog.tsx:610`, `:720`;
    `popover.tsx:137`; `page-header.tsx:141`; `field-frame.tsx:494`;
  - `markdown-elements.tsx:245`.

### C. Coleção ou item fechado

- **`label`/`title` só `string`:**
  - `list.tsx:46`, `:48`;
  - `columns.tsx:14`;
  - `chip.tsx:28`;
  - `query-state.tsx:33-34`;
  - `tabs.tsx:28`;
  - `breadcrumbs.tsx:25`;
  - `action-config.ts:15`;
  - `button-toggle.tsx:39`;
  - `chip-group.tsx:20`;
  - `command-palette.tsx:60`;
  - `field-types.ts:111`, `:113`, `:120`;
  - `table-filters.tsx:35`;
  - `metric.tsx:18`, `:39`;
  - `nav.ts:10`, `:38`, `:58`, `:75`, `:90`, `:103`.
- **Sem props nem eventos por item:**
  - `list.tsx:107`, `:474-489`;
  - `list-item.tsx:14`;
  - `data-table.tsx:211`;
  - `tabs.tsx:26-47`;
  - `breadcrumbs.tsx:24-37`;
  - `action-config.ts:11-51`;
  - `button-toggle.tsx:35-49`;
  - `chip-group.tsx:16-30`;
  - `nav.ts:7-33`.
- **Sem props nativas na raiz:** `list.tsx:91`, `data-table.tsx:188`,
  `tabs.tsx:50`, `metric.tsx:37`, `command-palette.tsx:63`.
- **Sem `renderItem`:** `select-field.tsx:111-127`, `radio-field.tsx:101-125`,
  `checkbox-field.tsx:195-227`, `autocomplete-field.tsx:432-443`, `:494`.
- **`disabled` sem motivo:** `tabs.tsx:36`, `stepper.tsx:31`,
  `field-types.ts:115`.
- **Família desenhada pela metade:**
  - `bottom-nav.tsx:105-108`, `:121-141`;
  - `nav.ts:66`, `:78`, `:87-96`;
  - `nav-list.tsx:264-283`, `:572-597`, `:623-630`;
  - `command-palette.tsx:349`, `:425-470`.

### D. Densidade e breakpoint

- **Escalares no `KitDefaults`:** `kit-defaults.tsx:496` e `:532`.
- **`position` do Toaster escalar:** `toaster-host.tsx:14`.
- **Densidade fixa em uso interno:**
  - `skeleton.tsx:227`, `:244`, `:403`;
  - `list.tsx:365-370`;
  - `chip-group.tsx:187`;
  - `command-palette.tsx:260`, `:441`;
  - `autocomplete-field.tsx:78`, `:435`, `:494`;
  - `columns.tsx:211`;
  - `form-repeat.tsx:276`;
  - `confirmation.tsx:238`.
- **Altura fixa:**
  - `tabs.tsx:325`;
  - `nav-list.tsx:122`;
  - `action-menu-items.tsx:86`;
  - `command-palette.tsx:494`;
  - `select-field.tsx:116`;
  - `field-frame.tsx:30`;
  - `bottom-nav.tsx:70`;
  - `form-loading.tsx:101`.
- **Troca tabela/cartão fixa:** `row-card.tsx:32-34`.

### E. Comportamento fixo

- **Tempos:**
  - `autocomplete-field.tsx:94`;
  - `table-filters.tsx:238`;
  - `truncated-text.tsx:24`;
  - `button-parts.tsx:207`; `form-builder.tsx:258`;
  - `toast.tsx:37`;
  - `nav-list.tsx:443`.
- **Limites e esqueletos:**
  - `data-table.tsx:671`;
  - `select-field.tsx:87`;
  - `format.ts:154`;
  - `command-palette.tsx:260`;
  - `form-loading.tsx:97-104`.
- **Variantes fixas de botão interno:**
  - `action-bar.tsx:337-348`, `:381-398`;
  - `toast.tsx:172`;
  - `query-state.tsx:172`;
  - `stepper-wizard.tsx:246`, `:255`;
  - `confirmation.tsx:214-224`.

### F. CSP estrita

- **sonner:** `node_modules/sonner/dist/index.mjs:2-9`, `:457`.
- **Base UI:** `<style>` no `Select` e na `ScrollArea`
  (`@base-ui/react/utils/styles.mjs:6-11`), com nonce só via `CSPProvider`.
- **SSR com `style=""`:** inputs escondidos do Base UI e variáveis do kit
  (`split-layout.tsx:229-302` sem fallback, `progress.tsx:221-257`,
  `button.tsx:434`, `alert.tsx:557`…).

### G. Casca

- **Toaster fora da casca:** `kit-provider.tsx:442`.
- **Variáveis só na div da casca:** `app-shell.tsx:329`.
- **Volta ao topo incondicional:** `use-shell-main.ts:30-39`.
- **Positioners sem `collisionPadding`:** `popover.tsx:39`, `select.tsx:82`,
  `combobox.tsx:108`, `tooltip.tsx:46`, `dropdown-menu.tsx:44`,
  `context-menu.tsx:45`.
- **Rolador próprio da `DataTable`:** `table-view.tsx:61-64`.
- **Sem safe-area:** `app-bar.tsx:98-100`, `app-shell.tsx:348`, `:425`,
  `sheet.tsx:67`, `drawer.tsx:414-426`.
- **`mainRef` errado com `scroll="document"`:** `app-shell-context.ts:65-73`.

### H. Tema

- **Tokens literais que deveriam seguir a marca:** `tokens.css:235`, `:251`,
  `:295`, `:323`, `:333`, `:366`.
- **Neutros tingidos de azul:** `tokens.css:213-243`, `:307-329`.
- **Colisão de matiz com a marca:** `state-progress` (`:261`) e `destructive`
  (`:239`).
- **Link sem token:** `button.tsx:77`, `markdown-elements.tsx:189`,
  `columns.tsx:259`.
- **Caixa alta solta:** `chip.tsx:421`, `nav-list.tsx:175`, `command.tsx:118`,
  `table-header.ts:9`.
- **Selo de contagem com papéis diferentes:** `table-filters-panel.tsx:101`,
  `nav-badge.tsx:73`, `nav-list.tsx:637`, `tabs.tsx:411`,
  `stepper-parts.tsx:73`.
- **Código sem papel:** `markdown-elements.tsx:142`, `:223`,
  `code-block.tsx:166`, `questionnaire.tsx:176`.

### I. Mecanismos

- **Copiar e "copiado":** `code-block.tsx:98-131`, `button-parts.tsx:218-251`,
  `form-builder.tsx:256-259`.
- **`aria-live`:**
  - `field-frame.tsx:538`;
  - `query-state.tsx:376`;
  - `pagination.tsx:416`;
  - `table-parts.tsx:68`;
  - `calendar.tsx:450`;
  - `table-view.tsx:272-276`;
  - `button-parts.tsx:360-364`.
- **Debounce:** `table-filters.tsx:636-661`, `autocomplete-field.tsx:116-169`.
- **Região rolável com esmaecimento:**
  - `markdown-elements.tsx:393-409`;
  - `dialog.tsx:656-680`;
  - `tabs.tsx:225`, `:276-282`;
  - `stepper.tsx:355`, `:579-588`;
  - `button-toggle.tsx:164`;
  - `scroll-fade-*` do shadcn.
- **Foco depois de remover:** `alert.tsx:234-256`, `form-repeat.tsx:74-105`,
  `table-parts.tsx:142-146`, `use-row-focus.ts:17-60`.
- **Duplicados:** `isThenable` 3 vezes e `deepEqual` 2 vezes.
- **Plural à mão:** `messages.ts:397-404`, `:458-565`.
- **Vazam pela raiz:** `useIsClipped`, `useSaveBarPlacement`, `visibleCount`,
  `navItemName`, `NavIconBadge` e `BOTTOM_NAV_INSET`.
- **Genéricos que seguem internos:** `useOverflowEdges`, `useVisited`,
  `observeResize`, `useElementMeasure`, `isExternalHref`, `normalizePath`,
  `matchActivePath`, `createMask`, `PortalScope`, `useHideClass` e
  `useScreenName`.
