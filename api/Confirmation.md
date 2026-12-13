# Confirmation

A confirmação do kit: um `Dialog` com papel `alertdialog`, caixa centrada
também no celular, Cancelar e o botão de confirmar. É a mesma peça no
`confirm()` (`kind="confirm"`) e no "Descartar alterações?" do
`confirmOnClose` (`kind="discard"`, destrutiva, com os textos das
`messages`).

Partes (`confirmationParts`), com classe e slot:
- `title` e `description`: o slot troca o conteúdo dentro do título e da
  descrição do `Dialog`; o título continua nomeando o `alertdialog`;
- `cancel` e `confirm`: o slot troca o conteúdo dentro do botão, que
  continua com o clique e o foco do kit; a classe vai no botão;
- `confirmIcon`: o ícone do botão de confirmar. O padrão é `icons.delete`
  só quando `destructive`; o slot vale também num pedido não destrutivo;
- `error`: o detalhe dentro do aviso de erro (`error`); `null` deixa só o
  título.

Os slots em função recebem `{ kind, destructive }` e o `renderDefault`.

Subpeças (`slotProps`): `dialog` (a caixa), `confirmButton`, `cancelButton`
e `alert` (o erro). O caminho curto `classNames.confirm`, `cancel` e
`error` continua e soma ao `className` da subpeça. Props nativas e a `ref`
vão ao popup da caixa.

Padrões: a chave `Confirmation` do `KitProvider.defaults` e do
`KitDefaults` vale para as duas. O host do `confirm()` só existe no
`KitProvider` da raiz: para ele, os padrões precisam estar nesse provider
(ou ir na própria chamada, em `ConfirmOptions`). O "Descartar" é desenhado
dentro da árvore do `Dialog`: um `KitDefaults` em volta dele o customiza só
ali. Como é um `Dialog`, a chave `Dialog` dos padrões também chega nela.

Abre pelo `trigger` (não controlada) ou por `open`/`onOpenChange`. O
`onConfirm` em `Promise` deixa a caixa carregando; resolver fecha, e
rejeitar mostra o erro e deixa tentar de novo.

```tsx
import { Confirmation } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Confirmação aberta (controlada). Sem ela, a confirmação guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberta (não controlada). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre a confirmação (um `Button`); o `onClick` dele roda antes e, com `preventDefault`, ela não abre. Sem `open`, `defaultOpen` nem `trigger`, a confirmação nunca abre. |
| `kind` | `ConfirmationKind` | `"confirm"` | Qual pedido do kit ela atende; chega aos slots em `vars.kind`. Padrão: `confirm`. |
| `title` (obrigatória) | `string` | — | Pergunta; é o nome acessível do `alertdialog`. |
| `description` | `string` | — | Frase de apoio sob a pergunta. |
| `confirmLabel` (obrigatória) | `string` | — | Verbo do que acontece ("Excluir fatura"), nunca "OK". |
| `cancelLabel` | `string` | — | Rótulo de quem desiste. Padrão: o `cancel` das mensagens do kit. |
| `destructive` | `boolean` | `false` | Apaga ou interrompe: botão destrutivo, com o ícone `icons.delete`. Padrão: `false`. |
| `loading` | `boolean` | `false` | A ação de confirmar está em andamento: o botão de confirmar carrega (o rótulo não muda), e Cancelar, o X, o Esc e o clique fora não fecham. O `onConfirm` em `Promise` liga o carregando sozinho. |
| `error` | `ReactNode` | — | A ação falhou: um aviso `danger` abaixo da descrição, com o título `actionFailed` das mensagens e este conteúdo como detalhe (`true` mostra só o título). Os botões seguem ativos, para tentar de novo. Quando passado, vence o erro do `onConfirm` em `Promise`. |
| `className` | `string` | — | Classes extras no popup (a caixa), como o `className` do `Dialog`. |
| `classNames` | `ClassNames<ConfirmationPart>` | — | Classes por parte (`confirmationParts`). |
| `slots` | `ConfirmationSlots` | — | Conteúdo por parte (`confirmationParts`); ver `Confirmation`. |
| `slotProps` | `SlotProps<ConfirmationSlotProps>` | — | Props das subpeças do kit (`ConfirmationSlotProps`): `dialog`, `confirmButton`, `cancelButton` e `alert`. Aceita padrão pelo `KitDefaults` (chave `Confirmation`). @example <Confirmation title="Arquivar o pedido?" confirmLabel="Arquivar" onConfirm={archive} slotProps={{ confirmButton: { variant: "tonal" } }} /> |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar: o ativador, Cancelar, Esc, clique fora, o X e o fim do `onConfirm` (`false`). |
| `onConfirm` | `() => void \| Promise<unknown>` | Clique no botão de confirmar. Depois dele, a confirmação fecha (no não controlado) ou chama `onOpenChange(false)`. Em `Promise`, espera carregando: resolver fecha; rejeitar mantém aberta com o erro (`messages.actionFailed` e o detalhe do servidor, `errorDetail`), para tentar de novo. |

## Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.error`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.confirm`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.cancel`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.confirmIcon`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`

## Partes

- `className`
  - `data-fullscreen`: A caixa ocupa a tela inteira (o `fullscreen` da chave `Dialog` dos padrões).
  - `data-maximized`: O sheet do celular está maximizado (`slotProps.dialog.mobile` em `"sheet"`).
  - `data-sheet-dragging`: A alça do sheet está sendo arrastada (a altura segue o ponteiro).
  - `data-refused`: Uma tentativa de fechar foi recusada (carregando) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.
- `classNames.title`
- `classNames.description`
- `classNames.cancel`
- `classNames.confirm`
- `classNames.confirmIcon`
- `classNames.error`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ConfirmationKind](https://geminexus.github.io/Reactify/api/tipos/ConfirmationKind.md), [ConfirmationPart](https://geminexus.github.io/Reactify/api/tipos/ConfirmationPart.md), [ConfirmationSlotProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlotProps.md), [ConfirmationSlots](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlots.md), [ConfirmationVars](https://geminexus.github.io/Reactify/api/tipos/ConfirmationVars.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Confirmation.json](https://geminexus.github.io/Reactify/api/Confirmation.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
