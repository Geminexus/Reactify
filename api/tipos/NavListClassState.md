# NavListClassState

O estado que a função de cada parte em `classNames` recebe, com os mesmos
nomes dos `data-*` do item (`navListStates`). No `item` e no `count`, o do
próprio item (o grupo é `active` quando contém a página aberta); no `submenu`, o do grupo
dono; no `nav` e no `sectionLabel`, os dois são sempre `false`.

```tsx
import type { NavListClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface NavListClassState {
  active: boolean;
  disabled: boolean;
}
```

## Usado em

- [NavList](https://geminexus.github.io/Reactify/api/NavList.md): `classNames`

## Citado pelos tipos

[DrawerClassNames](https://geminexus.github.io/Reactify/api/tipos/DrawerClassNames.md), [NavListProps](https://geminexus.github.io/Reactify/api/tipos/NavListProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavListClassState.json](https://geminexus.github.io/Reactify/api/types/NavListClassState.json).
