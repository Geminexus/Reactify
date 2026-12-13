# AvatarGroup

Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior,
separados por um fio da cor da superfície (num `Card`, a do cartão). Com
`max`, os que sobram viram "+N". É só composição: os filhos são `Avatar`.
No `xs` e no `sm`, as iniciais ficam numa letra só: a sobreposição cobriria
a segunda.

`max` e `size` aceitam padrão pelo `KitDefaults` (chave `AvatarGroup`),
junto de `className` e `classNames`.

```tsx
import { AvatarGroup } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `max` | `number` | — | Quantos avatares aparecem; o resto vira "+N", com o nome por extenso ("Mais 3 pessoas", a mensagem `avatarMore`). Padrão: todos. |
| `size` (aceita breakpoint) | `Responsive<AvatarSize>` | `"md"` | Tamanho de todos os avatares do grupo (e do "+N"); o do avatar vence. Aceita valor por breakpoint. |
| `label` | `string` | — | Nome acessível do grupo ("Responsáveis"). |
| `children` (obrigatória) | `ReactNode` | — | Os `Avatar` do grupo, na ordem em que aparecem. |
| `classNames` | `ClassNames<AvatarGroupPart>` | — | Classes por parte (`avatarGroupParts`): `more` (o "+N"). A raiz segue no `className`. |
| `slots` | `Slots<AvatarGroupSlots>` | — | Conteúdo do "+N" (`more`). O kit mantém a casa redonda no tamanho do grupo; o padrão (`renderDefault`) é o texto "+N" lido por extenso. Para torná-lo acionável, embrulhe o padrão num botão: o nome dele vem do anúncio. Dê ao botão `size-full rounded-full` para ele ocupar a casa inteira: a área de toque passa a ser o círculo, não só o texto "+N". @example slots={{ more: ({ hidden }, renderDefault) => ( <button type="button" className="size-full rounded-full" onClick={() => abrir(hidden)} > {renderDefault()} </button> ) }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

- `slots.more`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<AvatarGroupMoreVars>`

## Partes

- `classNames.more`

Tipos do kit citados: [AvatarGroupMoreVars](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupMoreVars.md), [AvatarGroupPart](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupPart.md), [AvatarGroupSlots](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupSlots.md), [AvatarSize](https://geminexus.github.io/Reactify/api/tipos/AvatarSize.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/AvatarGroup.json](https://geminexus.github.io/Reactify/api/AvatarGroup.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
