# RepeatItemActions

O contexto do item mais o que as ações dele podem fazer na lista.

```tsx
import type { RepeatItemActions } from "@geminexus/reactify";
```

## Definição

```ts
interface RepeatItemActions<T> extends RepeatItemContext<T> {
  /**
   * Copia o item logo depois dele e leva o foco ao primeiro campo da cópia.
   * Sem efeito no `max`, só leitura ou desabilitado. Campo `file`: a cópia leva
   * só os `ExistingFile` (já enviados); os `File` escolhidos agora ficam de
   * fora, porque o envio deles é por caminho e não acompanha a cópia.
   */
  duplicate(): void;
  /** Leva o item à posição `to` (de 0); o foco acompanha o item. */
  move(to: number): void;
  /** Tira o item (sem efeito no `min`). */
  remove(): void;
}
```

Tipos do kit citados: [RepeatItemContext](https://geminexus.github.io/Reactify/api/tipos/RepeatItemContext.md).

## Citado pelos tipos

[RepeatOf](https://geminexus.github.io/Reactify/api/tipos/RepeatOf.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/RepeatItemActions.json](https://geminexus.github.io/Reactify/api/types/RepeatItemActions.json).
