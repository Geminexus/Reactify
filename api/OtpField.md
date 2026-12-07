# OtpField

Código de uso único fora do `FormBuilder`, uma casa por dígito, com colar e navegação pelo teclado. O valor é a string inteira (`"123456"`); controlado com `value`, não controlado com `defaultValue`.

```tsx
import { OtpField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `pattern` | `"numeric" \| "alphanumeric"` | — | O que as casas aceitam: `numeric` (padrão) só dígitos; `alphanumeric` dígitos e letras, que viram maiúsculas. |
| `length` (obrigatória) | `number` | — | Quantos dígitos o código tem, uma casa para cada. O valor é a string inteira ("123456"); colar o código preenche todas as casas. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `loading` | `boolean` | — | Verificando o código: traço na borda de cada casa e `aria-busy` no grupo. |
| `masked` | `boolean` | `false` | Esconde os caracteres (casas `type="password"`). Padrão `false`. |
| `submitOnComplete` | `boolean` | — | Envia o formulário que contém o campo (`requestSubmit`) quando o código fica completo. Sem efeito fora de um `form`. |
| `classNames` | `Partial<Record<"counter" \| "cell" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `string \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `string \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onComplete` | `(code: string) => void` | Chamado com o código inteiro quando ele fica completo. Uma vez por código: apagar uma casa e digitar de novo chama outra vez. |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.cell`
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

Tipos do kit citados: [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/OtpField.json](https://geminexus.github.io/Reactify/api/OtpField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
