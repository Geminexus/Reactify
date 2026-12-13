# TooltipOwnProps

```tsx
import type { TooltipOwnProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TooltipOwnProps {
  /** Texto curto que complementa o elemento (nunca a única forma de ler algo essencial). */
  content: ReactNode;
  /** O elemento que recebe o foco ou o mouse; um só, interativo. */
  children: ReactElement;
  /** Lado do elemento em que o tooltip abre (troca sozinho sem espaço). Padrão: `top`. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alinhamento do balão no lado escolhido. Padrão: `center`. */
  align?: "start" | "center" | "end";
  /**
   * Atraso, em ms, entre o mouse chegar ao elemento e a dica abrir. Padrão:
   * 300. É comportamento, não animação: as durações de animação seguem só os
   * tokens. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma
   * abrir, a vizinha abre na hora. Não vale para o `TruncatedText`
   * (constante própria).
   */
  delay?: number;
  /**
   * Desliga a dica sem tirar o elemento da árvore: quem alterna a dica (o
   * item do rail recolhido e expandido) mantém o elemento, e o foco, no lugar.
   */
  disabled?: boolean;
  /** Controlado. Sem `open`, a dica guarda o próprio estado. */
  open?: boolean;
  /** Estado inicial sem `open`. Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (mouse, foco, clique com `openOnClick`, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Abre também no clique e no toque, onde não há hover. O `onClick` do
   * elemento continua valendo. Padrão: `false` (o clique fecha a dica).
   */
  openOnClick?: boolean;
  /**
   * Classes extras no balão; vencem as do kit no merge. Cor e estilo vão
   * aqui, com tokens: `bg-primary text-primary-foreground`.
   */
  className?: string;
  /**
   * Classes por parte (`tooltipParts`): `arrow`, a seta. Acompanhe a cor do
   * balão: `bg-primary fill-primary`.
   */
  classNames?: ClassNames<TooltipPart>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [TooltipPart](https://geminexus.github.io/Reactify/api/tipos/TooltipPart.md).

## Citado pelos tipos

[TooltipProps](https://geminexus.github.io/Reactify/api/tipos/TooltipProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TooltipOwnProps.json](https://geminexus.github.io/Reactify/api/types/TooltipOwnProps.json).
