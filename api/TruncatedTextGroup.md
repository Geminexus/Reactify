# TruncatedTextGroup

Um provider para vários textos cortados (as células de uma tabela): os
tooltips dividem o atraso, e passar de um ao outro abre na hora. Sem ele,
cada `TruncatedText` traz o próprio provider.

```tsx
import { TruncatedTextGroup } from "@geminexus/reactify";
```

## Props

Sem props próprias.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/TruncatedTextGroup.json](https://geminexus.github.io/Reactify/api/TruncatedTextGroup.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
