# ListItemActions

Ações do item, na ponta. Com `actions`, desenha o `ActionMenu` do item,
nomeado por `messages.actionsOf(textValue)`; sem ele, são os `children`.
Desabilitado, ficam inertes e esmaecidas.

```tsx
import { ListItemActions } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |
| `actions` | `ReadonlyArray<ActionConfig>` | — |  |
| `menuProps` | `ListItemActionMenuProps` | — | Props do `ActionMenu` das `actions` (raio, classes); vem do `slotProps.actionMenu` da List. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ListItemActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ListItemActionMenuProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItemActions.json](https://geminexus.github.io/Reactify/api/ListItemActions.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
