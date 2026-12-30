# PresetBase

Props nativas de `div` vão para a região que anuncia (`aria-label` troca o "Carregando").

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type PresetBase = Omit<ComponentProps<"div">, "children"> &
  KitCommonProps & {
    /** Classes por parte (`skeletonParts`); ver o `classNames` do bloco simples. */
    classNames?: ClassNames<SkeletonPart>;
    /**
     * `false` desenha só os `children`, sem a região que anuncia "Carregando";
     * `true` (padrão) desenha o preset no lugar deles. Com `children`, o
     * esqueleto vira o envoltório do conteúdo: `loading={query.isPending}`.
     */
    loading?: boolean;
    /** O conteúdo que o preset guarda o lugar; aparece quando `loading` é `false`. */
    children?: ReactNode;
    /**
     * Como as formas se movem: `pulse` (a opacidade vai e volta) ou `shimmer`
     * (um brilho atravessa cada forma). Aceita padrão pelo `KitDefaults`
     * (chave `Skeleton`). Padrão: `"pulse"`.
     */
    animation?: "pulse" | "shimmer";
  };
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [SkeletonPart](https://geminexus.github.io/Reactify/api/tipos/SkeletonPart.md).

## Citado pelos tipos

[SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PresetBase.json](https://geminexus.github.io/Reactify/api/types/PresetBase.json).
