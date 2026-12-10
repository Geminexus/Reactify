---
"@geminexus/reactify": minor
---

Estados e semântica: vazio e erro por tipo, nível de título, cada conteúdo montado uma vez e tipos que seguem o elemento.

- `EmptyState` novo: vazio sem `query` (ícone, título em `ReactNode`, descrição, ação, `children`), com `frame` (`none`, `solid`, `dashed`; sem fio dentro de `Card`), `headingLevel`, `classNames` por parte, `emptyStateParts`, `emptyStateStates` e a chave `EmptyState` no `KitDefaults`.
- `QueryState` desenha o vazio, o erro e o sem acesso pelo `EmptyState`. Erro por tipo da falha (offline, rede, sessão expirada, sem acesso, não encontrado, servidor): título, dica, ícone e "Tentar de novo" só onde tentar de novo resolve. Props novas `error` (config ou função do `ErrorInfo`; `null` tira a parte, e uma `error.action` com `show: false` devolve o "Tentar de novo"), `frame` e `headingLevel`; partes `state` e `content`; `queryStateStates` com `data-error-kind` e `data-frame`. `List` e `DataTable` repassam o `error` pelo `slotProps.queryState`.
- `errorKind`/`ErrorKind` em `helpers`; tipo `HeadingLevel` (1–6) no vocabulário; mensagens e ícones (`offline`, `notFound`) dos tipos de erro; `navItemCount` nas mensagens.
- `headingLevel` em `Dialog` (caixa e sheet), `Popover`, `Page`/`PageHeader`, `Alert` e `Toast` (também na chave `Toast` do `KitDefaults`); no `Card`, de 1 a 6 (alarga o 2–4 de antes).
- `DataTable` no cartão: ordenar por botões na barra do cartão (crescente, decrescente, sem ordem), com "marcar a página" na mesma barra, também no esqueleto da primeira carga.
- `BottomNav`: `shortLabel` em `NavLink`, `NavGroup` e `NavAction` (rótulo curto na barra e na inicial do rail) e `more` (padrão `true`; também em `KitDefaults.BottomNav`) para tirar o "Mais".
- `Drawer` `end` com largura própria pelo token `--drawer-end-width` (cai na `--drawer-width`); a temporária mantém a largura do sheet.
- `Chip`: `disabled` do clicável aceita o motivo em texto (focável, dica no mouse, foco e toque), `slotProps.tooltip`, também na chave `Chip` do `KitDefaults`.
- `Button` com `href` e `target="_blank"` soma `noopener noreferrer` ao `rel` dado, sem repetir.

Quebra:

- `KitMessages` ganha `offlineTitle`, `offlineHint`, `networkErrorHint`, `serverErrorHint`, `sessionExpiredTitle`, `sessionExpiredHint`, `notFoundTitle`, `notFoundHint` e `navItemCount`; `sortAscending(column)`/`sortDescending(column)` viram `sortedAscending`/`sortedDescending` (strings só com a ordem); sai `noSort`. Só quebra quem tipa um catálogo completo ou passava as chaves antigas: o `messages` é parcial; num idioma sem catálogo, os textos novos saem em pt-BR até traduzir.
- `KitIconName` ganha `offline` e `notFound`: só quebra quem tipa o mapa completo; o `icons` é parcial.
- Vazio e erro: perdem o fio tracejado (fio cheio fora de cartão; sem fio e sem recuo lateral dentro); título no papel `text-title` e descrição `text-meta`; um corpo interno (`empty-state-body`) leva o recuo, e as partes internas trocam o `data-slot` `query-state-*` por `empty-state-*`. O "Tentar de novo" e a ação do app no erro ficam com contorno neutro (a ação do app era `flat primary`); a `destructive` mantém o tom, mas um `slotProps.action.color` do `KitDefaults` vence o `destructive`.
- Erro: 401, 404 e as falhas de rede, offline e servidor ganham título e dica próprios; 401 e 404 deixam de oferecer "Tentar de novo". O `errorMessage` fica `@deprecated` e troca só o título genérico (rede, servidor e desconhecido).
- Tipos do `QueryState`: `EmptyConfig` vira `Pick<EmptyStateProps, …>` (`title` e `description` em `ReactNode`; quem lia `.title` como `string` ajusta); `QueryStateSlots.error` recebe `kind`; `queryStateParts` ganha `state` e `content` (a ordem muda).
- `description` em `div`, não em `p`: `Dialog` (caixa e sheet), `Popover`, `PageHeader` e a dica (`hint`) dos campos.
- `DataTable` no cartão: sai a parte `cardLabel` (o rótulo da célula é um pseudo-elemento, estilizado por `table-card:before:` no `classNames.cell` ou no `cellClassName`) e o rótulo é só texto (`header` em nó, `slots.headerCell` e `headerClassName` não chegam a ele). `cardSort` passa a ser o `<thead>`, que vale também na tabela larga (a classe só do cartão leva a variante `table-card:`); `cardSelectAll` é o `<label>` da caixa do cabeçalho. Sai o seletor de ordem, com a opção "Sem ordenação"; a ordem por coluna escondida continua valendo, mas não aparece no cartão. A barra do cartão não é linha de cabeçalho para o leitor de tela (`role="none"`/`group`, sem `aria-sort`), e o botão de ordenar de coluna ordenada se chama "Cliente, crescente".
- `Pagination`: o resumo ("Página X de Y") fica sempre montado e passa de `display: none` a `sr-only` com a janela de números à vista; quem o mostrava com `sm:block` em `classNames.summary` soma `sm:not-sr-only`.
- Nav (`BottomNav`, `NavList`, `AppBar` e flyout): o nome acessível do item vem do conteúdo do rótulo mais a contagem ("Pedidos, 3 pendentes"), e não mais do `textValue`; o rótulo aparece uma vez só no DOM. O aviso de `textValue` ausente deixa de sair na `AppBar` e no flyout. No rail recolhido nada muda.
- Rótulo da `BottomNav`: quebra só entre palavras, e a palavra que não cabe corta com "…" (antes partia no meio); em nó, o WebKit corta seco. Cada palavra é um elemento: `getByText("Notas fiscais")` sobre a barra deixa de casar (use `getByRole("link", { name: … })`).
- `Button`: `ButtonProps` é só a forma de botão e o novo `ButtonLinkProps` é a de link (`href: string`, props e `ref` de `<a>`, sem `type`, `form` e `formAction`); sem `href`, `target`, `download`, `hrefLang` e `referrerPolicy` não compilam. Repassar um `href` opcional (`string | undefined`) não compila: use um ramo por elemento (`href === undefined ? <Button …/> : <Button … href={href} />`). Desabilitado ou carregando, o link desenha `<button>`, e é ele que o `ref` recebe.
- `Chip` tipa as props pelo elemento (estático `span`, `onClick` `button`, `href` `a`) e ganha o `ref` de cada um; props de `<a>` só no link e de formulário só no botão. O link desabilitado é um `span` sem as props de `<a>`.
- `Card` e `Drawer`: props e `ref` de `HTMLElement` (o `Card` declarava `div`); na `Drawer` temporária, vão ao painel do sheet.
