# CheckboxField

Sim ou não com caixa de seleção, fora do `FormBuilder`. O valor é `boolean`; controlado com `value`, não controlado com `defaultValue`. Com `options`, vira um grupo de caixas e o valor é a lista dos `value` marcados (`[]` sem marca).

```tsx
import { CheckboxField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `defaultValue` | `boolean \| V[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `inline` | `boolean` | — | Em grupo (com `options`), as opções em linha a partir de `md`; no celular seguem em coluna. Sem efeito sem `options`. |
| `readonly` | `boolean` | — |  |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `classNames` | `Partial<Record<"counter" \| "option" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `disabled` | `boolean` | — |  |
| `value` | `boolean \| V[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `placeholder` | `string` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `options` | `FieldOptions<T>` | — |  |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: boolean) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.control`
- `classNames.option`
- `classNames.counter`
- `classNames.label`
- `classNames.prefix`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/CheckboxField.json](https://geminexus.github.io/Reactify/api/CheckboxField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
