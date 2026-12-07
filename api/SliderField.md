# SliderField

Valor numa faixa fora do `FormBuilder`, com o desenho do campo `slider`. Com
`range`, o valor é o par `[de, até]`. Sem valor, é `null`; controlado com
`value`, não controlado com `defaultValue`.

```tsx
import { SliderField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `min` | `number` | — |  |
| `max` | `number` | — |  |
| `step` | `number` | — | Quanto as setas (botões e teclado) andam; padrão 1. Param em `min` e `max`. |
| `marks` | `readonly { value: number; label?: ReactNode; }[]` | — | Marcas sob a régua, com rótulo opcional. Em telas estreitas, com mais de 3 rótulos, só o primeiro e o último aparecem. |
| `snap` | `boolean` | — | Prende o valor às `marks` (teclado e ponteiro). Sem marcas, não faz nada. |
| `range` | `boolean` | — | Dois polegares: o valor é um par `[de, até]`, com "Mínimo" e "Máximo" como nomes acessíveis. O schema do formulário valida o par (`de ≤ até`). |
| `showValue` | `"always" \| "drag"` | — | Balão com o valor sobre o polegar. `drag` (padrão) mostra ao arrastar, passar o mouse e focar pelo teclado; `always` fica sempre à vista. |
| `formatValue` | `(value: number) => string` | — | Texto do balão do valor (`30%`, `R$ 30`). Padrão: `formatCount`, do `locale`. |
| `classNames` | `Partial<Record<"counter" \| "control" \| "track" \| "indicator" \| "thumb" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `number \| [number, number] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `number \| [number, number] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `((value: number) => void) \| ((value: [number, number] \| undefined) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.track`
- `classNames.indicator`
- `classNames.thumb`
- `classNames.counter`
- `classNames.control`
- `classNames.label`
- `classNames.prefix`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/SliderField.json](https://geminexus.github.io/Reactify/api/SliderField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
