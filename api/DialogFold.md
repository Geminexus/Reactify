# DialogFold

A dobra do sheet do celular: o marcador, sem altura, que diz até onde o
sheet abre. Na altura do conteúdo, o sheet para logo abaixo dele (com o
respiro do corpo); o resto fica embaixo, montado (consultas e esqueletos já
carregando), e aparece ao arrastar a alça, maximizar ou rolar o corpo. Fora
do sheet (caixa, desktop) não faz nada.

```tsx
import { DialogFold } from "@geminexus/reactify";
```

## Props

Sem props próprias.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/DialogFold.json](https://geminexus.github.io/Reactify/api/DialogFold.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
