# FieldPopupContent

Conteúdo do cabeçalho ou do rodapé do painel de sugestões: um nó ou uma
função que recebe os `FieldPopupControls`. Fica fora da lista (não é lido
ao andar pelas setas) e é alcançável pelo Tab a partir do campo.

```tsx
import type { FieldPopupContent } from "@geminexus/reactify";
```

## Definição

```ts
type FieldPopupContent = ReactNode | ((controls: FieldPopupControls) => ReactNode);
```

Tipos do kit citados: [FieldPopupControls](https://geminexus.github.io/Reactify/api/tipos/FieldPopupControls.md).

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `popupHeader`, `popupFooter`
- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `popupHeader`, `popupFooter`

## Citado pelos tipos

[PopupContentConfig](https://geminexus.github.io/Reactify/api/tipos/PopupContentConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldPopupContent.json](https://geminexus.github.io/Reactify/api/types/FieldPopupContent.json).
