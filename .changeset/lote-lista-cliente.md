---
"@geminexus/reactify": minor
---

Lote de peças e ajustes para o cliente da Lista.

- **quebra** `Tabs`: a aba ativa passa a ser pintada no `color`, com padrão `primary` (como no `ButtonToggle`); `color="neutral"` devolve o desenho sem cor. Novo `slots.end`, conteúdo preso na ponta final da faixa.
- **quebra** `Metric`: com `onClick`, a métrica inteira vira um botão (como o link do `href`), com o rótulo como nome. Novos `layout="value-first"` (o número grande em cima) e `chevron={false}` para tirar a seta.
- `List`: `animate` (`false` desliga a presença, `"enter"` deixa só a entrada); rolagem infinita nos dois sentidos (`hasPrevious`, `onStartReached`, `loadingPrevious`) com a âncora do item do topo; `loadAhead` e `loadMoreSkeleton`; a promessa do callback vale como carga em voo, e só uma parte é pedida por vez.
- `ScrollIndex` (novo): índice de rolagem rápida com seções livres, clicável no mouse e de arrastar no toque, com o chip da seção, `onJump` para a lista carregada sob demanda e `indexPosition` para marcar os itens da `List` e da `DataTable`.
- `DataTable`: `pagination={false}` tira o rodapé; as props de fim da `List` ligam a rolagem infinita; o seletor de itens por página some com uma opção só; `scrollToTopOnPageChange`; `hideBelow` esconde a coluna abaixo de um breakpoint do contêiner; `minWidth` de coluna com prioridade de truncar.
- `QueryState`: a marca "Atualizando" fica por cima, sem empurrar o conteúdo; `isPlaceholderData` marca o dado de antes (`data-placeholder`). `List` e `DataTable` não marcam "Atualizando" enquanto carregam a parte de uma borda.
- `ExpandableText` (novo): texto recolhido com "Ler mais" e "Ler menos".
- `ChipGroup`: `wrap` por breakpoint; `wrap={false}` põe os chips numa linha só que rola de lado, com as pontas esmaecidas.
- `Avatar`: `href` (o avatar vira link pelo `linkRenderer`), tamanho livre em px (`size={56}`), `3xl` e `4xl`; a foto já em cache aparece sem piscar e a foto carrega só perto da área visível.
- `ListItem`: o título clicável corta em vez de estourar, e o título sozinho fica centrado na vertical.
- `EmptyState`: `layout="inline"`, uma linha apagada no lugar do quadro, aceito também no `empty` do `QueryState`, da `List` e da `DataTable`.
- `Image`: a reserva personalizada não herda o tamanho nem o respiro do ícone padrão.
- `Dialog`: `background` atrás do painel, `titleHidden` por breakpoint, maximizar do sheet controlado (`maximized`, `onMaximizedChange`, `defaultMaximized`), `useDialogControls` para o conteúdo agir no diálogo, `DialogFold` para a altura do sheet e a alça com área de toque maior.
- `Drawer`: `backdrop` da temporária (tela toda, só o conteúdo ou nenhum) e `background` atrás do painel.
- `Button`: `feedback` ao ativar, com vibração, animação `pop` e a camada `slots.feedbackEffect`; novas partes `feedbackContent` e `feedbackEffect`.
- `haptic` e `useHaptic` (novos): vibração do aparelho por nome (`tap`, `double`, `triple`, `long`) ou pela série crua da Vibration API, com nomes e desligamento pela chave `Haptics` do `KitDefaults`.
- Pacote inicial menor: o toast, os filtros e recursos opcionais da `DataTable`, os diálogos de ação e os hosts do confirm carregam sob demanda.
- Os decorators do Storybook (`storybook/decorators`) não gravam mais tamanho e densidade no `localStorage`.
