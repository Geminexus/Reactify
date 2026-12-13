# FieldPopupControls

O que o conteúdo em função do painel de sugestões (`popupHeader`,
`popupFooter`) recebe para agir no campo, sem estado no app.

```tsx
import type { FieldPopupControls } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldPopupControls {
  /** O texto no campo. */
  value: string;
  /** Fecha o painel; o foco volta ao campo. */
  close: () => void;
  /**
   * Apaga o texto digitado; o foco volta ao campo. No `autocomplete`, a
   * escolha feita (o valor) fica: sem texto digitado por cima dela, o campo
   * segue mostrando o rótulo da escolha.
   */
  clear: () => void;
  /** Põe o foco no campo. */
  focusInput: () => void;
}
```

## Citado pelos tipos

[FieldPopupContent](https://geminexus.github.io/Reactify/api/tipos/FieldPopupContent.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldPopupControls.json](https://geminexus.github.io/Reactify/api/types/FieldPopupControls.json).
