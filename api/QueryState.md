# QueryState

Decide o que a tela de uma query mostra: carregando (esqueleto), sem acesso
(403, sem tentar de novo), erro (com "Tentar de novo" se há `refetch`), vazio
ou o conteúdo. Com dado em tela e nova busca em andamento, o conteúdo fica e
aparece a marca "Atualizando" (anunciada por uma região que já existe antes).

```tsx
import { QueryState } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `query` (obrigatória) | `DataStateInput<T>` | — | Estado da busca (`DataStateInput`): o resultado do TanStack Query serve direto. Só `status` é obrigatório; sem `refetch`, o erro não oferece "Tentar de novo". |
| `isEmpty` | `(data: T) => boolean` | — | Diz se o dado, já carregado, conta como vazio. Padrão: lista vazia, `null` ou `undefined`. |
| `empty` | `EmptyConfig` | — | O que o vazio mostra. Padrão: o `emptyTitle` das mensagens. |
| `errorMessage` | `string` | — | Texto do erro; sem ele, o `loadError` das mensagens do kit. |
| `skeleton` | `ReactNode \| SkeletonPreset` | — | Esqueleto: um nó (fica numa região "Carregando") ou o objeto de um preset (`{ preset: "list" }`), que já anuncia. O nó `<Skeleton preset>` também já anuncia e entra sem a região de fora. Sem ele (`undefined`), um bloco genérico; `null` ou `false`, nenhum esqueleto (nada é desenhado). |
| `slots` | `QueryStateSlots` | — | Conteúdo de cada estado (`QueryStateSlots`). |
| `children` (obrigatória) | `(data: T) => ReactNode` | — | Desenha o conteúdo com o dado carregado (e não vazio). |
| `className` | `string` | — | Classes extras na raiz do estado que está em tela (o vazio, o erro, o esqueleto ou o envoltório do conteúdo). |
| `classNames` | `ClassNames<QueryStatePart>` | — | Classes por parte (`queryStateParts`) dos estados de vazio e de erro: `icon`, `title`, `description` e `action`. No erro com o dado antigo em tela, `title` e `action` vão ao aviso e ao botão de tentar de novo, e `description` ao detalhe. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

## Eventos

Sem eventos próprios.

## Slots

- `slots.loading`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<Record<string, never>>`
- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ config: EmptyConfig; }>`
- `slots.error`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ error: unknown; detail?: string \| undefined; refetch?: (() => unknown) \| undefined; }>)`
- `slots.forbidden`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ error: unknown; }>`

## Partes

- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.action`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [QueryStatePart](https://geminexus.github.io/Reactify/api/tipos/QueryStatePart.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/QueryState.json](https://geminexus.github.io/Reactify/api/QueryState.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
