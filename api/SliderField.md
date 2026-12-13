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
| `classNames` | `Partial<Record<"prefix" \| "control" \| "track" \| "indicator" \| "thumb" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `step` | `number` | — | Quanto as setas (botões e teclado) andam; padrão 1. Param em `min` e `max`. |
| `min` | `number` | — |  |
| `max` | `number` | — |  |
| `marks` | `readonly { value: number; label?: ReactNode; }[]` | — | Marcas sob a régua, com rótulo opcional. Em telas estreitas, com mais de 3 rótulos, só o primeiro e o último aparecem. |
| `snap` | `boolean` | — | Prende o valor às `marks` (teclado e ponteiro). Sem marcas, não faz nada. |
| `range` | `boolean` | — | Dois polegares: o valor é um par `[de, até]`, com "Mínimo" e "Máximo" como nomes acessíveis. O schema do formulário valida o par (`de ≤ até`). |
| `showValue` | `"always" \| "drag"` | — | Balão com o valor sobre o polegar. `drag` (padrão) mostra ao arrastar, passar o mouse e focar pelo teclado; `always` fica sempre à vista. |
| `formatValue` | `(value: number) => string` | — | Texto do balão do valor (`30%`, `R$ 30`). Padrão: `formatCount`, do `locale`. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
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
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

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
  - `data-label-placement` (`"hidden" | "inline"`): O rótulo fora do lugar de sempre no `base` (`labelPlacement`); ausente no `top`.
- `classNames.track`
- `classNames.indicator`
- `classNames.thumb`
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
  - `data-over`: O texto passou do limite do `counter` (número).
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
  - `data-variant` (`"outlined" | "filled" | "tonal" | "solo" | "underlined"`): O estilo da moldura em vigor (`variant`, da config ou dos padrões).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/SliderField.json](https://geminexus.github.io/Reactify/api/SliderField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
