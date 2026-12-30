# StatusDot

Um ponto colorido com o estado de algo, e o texto que o diz: online ou
offline, ao vivo, sincronizando, pago ou pendente numa linha densa. Com
`pulse`, uma onda sai do ponto (parada no movimento reduzido). O rótulo é
obrigatório: escondido ou não, é ele que o leitor de tela lê.

Para o estado com mais peso (um selo), use o `Chip`.

```tsx
import { StatusDot } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | O que o ponto diz ("Online", "Sincronizando"). Aparece ao lado do ponto; com `hideLabel`, só o leitor de tela o ouve. A cor nunca é o único sinal. |
| `hideLabel` | `boolean` | `false` | Esconde o texto do rótulo (o ponto no canto de um avatar, numa célula estreita). |
| `color` | `KitColor` | `"success"` | Um tom do kit ou uma cor CSS. Padrão: `"success"`. |
| `pulse` | `boolean` | `false` | Uma onda sai do ponto, em laço: ao vivo, gravando, sincronizando. Padrão: `false`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | O tamanho do ponto. Padrão: `"md"`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<StatusDotPart>` | — | Classes por parte (`statusDotParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-pulse`: O ponto pulsa (`pulse`): algo acontece agora.
- `classNames.dot`
- `classNames.label`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [StatusDotPart](https://geminexus.github.io/Reactify/api/tipos/StatusDotPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/StatusDot.json](https://geminexus.github.io/Reactify/api/StatusDot.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
