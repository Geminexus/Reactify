# CommandItemConfig

Um comando: a ação de sempre (`ActionConfig`) e, opcionais, o atalho que o
app já liga a ela, sinônimos para a busca e uma segunda linha. A paleta só
mostra o atalho; quem o escuta é o app.

Com `href` (da `ActionConfig`), escolher o comando segue o link pelo
`linkRenderer` na mesma aba. Abrir em nova aba (Ctrl/⌘+clique, botão do
meio) não é suportado: o clique chega ao item da lista, não ao link.

```tsx
import type { CommandItemConfig } from "@geminexus/reactify";
```

## Definição

```ts
type CommandItemConfig = ActionConfig & {
  /** Teclas do atalho, na ordem em que se apertam (`["Ctrl", "Shift", "N"]`). */
  shortcut?: ReadonlyArray<string>;
  /**
   * Sinônimos para a busca, nunca mostrados: com `["remover", "apagar"]`,
   * "remover" acha "Excluir pedido".
   */
  keywords?: ReadonlyArray<string>;
  /**
   * Segunda linha do comando, sob o rótulo. Em texto, também entra na busca.
   * No comando desabilitado com motivo, a segunda linha é o motivo.
   */
  description?: ReactNode;
};
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md).

## Usado em

- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `filter`

## Citado pelos tipos

[CommandGroupConfig](https://geminexus.github.io/Reactify/api/tipos/CommandGroupConfig.md), [CommandPaletteItemSlot](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteItemSlot.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CommandItemConfig.json](https://geminexus.github.io/Reactify/api/types/CommandItemConfig.json).
