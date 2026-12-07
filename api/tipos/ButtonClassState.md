# ButtonClassState

O estado que a função de cada parte em `classNames` recebe: carregando, o
sucesso à vista e desabilitado. `loading` e `success` são os mesmos de
`data-loading` e `data-success` na raiz; `disabled` é só a prop `disabled`
(com ou sem motivo), enquanto o `data-disabled` da raiz também vale
carregando.

```tsx
import type { ButtonClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface ButtonClassState {
  loading: boolean;
  success: boolean;
  disabled: boolean;
}
```

## Usado em

- [Button](https://geminexus.github.io/Reactify/api/Button.md): `classNames`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonClassState.json](https://geminexus.github.io/Reactify/api/types/ButtonClassState.json).
