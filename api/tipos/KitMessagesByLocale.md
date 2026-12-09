# KitMessagesByLocale

Mensagens por locale: a chave é o locale ("es-ES") ou só a língua ("es"),
e o valor troca as mensagens daquele idioma (as que faltam vêm do catálogo
embutido do locale, ou do pt-BR). Vai na prop `messages` do `KitProvider`.

```tsx
import type { KitMessagesByLocale } from "@geminexus/reactify";
```

## Definição

```ts
type KitMessagesByLocale = Readonly<Record<string, Partial<KitMessages>>>;
```

Tipos do kit citados: [KitMessages](https://geminexus.github.io/Reactify/api/tipos/KitMessages.md).

## Usado em

- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `messages`

## Citado pelos tipos

[KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitMessagesByLocale.json](https://geminexus.github.io/Reactify/api/types/KitMessagesByLocale.json).
