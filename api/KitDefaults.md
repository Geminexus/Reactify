# KitDefaults

Padrões de props para uma subárvore: uma seção de botões tonais, um
formulário todo compacto. Aninha: cada `KitDefaults` vale por cima do de
fora, prop a prop (`global` com `global`, `Button` com `Button`); o que ele
não diz continua vindo de fora. As props de valor e os `slots` do nível
interno substituem os de fora; os `slotProps` somam subpeça a subpeça, pelas
regras do `mergeSlotProps`; `className` e `classNames` somam às de fora
(`Card: { classNames: { title: "…" } }` aqui e no `KitProvider` dão as
duas classes ao título), e a instância soma por último.

```tsx
import { KitDefaults } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` (obrigatória) | `KitDefaults` | — | Padrões desta subárvore, por cima dos de fora (ver `KitDefaults`, o tipo). Passe um objeto estável (constante de módulo ou `useMemo`): um objeto novo a cada render redesenha todo componente da subárvore que lê padrões. |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/KitDefaults.json](https://geminexus.github.io/Reactify/api/KitDefaults.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
