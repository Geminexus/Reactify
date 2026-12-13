# SaveBar

Barra de salvar em pílula: indicador, texto e os botões Descartar e Salvar,
numa região nomeada que só existe com `dirty`. Fica `sticky` no contêiner
que rola (o `main` do `AppShell` ou o documento) e, no celular, acima da
`BottomNav` (a folga que o `main` reserva embaixo vale para ela). A `Page`
(`saveBar`) e o `FormBuilder` (`saveBar`) a montam; sozinha, ponha-a no fim
do conteúdo. Com um rascunho fora do formulário, o `useDraft` (de
`helpers`) dá o `dirty`, o `onDiscard` (`reset`) e a base depois de salvar
(`commit` com o que foi enviado).
`className`, `classNames`, `slots` e `placement` aceitam padrão pelo
`KitDefaults` (chave `SaveBar`).

```tsx
import { SaveBar } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `dirty` (obrigatória) | `boolean` | — | Há alteração não salva. Sem ela, a barra não desenha nada. |
| `saving` | `boolean` | — | Gravação em andamento: Descartar fica desabilitado e Salvar, carregando. Quando passado, vence o automático da `Promise` do `onSave`. |
| `placement` | `SaveBarPlacement` | `"bottom"` | Onde a pílula fica no contêiner que rola: centro-inferior (padrão), início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo (`bottom*`) ou no começo (`top`). |
| `classNames` | `ClassNames<SaveBarPart>` | — | Classes por parte (`saveBarParts`); somam às do kit. |
| `slots` | `Slots<{ indicator: { saving: boolean; }; text: { saving: boolean; }; discard: { saving: boolean; }; save: { saving: boolean; }; }>` | — | Conteúdo das partes. Cada slot recebe `{ saving }` e o padrão (`renderDefault`); `actions` não tem slot: troque `discard` e `save`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSave` | `() => void \| Promise<unknown>` | "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em "salvando" até ela terminar (sem precisar de `saving`). |
| `onDiscard` | `() => void` | "Descartar": volta ao que estava salvo. |

## Slots

- `slots.indicator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`
- `slots.text`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`
- `slots.discard`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`
- `slots.save`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`

## Partes

- `className`
  - `data-placement` (`"bottom" | "bottom-start" | "bottom-end" | "top"`): A posição em vigor (`placement`).
  - `data-saving`: Gravando (`saving` ou a `Promise` do `onSave`).
- `classNames.indicator`
- `classNames.text`
- `classNames.actions`
- `classNames.discard`
- `classNames.save`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SaveBarPart](https://geminexus.github.io/Reactify/api/tipos/SaveBarPart.md), [SaveBarPlacement](https://geminexus.github.io/Reactify/api/tipos/SaveBarPlacement.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/SaveBar.json](https://geminexus.github.io/Reactify/api/SaveBar.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
