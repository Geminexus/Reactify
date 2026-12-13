# ToasterProps

```tsx
import type { ToasterProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão:
   * `bottom-right`. Abaixo de 600px o toast ocupa a largura da tela e só o
   * lado de cima ou de baixo vale.
   *
   * @example position={{ base: "bottom-center", md: "top-center" }}
   */
  position?: Responsive<ToastPosition>;
  /**
   * Distância da borda livre da tela: o kit soma a casca (`--shell-top`,
   * `--shell-bottom`) e a área segura (`--shell-left`, `--shell-right`), então
   * o toast nunca fica sob a app bar nem sob a `BottomNav`. Número (px),
   * texto CSS ou um valor por lado. Padrão: 24px; abaixo de 600px, o
   * `mobileOffset` (padrão 16px).
   */
  offset?: SonnerToasterProps["offset"];
  /** Como `offset`, para telas abaixo de 600px. Padrão: 16px. */
  mobileOffset?: SonnerToasterProps["mobileOffset"];
  /**
   * Tempo na tela do toast com `action`, em ms: o maior entre este e o
   * `duration`. Padrão 8000. O `duration` da chamada sempre vence. Com mais de
   * um host montado vale o maior `actionDuration` entre eles; um valor menor
   * que o padrão de 8000 só vale se algum host o configurar.
   *
   * @example <KitProvider toaster={{ actionDuration: 10000 }}>
   */
  actionDuration?: number;
  /**
   * Onde fica o botão de ação do toast: `"start"` (padrão) no início, ou
   * `"end"` no fim da linha (à direita no LTR), abaixo da descrição. A opção
   * `actionPlacement` do `toast(...)` e a chave `Toast` dos padrões vencem este valor.
   *
   * @example <KitProvider toaster={{ actionPlacement: "end" }}>
   */
  actionPlacement?: "start" | "end";
}
```

Tipos do kit citados: [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [ToastPosition](https://geminexus.github.io/Reactify/api/tipos/ToastPosition.md).

## Usado em

- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `toaster`

## Citado pelos tipos

[KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ToasterProps.json](https://geminexus.github.io/Reactify/api/types/ToasterProps.json).
