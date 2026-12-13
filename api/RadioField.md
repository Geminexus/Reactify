# RadioField

Uma opção com todas à vista, fora do `FormBuilder`. O valor é o `value` da opção, com o tipo original (`null` sem escolha); controlado com `value`, não controlado com `defaultValue`.

Com `layout="cards"` (também no `KitDefaults`, chave `RadioField`), cada
opção é um cartão: o rótulo como título, a `description` como linha de
apoio e o botão no fim (`indicatorPlacement="start"` o põe no começo; só
existe nos cartões). Teclado e leitor de tela seguem iguais.

```tsx
import { RadioField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `FieldOptionValue \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `classNames` | `Partial<Record<"prefix" \| "option" \| "control" \| "optionLabel" \| "optionDescription" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `inline` | `boolean` | — | As opções em linha a partir de `md`; no celular seguem em coluna. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `value` | `FieldOptionValue \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `layout` | `"list" \| "cards"` | — | A linha com o botão antes do texto (padrão). |
| `indicatorPlacement` | `RadioIndicatorPlacement` | — | O lado do botão no cartão: `end` (padrão, no fim) ou `start` (no começo). Lógicos: no RTL, `end` fica à esquerda. Sai em `data-indicator-placement` na raiz. @example layout: "cards", indicatorPlacement: "start" |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` (obrigatória) | `FieldOptions<T>` | — |  |
| `renderItem` | `FieldOptionRender<T>` | — | Desenha o texto ao lado do botão de cada opção; `option.item` é o objeto da API. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `(value: ChangeValue<V \| null>) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-layout` (`"list" | "cards"`): A forma das opções (`layout`).
  - `data-indicator-placement` (`"start" | "end"`): O lado do botão no cartão (`indicatorPlacement`); só com `layout="cards"`.
- `classNames.option`
  - `data-checked`: A opção é a escolhida.
- `classNames.control`
- `classNames.optionLabel`
- `classNames.optionDescription`
- `classNames.prefix`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RadioIndicatorPlacement](https://geminexus.github.io/Reactify/api/tipos/RadioIndicatorPlacement.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/RadioField.json](https://geminexus.github.io/Reactify/api/RadioField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
