---
"@geminexus/reactify": minor
---

Sobreposição e navegação sem estado no app: `Dialog`, `Confirmation`, `Popover`, `Tooltip`, `CommandPalette`, `Tabs`, `Pagination` e `Stepper` aceitam o modo não controlado, e o conteúdo fecha ou avança a peça por função. O `Stepper` vira assistente completo.

- **Quebra:** `Dialog.busy` virou `loading`. Migração: troque `busy={x}` por `loading={x}`; o `FormDialog` já passa o novo nome.
- **Quebra:** o `Dialog` repassa as props nativas (`id`, `data-*`, `aria-*`) ao popup. Quem passava algo desse tipo sem efeito passa a ver o atributo no popup.
- **Quebra:** a `Confirmation` chama `onOpenChange(false)` depois que o `onConfirm` termina (síncrono ou `Promise` resolvida). Migração: quem controlava e fechava no próprio `onConfirm` não muda nada; quem quer manter a caixa aberta depois de confirmar ignora esse pedido.
- **Quebra:** `Stepper.current` virou `value` (opcional) e `onStepChange` virou `onValueChange`, que também é chamado pelo Continuar, pelo Voltar e pelo `goTo`. Migração: `current="x"` vira `value="x"` (ou `defaultValue="x"`, para não controlar) e renomeie o callback.
- **Quebra:** `StepperProps` deixou de ser união discriminada, e `clickable` não exige mais o callback: sem `value`, o clique troca a etapa sozinho. `clickable` aceita também `"visited"`. Migração: tipo derivado com `Extract<StepperProps, { clickable: true }>` precisa ser revisto.
- **Quebra:** `stepStatuses` lê `StepConfig.done`: uma etapa passada com `done: false` vira `upcoming`. `stepperParts` ganhou `panel` e `actions` (um `Record<StepperPart, …>` exaustivo precisa das duas chaves).
- **Quebra:** os painéis das `Tabs` já visitados ficam montados por padrão (`keepMounted="visited"`): o estado do painel sobrevive à troca de aba, e os efeitos de montagem não rodam de novo ao voltar. Migração: `keepMounted={false}` (ou `Tabs: { keepMounted: false }` no `KitDefaults`) volta ao comportamento antigo. A aba com `href` segue a rota e não guarda o painel.
- **Quebra:** o `Tabs` de `./primitives` passa o `orientation="vertical"` ao Base UI (setas para cima e para baixo, `aria-orientation`). Quem usava o primitivo vertical com setas para a esquerda e a direita passa a usar para cima e para baixo.
- **Quebra:** dentro do `KitProvider`, as dicas formam um grupo: a vizinha abre sem atraso, e só uma fica aberta por vez. O grupo usa o `Tooltip.delay` dos padrões (300 ms), também nas dicas do primitivo (motivo do `ActionBar`, `SidebarMenuButton`), que antes esperavam 600 ms. Um `KitProvider` aninhado monta o próprio grupo, com o atraso dele. Migração: para manter duas dicas abertas, use `open` controlado.
- **Quebra:** a busca padrão da `CommandPalette` deixa de ser a pontuação aproximada: a busca inteira casa como trecho do rótulo, das `keywords` ou da `description`, ou, com várias palavras, cada palavra casa pelo começo de uma palavra ("excl ped" acha "Excluir pedido"). Os resultados ficam na ordem dos `groups`, com quem casa no rótulo primeiro. Ctrl+J, Ctrl+K, Ctrl+N e Ctrl+P deixam de navegar na lista; as setas seguem. Migração: para outra regra, passe `filter` em função.
- **Quebra:** a busca do motor de dados (`searchItems`, `useCollection`, `DataTable`, `List`) passa a casar também por palavras: com várias palavras, cada uma casa pelo começo de uma palavra de qualquer campo da busca. A frase inteira como trecho segue casando, então nada que achava some; pode achar mais.
- **Quebra:** `KitMessages` ganha as chaves `stepperBack`, `stepperNext` e `stepperFinish`. Quem tipa um objeto `KitMessages` completo à mão precisa delas.
- **Quebra (visual):** o rodapé do sheet do `Dialog` (o `DrawerFooter` de `./primitives`) e a tela cheia respeitam a área segura (`safe-area-inset-top` e `safe-area-inset-bottom`): em aparelho com entalhe ou barra de gestos, o título e as ações saem de baixo dela.
- Correção: a `Breadcrumbs` deixa de anunciar um nível do meio sem `href` como página atual; ele vira texto, e só o último nível é a página atual.
- Correção: na `Breadcrumbs`, um rótulo curto não corta mais sozinho no celular.
- Correção: o `Stepper` com a etapa atual inexistente ou desabilitada não lança mais no render: avisa em dev e mostra a primeira etapa habilitada; sem etapa habilitada, não desenha nada.
- Correção: um `confirm()` feito depois de um pedido que falhou não mostra mais o erro do pedido anterior.
- Novidades:
  - `Dialog`: `trigger`, `defaultOpen`, `children` e `actions` em função (`({ close }) => …`), `onSubmit(event, { close })` com o popup num `<form>`, `closable` e `onOpenChangeComplete`. Avisa em dev quando nunca abre e quando `closable={false}` com `persistent` e sem ações prende a pessoa;
  - `Confirmation`: `trigger`, `defaultOpen` e `onConfirm` assíncrono (carregando e erro na caixa);
  - `Popover`: `title` opcional com `label`, `children` em função, `defaultOpen`, `openOnHover` e `offset`; o primitivo exporta `PopoverClose`;
  - `Tooltip`: `align`, `open`/`defaultOpen`/`onOpenChange` e `openOnClick`;
  - `CommandPalette`: `open` opcional com `defaultOpen` e `trigger`, `keywords` e `description` nos comandos, `search`/`defaultSearch`/`onSearchChange`, `loading`, `filter` e `closeOnSelect`;
  - `Tabs`: `keepMounted`, `direction="vertical"` (volta à horizontal quando o contêiner fica abaixo de `md`), `align` e `slots.tab`;
  - `Pagination`: `defaultPage`, `disabled`, `density` e `rounded`;
  - `Stepper`: `defaultValue`, `StepConfig.done`, `StepConfig.clickable` e o assistente com `StepConfig.panel`, Voltar, Continuar e Concluir, `canAdvance`, `onFinish`, `keepMounted` e os rótulos nas `messages`.
