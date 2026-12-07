# DateRangeValue

Valor do campo de data com `range`. Sem `range`, o valor é um `Date` (dia,
à meia-noite local). Vazio, nos dois casos, é `undefined`; texto digitado
que não serve é um `Date` inválido, que o `z.date()` recusa.

Na fronteira com a API, serialize com `format(date, "yyyy-MM-dd")`
(date-fns), não com `JSON.stringify`/`toISOString`, que convertem a
meia-noite local para UTC e podem mudar o dia. Valor que volta da API, da
URL ou de search params é texto: leia-o para `Date` antes de chegar ao
campo, que falha com qualquer outro tipo, ou use `valueFormat: "iso"`, em
que o valor já é o texto `yyyy-MM-dd`.

```tsx
import type { DateRangeValue } from "@geminexus/reactify";
```

## Definição

```ts
interface DateRangeValue {
  from: Date;
  to: Date;
}
```

## Usado em

- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `value`, `defaultValue`, `onChange`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DateRangeValue.json](https://geminexus.github.io/Reactify/api/types/DateRangeValue.json).
