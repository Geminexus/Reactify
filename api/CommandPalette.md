# CommandPalette

Paleta de comandos: busca e executa ações de qualquer ponto. Abre e fecha
com Ctrl+K / ⌘K (desligue com `shortcut={false}`), também com o foco num
campo de texto: é o atalho de costume. Quem já tratou a tecla antes (um
editor que usa Ctrl+K para link, com `preventDefault`) tem prioridade.

Guarda o próprio estado (aberta e busca): o atalho e o `trigger` bastam,
sem `useState` no app. O par `open`/`onOpenChange` e o par
`search`/`onSearchChange` controlam quando o app precisa; a busca não
controlada limpa ao fechar.

A busca filtra pelo rótulo, pelas `keywords` e pela `description` em
texto, sem caixa nem acento; com `filter={false}`, `onSearchChange` e
`loading`, a busca é do servidor. Enter executa o comando ativo e fecha
(`closeOnSelect={false}` mantém aberta). O botão Fechar, Esc ou clique fora
fecham, e o foco volta para onde estava. No celular a caixa fica no alto da
tela, longe do teclado virtual. Só Ctrl+K / ⌘K puro conta: com Shift ou Alt
junto, a tecla é de outro dono.

`closeOnSelect`, `className` e `classNames` aceitam padrão pelo
`KitProvider` e pelo `KitDefaults` (chave `CommandPalette`); as classes
somam às da instância.

```tsx
import { CommandPalette } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `groups` (obrigatória) | `ReadonlyArray<CommandGroupConfig>` | — | Grupos de comandos. O `id` de cada comando é único na paleta inteira. |
| `recent` | `ReadonlyArray<string>` | `[]` | Ids dos comandos usados por último, do mais recente ao mais antigo. Vão para o grupo "Recentes", no topo, e saem do grupo de origem para não aparecerem duas vezes. Id que não existe (ou de comando oculto) é ignorado. |
| `open` | `boolean` | — | Paleta aberta (controlado). Sem ela, a paleta guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberta (não controlado). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre a paleta (um `Button`): o `onClick` dele roda antes e, com `preventDefault`, a paleta não abre; o foco volta a ele ao fechar. |
| `search` | `string` | — | Texto da busca (controlado). |
| `defaultSearch` | `string` | `""` | Texto inicial da busca (não controlado). Padrão `""`. |
| `loading` | `boolean` | `false` | Busca em andamento (no servidor): a lista dá lugar a um esqueleto que anuncia "Carregando", e o "nenhuma ação encontrada" espera. |
| `filter` | `boolean \| ((item: CommandItemConfig, search: string) => boolean)` | `true` | Como a busca filtra. `true` (padrão): no rótulo, nas `keywords` e na `description` em texto, sem caixa nem acento, a busca inteira casa como trecho de um deles ou, com várias palavras, cada palavra casa pelo começo de uma palavra de qualquer um deles ("excl ped" acha "Excluir pedido"). `false`: os grupos aparecem como vieram (o servidor já filtrou). Uma função decide por comando. Com a busca vazia, tudo aparece. |
| `closeOnSelect` | `boolean` | `true` | Fecha a paleta depois de executar um comando. Padrão `true`; `false` deixa a pessoa executar vários em seguida. |
| `placeholder` | `string` | — | Texto do campo de busca vazio. Padrão: o `commandPalettePlaceholder` das mensagens. |
| `shortcut` | `boolean` | `true` | Liga o atalho Ctrl+K / ⌘K. |
| `className` | `string` | — | Classes extras no popup da paleta (o quadro do diálogo). |
| `classNames` | `ClassNames<CommandPalettePart>` | — | Classes por parte (`commandPaletteParts`): `input` (o campo de busca), `close` (o botão Fechar), `list` (a rolagem dos comandos), `group` (cada grupo, com o título), `groupHeading` (o texto do título do grupo), `item` (cada comando), `empty` (o "nenhuma ação encontrada") e `shortcut` (cada tecla do atalho). O popup muda de posição e de altura do item a partir de `md` (768px) e de largura a partir de `sm` (640px): para vencer, use a mesma variante (`md:top-8`). |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada comando (a opção da lista): eventos, `data-*`, `aria-*`, `className`. O kit vence no estado (`role`, `aria-*`, `data-*` dos `States`); `className` soma; o clique do kit roda antes do seu. Com `href`, vão para a opção, não para o link escondido. @example itemProps={(command) => ({ "data-testid": `comando-${command.id}` })} |
| `slotProps` | `SlotProps<CommandPaletteSlotProps>` | — | Props das subpeças do kit (`CommandPaletteSlotProps`): `listItem`. Aceita padrão pelo `KitDefaults` (chave `CommandPalette`); a instância vence. @example <CommandPalette groups={groups} slotProps={{ listItem: { density: "default" } }} /> |
| `slots` | `Slots<CommandPaletteSlotMap>` | — | Conteúdo de partes: `empty` (o texto do "nenhuma ação encontrada"), `footer` (rodapé sob a lista, como uma linha de atalhos) e `item` (o conteúdo de cada comando: um selo ao lado, outro desenho inteiro). O `empty` e o `item` aceitam função com `renderDefault`. No `item`, o kit mantém a opção em volta: o papel, a seleção pelas setas, o `aria-keyshortcuts`, a escolha e o link do `href`; o nome acessível sai do conteúdo do slot (ou do `textValue`, com rótulo em nó). @example slots={{ footer: <p className="p-2 text-meta">Enter executa</p> }} slots={{ item: ({ item }, renderDefault) => item.id === "export" ? <>{renderDefault()}<Badge>novo</Badge></> : renderDefault() }} |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (atalho, ativador, Esc, escolha de um comando). |
| `onSearchChange` | `(search: string) => void` | A cada tecla na busca. Com `filter={false}`, é aqui que o app busca no servidor e devolve os `groups` já filtrados. Com a busca não controlada, fechar a paleta limpa o texto e chama `onSearchChange("")`. |

## Slots

- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<undefined>`
- `slots.footer`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<undefined>`
- `slots.item`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<CommandPaletteItemSlot>`

## Partes

- `classNames.input`
- `classNames.close`
- `classNames.list`
- `classNames.group`
- `classNames.groupHeading`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: o comando apaga ou interrompe (`destructive`); `default`: os demais.
  - `data-selected`: Comando ativo (a seta ou o ponteiro o marcou).
  - `data-disabled`: Comando desabilitado ou em andamento.
- `classNames.empty`
- `classNames.shortcut`

Tipos do kit citados: [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [CommandGroupConfig](https://geminexus.github.io/Reactify/api/tipos/CommandGroupConfig.md), [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md), [CommandPaletteItemSlot](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteItemSlot.md), [CommandPalettePart](https://geminexus.github.io/Reactify/api/tipos/CommandPalettePart.md), [CommandPaletteSlotMap](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteSlotMap.md), [CommandPaletteSlotProps](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/CommandPalette.json](https://geminexus.github.io/Reactify/api/CommandPalette.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
