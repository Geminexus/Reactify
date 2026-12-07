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
| `classNames` | `ClassNames<CommandPalettePart>` | — | Classes por parte (`commandPaletteParts`): `input` (o campo de busca), `close` (o botão Fechar), `list` (a rolagem dos comandos), `group` (cada grupo, com o título), `item` (cada comando), `empty` (o "nenhuma ação encontrada") e `shortcut` (cada tecla do atalho). O popup muda de posição e de altura do item a partir de `md` (768px) e de largura a partir de `sm` (640px): para vencer, use a mesma variante (`md:top-8`). |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (atalho, ativador, Esc, escolha de um comando). |
| `onSearchChange` | `(search: string) => void` | A cada tecla na busca. Com `filter={false}`, é aqui que o app busca no servidor e devolve os `groups` já filtrados. Com a busca não controlada, fechar a paleta limpa o texto e chama `onSearchChange("")`. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.input`
- `classNames.close`
- `classNames.list`
- `classNames.group`
- `classNames.item`
- `classNames.empty`
- `classNames.shortcut`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [CommandGroupConfig](https://geminexus.github.io/Reactify/api/tipos/CommandGroupConfig.md), [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md), [CommandPalettePart](https://geminexus.github.io/Reactify/api/tipos/CommandPalettePart.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/CommandPalette.json](https://geminexus.github.io/Reactify/api/CommandPalette.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
