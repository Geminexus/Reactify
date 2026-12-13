# DialogControls

O que o conteúdo em função recebe para agir no diálogo.

```tsx
import type { DialogControls } from "@geminexus/reactify";
```

## Definição

```ts
interface DialogControls {
  /**
   * Fecha o diálogo. É um fechar explícito, como o Cancelar: não passa pelo
   * `confirmOnClose`.
   */
  close: () => void;
  /** Se o diálogo está em forma de bottom sheet (celular, com `mobile="sheet"`). */
  sheet: boolean;
  /** Se o sheet ocupa a tela inteira; na caixa, sempre `false`. */
  maximized: boolean;
  /**
   * Se a pessoa está puxando a alça para cima (o sheet cresce com o dedo e
   * ainda não foi solto): para adiantar o que só aparece maximizado, antes do
   * soltar. Volta a `false` ao soltar ou cancelar; na caixa, sempre `false`.
   */
  expanding: boolean;
  /**
   * Maximiza (`true`) ou volta à altura do conteúdo (`false`), como a alça.
   * Na caixa, não faz nada. Com `maximized` controlado, só avisa o app.
   */
  setMaximized: (maximized: boolean) => void;
}
```

## Usado em

- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `onSubmit`

## Citado pelos tipos

[DialogContent](https://geminexus.github.io/Reactify/api/tipos/DialogContent.md), [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DialogControls.json](https://geminexus.github.io/Reactify/api/types/DialogControls.json).
