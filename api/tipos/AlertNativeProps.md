# AlertNativeProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type AlertNativeProps = Omit<
  ComponentPropsWithRef<"div">,
  | "title"
  | "color"
  | "children"
  | "className"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
>;
```

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AlertNativeProps.json](https://geminexus.github.io/Reactify/api/types/AlertNativeProps.json).
