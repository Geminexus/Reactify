# TimelineItem

Um ponto da linha do tempo.

```tsx
import type { TimelineItem } from "@geminexus/reactify";
```

## Definição

```ts
interface TimelineItem {
  /** Chave estável do ponto. */
  id: string;
  /** O que aconteceu ("Pedido enviado"). */
  title: ReactNode;
  /** Quando: um texto, ou um `RelativeTime`. */
  time?: ReactNode | undefined;
  /** O detalhe, em uma ou duas frases. */
  description?: ReactNode | undefined;
  /** Conteúdo livre abaixo (um anexo, um cartão, um comentário). */
  content?: ReactNode | undefined;
  /** O ícone dentro do marcador; sem ele, um ponto. */
  icon?: ReactNode | undefined;
  /** O tom do marcador: um tom do kit ou uma cor CSS. Padrão: o da linha (`color`). */
  color?: KitColor | undefined;
  /** O ponto de agora: o marcador ganha um anel e o item, `aria-current`. */
  current?: boolean | undefined;
  /** Ainda não aconteceu: marcador vazado e texto apagado (as próximas etapas de uma entrega). */
  pending?: boolean | undefined;
}
```

Tipos do kit citados: [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md).

## Usado em

- [Timeline](https://geminexus.github.io/Reactify/api/Timeline.md): `items`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TimelineItem.json](https://geminexus.github.io/Reactify/api/types/TimelineItem.json).
