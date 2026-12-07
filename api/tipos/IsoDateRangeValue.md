# IsoDateRangeValue

Valor do campo de data com `valueFormat: "iso"` e `range`: as duas pontas
em texto `yyyy-MM-dd`.

```tsx
import type { IsoDateRangeValue } from "@geminexus/reactify";
```

## Definição

```ts
interface IsoDateRangeValue {
  from: string;
  to: string;
}
```

## Usado em

- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `value`, `defaultValue`, `onChange`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/IsoDateRangeValue.json](https://geminexus.github.io/Reactify/api/types/IsoDateRangeValue.json).
