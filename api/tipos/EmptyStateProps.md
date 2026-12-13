# EmptyStateProps

As props do EmptyState. As nativas de `div` (`id`, `role`, `data-*`,
eventos, `ref`) vão à raiz.

```tsx
import type { EmptyStateProps } from "@geminexus/reactify";
```

## Definição

```ts
interface EmptyStateProps
  extends Omit<ComponentPropsWithRef<"div">, "title" | "children">, KitCommonProps {
  /** Ícone ou ilustração acima do título. Decorativo. */
  icon?: ReactNode;
  /** O que falta ("Nenhum pedido hoje"). `null` não desenha o título. */
  title: ReactNode;
  /** Por quê e o que fazer. Vai num `div`: aceita bloco (lista, link). */
  description?: ReactNode;
  /** A ação que resolve (uma `ActionConfig` sem `id`): botão, ou link com `href`. */
  action?: EmptyAction;
  /**
   * A forma (`EmptyLayout`): `block` (padrão), o quadro centralizado; `inline`,
   * uma linha apagada no lugar da lista, com o título e a descrição em
   * sequência, o ícone pequeno antes e a ação como link de texto. No
   * `inline`, a moldura e o `headingLevel` não valem.
   *
   * @example
   * <EmptyState layout="inline" title="Nenhuma música neste álbum." />
   */
  layout?: EmptyLayout | undefined;
  /**
   * Moldura (`EmptyFrame`). Padrão: `none` dentro de um `Card` (quadro dentro
   * de quadro não), `solid` fora; `dashed` só quando pedida (área de soltar).
   */
  frame?: EmptyFrame;
  /**
   * Nível do título (`h1`…`h6`), para ele entrar na navegação por títulos; a
   * página 404 do app usa `1`. Sem ele, o título é um `div`.
   */
  headingLevel?: HeadingLevel;
  /** Classes por parte (`emptyStateParts`); `content` é a faixa da ação e do conteúdo extra. */
  classNames?: ClassNames<EmptyStatePart>;
  /**
   * Props das subpeças (`EmptyStateSlotProps`), somadas às do kit: o botão da
   * ação (`action`: `variant`, `color`, `rounded`, `className`, `classNames`).
   * Numa instância ou em todas, pela chave `EmptyState` do `KitDefaults`.
   *
   * @example
   * <EmptyState title="Nenhum pedido" action={novo} slotProps={{ action: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<EmptyStateSlotProps>;
  /** Conteúdo extra abaixo da ação (um link de ajuda, um segundo botão). */
  children?: ReactNode;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [EmptyAction](https://geminexus.github.io/Reactify/api/tipos/EmptyAction.md), [EmptyFrame](https://geminexus.github.io/Reactify/api/tipos/EmptyFrame.md), [EmptyLayout](https://geminexus.github.io/Reactify/api/tipos/EmptyLayout.md), [EmptyStatePart](https://geminexus.github.io/Reactify/api/tipos/EmptyStatePart.md), [EmptyStateSlotProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateSlotProps.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/EmptyStateProps.json](https://geminexus.github.io/Reactify/api/types/EmptyStateProps.json).
