# IconButtonProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface IconButtonProps extends ButtonOwnProps {
  /**
   * Só ícone: sempre (`"icon"`) ou num breakpoint (`{ mobile: "icon" }`, a
   * barra de ações que vira ícones no celular). Exige `aria-label`, que vira o
   * nome acessível do botão; por breakpoint, ele contém o texto do rótulo
   * visível (rótulo "Imprimir", `aria-label="Imprimir pedido"`), para quem
   * fala o que vê achar o botão (WCAG 2.5.3). Por breakpoint, o rótulo
   * (`children`) sai só na faixa do `icon` e fica o `prependIcon` (ou o
   * `appendIcon`); a altura
   * segue por CSS, mas a troca do conteúdo é por JS: no servidor vale o da
   * `base`, e a troca acontece na hidratação.
   */
  size: Responsive<ButtonSizeName>;
  "aria-label": string;
}
```

Tipos do kit citados: [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [ButtonSizeName](https://geminexus.github.io/Reactify/api/tipos/ButtonSizeName.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[ButtonProps](https://geminexus.github.io/Reactify/api/tipos/ButtonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/IconButtonProps.json](https://geminexus.github.io/Reactify/api/types/IconButtonProps.json).
