# SaveBar

```tsx
import { SaveBar } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `dirty` (obrigatória) | `boolean` | — | Há alteração não salva. Sem ela, a barra não desenha nada. |
| `saving` | `boolean` | — | Gravação em andamento: Descartar fica desabilitado e Salvar, carregando. Quando passado, vence o automático da `Promise` do `onSave`. |
| `placement` | `SaveBarPlacement` | `"bottom"` | Onde a pílula fica no contêiner que rola: centro-inferior (padrão), início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo (`bottom*`) ou no começo (`top`). |
| `persistent` | `boolean` | `false` | Fica à vista também sem alteração pendente, com "Alterações salvas" e os botões desabilitados: a pessoa vê o estado o tempo todo (editor, configurações). Sem ela, a barra só existe com `dirty` e, depois de um salvar que deu certo, confirma "Alterações salvas" por `Timing.success` (padrão 2000 ms) antes de sair. Padrão: `false`. |
| `warnOnUnload` | `boolean` | `true` | Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (o `useUnsavedChanges`). `false` desliga. Padrão: `true`. |
| `classNames` | `ClassNames<SaveBarPart>` | — | Classes por parte (`saveBarParts`); somam às do kit. |
| `slots` | `Slots<{ indicator: SaveBarSlotVars; text: SaveBarSlotVars; discard: SaveBarSlotVars; save: SaveBarSlotVars; }>` | — | Conteúdo das partes. Cada slot recebe `{ saving, saved }` e o padrão (`renderDefault`); `actions` não tem slot: troque `discard` e `save`. Sem alteração pendente (`saved`), só o slot em função é chamado; o nó fixo vale para o aviso de pendência. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSave` | `() => void \| Promise<unknown>` | "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em "salvando" até ela terminar (sem precisar de `saving`). |
| `onDiscard` | `() => void` | "Descartar": volta ao que estava salvo. |

## Slots

- `slots.indicator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`
- `slots.text`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`
- `slots.discard`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`
- `slots.save`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`

## Partes

- `className`
  - `data-placement` (`"bottom" | "bottom-start" | "bottom-end" | "top"`): A posição em vigor (`placement`).
  - `data-saving`: Gravando (`saving` ou a `Promise` do `onSave`).
  - `data-saved`: Sem alteração pendente: logo depois de salvar, ou sempre com `persistent`.
- `classNames.indicator`
- `classNames.text`
- `classNames.actions`
- `classNames.discard`
- `classNames.save`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SaveBarPart](https://geminexus.github.io/Reactify/api/tipos/SaveBarPart.md), [SaveBarPlacement](https://geminexus.github.io/Reactify/api/tipos/SaveBarPlacement.md), [SaveBarSlotVars](https://geminexus.github.io/Reactify/api/tipos/SaveBarSlotVars.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/SaveBar.json](https://geminexus.github.io/Reactify/api/SaveBar.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
