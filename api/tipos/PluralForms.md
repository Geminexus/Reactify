# PluralForms

As formas de uma mensagem com contagem. `#` vira a contagem formatada no
locale (`formatCount`). A chave numérica (`0`, `1`) casa a contagem exata
e vence a categoria do idioma; sem ela, vale a categoria do
`Intl.PluralRules`, e `other` é o fallback.
Todo `#` vira a contagem; não há `#` literal.

```tsx
import type { PluralForms } from "@geminexus/reactify";
```

## Definição

```ts
type PluralForms = {
  other: string;
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  [count: number]: string;
};
```

## Usado em

- [Badge](https://geminexus.github.io/Reactify/api/Badge.md): `label`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `label`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PluralForms.json](https://geminexus.github.io/Reactify/api/types/PluralForms.json).
