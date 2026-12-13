# AlertSlotMap

O que cada slot do Alert recebe (`slots`).

```tsx
import type { AlertSlotMap } from "@geminexus/reactify";
```

## Definição

```ts
interface AlertSlotMap {
  /** O conteúdo da casa do ícone: o ícone em vigor (o do tom, ou o `icon`). */
  icon: { tone: AlertTone; icon: ReactNode };
  /** O conteúdo do título, dentro do elemento do kit (o do `headingLevel`). */
  title: { title: ReactNode };
  /**
   * O X inteiro (com `closable`): `close` pede fechar como o X do kit (a
   * saída, o `onOpenChange`), e `label` é o nome acessível padrão dele.
   */
  close: { close: () => void; label: string };
}
```

Tipos do kit citados: [AlertTone](https://geminexus.github.io/Reactify/api/tipos/AlertTone.md).

## Usado em

- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `slots`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AlertSlotMap.json](https://geminexus.github.io/Reactify/api/types/AlertSlotMap.json).
