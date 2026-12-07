# TabsClassState

O estado que a função de cada parte em `classNames` recebe, com os mesmos
nomes dos `data-*` do Base UI (`tabsStates`): a orientação em uso (a
vertical cai para a horizontal num contêiner estreito) e, na `tab`, na
`count` e no `panel`, se a aba é a ativa e se está desabilitada. Na `list`
e no `scrollButton`, `active` e `disabled` são sempre `false`.

```tsx
import type { TabsClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface TabsClassState {
  orientation: "horizontal" | "vertical";
  active: boolean;
  disabled: boolean;
}
```

## Usado em

- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `classNames`

## Citado pelos tipos

[TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TabsClassState.json](https://geminexus.github.io/Reactify/api/types/TabsClassState.json).
