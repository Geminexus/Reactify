# KitBackdrop

Os desenhos de fundo decorativos do kit (`foundations/patterns.css`): `grid`
(malha de fios), `dots` (pontos) e `glow` (um clarão suave da cor primária
no topo). Só tokens; somem para as bordas por máscara.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type KitBackdrop = "none" | "grid" | "dots" | "glow";
```

## Usado em

- [CallToAction](https://geminexus.github.io/Reactify/api/CallToAction.md): `backdrop`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitBackdrop.json](https://geminexus.github.io/Reactify/api/types/KitBackdrop.json).
