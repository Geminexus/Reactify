# CalendarHoliday

Um feriado: o dia fica marcado e o nome aparece em tooltip e no nome acessível.

```tsx
import type { CalendarHoliday } from "@geminexus/reactify/primitives";
```

## Definição

```ts
interface CalendarHoliday {
  date: Date;
  name: string;
}
```

## Usado em

- [Calendar (primitivo)](https://geminexus.github.io/Reactify/primitivos/entradas.md): `holidays`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CalendarHoliday.json](https://geminexus.github.io/Reactify/api/types/CalendarHoliday.json).
