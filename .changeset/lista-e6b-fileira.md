---
"@geminexus/reactify": minor
---

Fileira deslizante: `ScrollRow` e o mecanismo único de rolagem lateral.

- Novo: `ScrollRow` e `ScrollRowItem`, a fileira que rola na horizontal para chips, avatares, cards e capas. Setas sobrepostas às pontas, por breakpoint (`arrows`: `auto`, `always`, `never`; padrão `{ mobile: "never" }` sobre `auto`), gesto ou só setas (`swipe`, com arraste do mouse), passo de uma página alinhada a um item ou de um item (`step`), `snap`, item ativo centralizado (`centerActive`), sangria até a margem da página (`bleed`) e `gap` por breakpoint. Seleção opcional (`value`/`defaultValue`/`onValueChange`, marcada pelo `select()` do item), com foco itinerante: uma parada de Tab e as setas do teclado entre os itens (invertidas em RTL). O item ativo (o marcado, ou o link com `aria-current`) entra à vista na montagem, a cada troca e quando a largura muda. Com `arrows="always"`, a lista recua a largura da seta nas pontas, para a seta fixa não cobrir o primeiro e o último item. Customização por `classNames` (`viewport`, `list`, `item`, `scrollButton`), `slotProps.scrollButton`, `slots.scrollButton` (com `renderDefault`) e `KitDefaults.ScrollRow`; `scrollRowParts`, `scrollRowStates` e `scrollRowResponsiveProps`.
- Novo: `useScrollRegion` em `helpers`, para toda faixa que rola: mede as pontas (`data-scroll-start`/`data-scroll-end`), esmaece, dá um passo no sentido da leitura (RTL incluso), traz um item à vista rolando só a região e vira parada de Tab quando rola sem nada focável dentro.
- Esmaecimento único: o `scroll-fade-x`/`scroll-fade-y` com o token `--scroll-fade-size` (24px) em todo o kit. Ele abre aos poucos ao rolar e fica certo em RTL; nos primitivos `CodeBlock`, `Attachment` e `MessageScroller`, passa de até 40px para 24px.
- `Tabs`, `ButtonToggle`, `Stepper`, a tabela do `Markdown` e o corpo do `Dialog` usam o mesmo mecanismo, sem mudar a API. As setas das `Tabs` rolam até o limite de uma aba (não mais 80% da largura), espelham em RTL e a aba ativa entra à vista já na montagem, sem rolar a página e sem animar; o marcado do `ButtonToggle` e a etapa atual do `Stepper` também entram à vista sem animar na montagem. A rolagem pelas setas é suave, exceto com movimento reduzido. Novos `data-scroll-start`/`data-scroll-end` na `list` das `Tabs` e no `track` do `ButtonToggle`, listados em `tabsStates` e `buttonToggleStates`.
- `Page` e `Container` (com `gutters`) publicam a calha da página em `--page-gutter` (16px, 32px a partir de `md`).

Quebra:

- `KitMessages` ganha as chaves obrigatórias `scrollableRegion`, `scrollRowPrevious` e `scrollRowNext`. Só quebra quem tipa um catálogo completo como `KitMessages` (`satisfies KitMessages`); o `messages` do `KitProvider` é parcial e segue igual. Num idioma sem catálogo embutido, esses textos saem em pt-BR até você traduzi-los.
