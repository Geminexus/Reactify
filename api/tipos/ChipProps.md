# ChipProps

As props do Chip, pela forma: estático (`<span>`), botão (`onClick`) ou
link (`href`). Cada forma aceita as props nativas e o `ref` do elemento que
desenha. As de `<a>` (`target`, `download`, `hrefLang`, `referrerPolicy`)
só compilam no link (o `rel` é atributo global no React e vale em todas), e
as de formulário (`type`, `form`, `formAction`), só no botão. O link
desabilitado desenha um `<span>`, que é o que o `ref` recebe nele.

```tsx
import type { ChipProps } from "@geminexus/reactify";
```

## Definição

```ts
type ChipProps = ChipBaseProps & (ChipStatic | ChipButton | ChipLink);
```

Tipos do kit citados: [ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [ChipButton](https://geminexus.github.io/Reactify/api/tipos/ChipButton.md), [ChipLink](https://geminexus.github.io/Reactify/api/tipos/ChipLink.md), [ChipStatic](https://geminexus.github.io/Reactify/api/tipos/ChipStatic.md).

## Citado pelos tipos

[AutocompleteFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/AutocompleteFieldSlotProps.md), [DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md), [TableFiltersSlotProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersSlotProps.md), [TagsFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/TagsFieldSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipProps.json](https://geminexus.github.io/Reactify/api/types/ChipProps.json).
