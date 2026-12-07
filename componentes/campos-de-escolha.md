# Campos de escolha

Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.

```tsx
import { SelectField, AutocompleteField, RadioField, CheckboxField, SwitchField, SliderField } from "@geminexus/reactify";
```

## API

### SelectField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `defaultValue` | `FieldOptionValue \| V[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `readonly` | `boolean` | — |  |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `classNames` | `Partial<Record<"counter" \| "popup" \| "option" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `disabled` | `boolean` | — |  |
| `value` | `FieldOptionValue \| V[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `placeholder` | `string` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` (obrigatória) | `FieldOptions<T>` | — |  |
| `multiple` | `boolean` | — |  |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: ChangeValue<V \| null>) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.popup`
- `classNames.option`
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

Tipos do kit citados: [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md).

### AutocompleteField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `filter` | `(option: FieldOption, query: string) => boolean` | — | Decide se a opção aparece para o texto digitado. Recebe a opção já normalizada, com `description`. Padrão: o rótulo contém o texto, sem caixa nem acento. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `defaultValue` | `FieldOptionValue \| V[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `loadOptions` | `(query: string) => Promise<FieldOption[]>` | — | Busca as opções no servidor: ao abrir a lista (com o texto digitado até ali, vazio na primeira vez) e a cada tecla com ela aberta. Vale a resposta da busca mais recente; o campo fica `loading` enquanto ela não chega, e o erro aparece na lista. |
| `loadOption` | `(value: FieldOptionValue) => Promise<FieldOption \| null>` | — | Rótulo de um valor que nenhuma busca trouxe (valor inicial na edição). Sem ela, o campo mostra o próprio valor. Recebe o valor com o tipo guardado; uma função que só aceita texto (`(id: string) => …`) também serve, para os valores que são sempre texto. |
| `minQueryLength` | `number` | — | Quantas letras o texto precisa ter para `loadOptions` buscar. Abaixo disso a lista mostra o estado vazio, sem buscar. Padrão 0 (busca ao abrir). |
| `maxChips` | `number` | — | Com `multiple`, quantas escolhas aparecem como Chip; as demais viram um botão "+N" que abre a lista. Sem ele, todas aparecem. |
| `renderItem` | `(option: FieldOption, state: AutocompleteItemState) => ReactNode` | — | Desenha a opção da lista (ícone, checkbox, componente próprio). O padrão é um `ListItem` com o rótulo, a descrição e um ✓ na escolhida. O papel de opção e a escolha pelo teclado continuam do campo. |
| `allowCreate` | `boolean` | — | Aceita valor novo (tags): com um texto que não é rótulo de nenhuma opção (sem caixa nem acento), a lista mostra por último o item "Criar “texto”", que se escolhe por seta, clique ou Enter (Enter sem destaque também cria). A opção criada guarda o próprio texto como `value` e fica na lista, marcada, nas aberturas seguintes e nas buscas de `loadOptions`. |
| `readonly` | `boolean` | — |  |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `classNames` | `Partial<Record<"counter" \| "chip" \| "popup" \| "option" \| "empty" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `disabled` | `boolean` | — |  |
| `value` | `FieldOptionValue \| V[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `placeholder` | `string` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` | `FieldOptions<T>` | — |  |
| `multiple` | `boolean` | — |  |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: ChangeValue<V \| null>) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.popup`
- `classNames.option`
- `classNames.chip`
- `classNames.empty`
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

Tipos do kit citados: [AutocompleteItemState](https://geminexus.github.io/Reactify/api/tipos/AutocompleteItemState.md), [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md).

### RadioField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `defaultValue` | `FieldOptionValue \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `inline` | `boolean` | — | As opções em linha a partir de `md`; no celular seguem em coluna. |
| `readonly` | `boolean` | — |  |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `classNames` | `Partial<Record<"counter" \| "option" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `disabled` | `boolean` | — |  |
| `value` | `FieldOptionValue \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `placeholder` | `string` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` (obrigatória) | `FieldOptions<T>` | — |  |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `(value: ChangeValue<V \| null>) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.option`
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

Tipos do kit citados: [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

### CheckboxField

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: boolean) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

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

### SwitchField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `boolean \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `boolean \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: boolean) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.prefix`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

### SliderField

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `((value: number) => void) \| ((value: [number, number] \| undefined) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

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

## Peças

### AutocompleteField

Busca entre muitas opções enquanto digita, sem caixa nem acento. Digite “bom”.

```tsx title="convencional.tsx"
import { useState } from "react";
import { AutocompleteField } from "@geminexus/reactify";

import { customers } from "./clientes";

function CustomerPicker() {
  // O `onChange` recebe o `value` da opção; limpo, `undefined`.
  const [customerId, setCustomerId] = useState<string | number | undefined>(undefined);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <AutocompleteField
        label="Cliente"
        name="customerId"
        options={customers}
        placeholder="Busque pelo nome"
        clearable
        value={customerId}
        onChange={setCustomerId}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(customerId) ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { customers } from "./clientes";

const schema = z.object({ customerId: z.string({ error: "Escolha o cliente." }) });

export default function CustomerPickerForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "customerId",
          type: "autocomplete",
          label: "Cliente",
          options: customers,
          placeholder: "Busque pelo nome",
        },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Cliente escolhido");
      }}
    />
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

[API do AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md)

### RadioField

Poucas opções, todas à vista, cada uma com uma linha de apoio. Uma parada de Tab; as setas trocam a marcada.

```tsx title="convencional.tsx"
import { useState } from "react";
import { RadioField } from "@geminexus/reactify";

import { deliveryOptions } from "./pedidos";

function DeliveryMethod() {
  // O `onChange` recebe o `value` da opção marcada.
  const [delivery, setDelivery] = useState<string | number | undefined>("standard");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        value={delivery}
        onChange={setDelivery}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(delivery) ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { deliveryOptions } from "./pedidos";

const schema = z.object({
  delivery: z.enum(["pickup", "standard", "express"], { error: "Escolha a forma de entrega." }),
});

export default function DeliveryMethodForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ delivery: "standard" }}
      fields={[
        { name: "delivery", type: "radio", label: "Forma de entrega", options: deliveryOptions },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Forma de entrega salva");
      }}
    />
  );
}
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

[API do RadioField](https://geminexus.github.io/Reactify/api/RadioField.md)

### CheckboxField

Um sim ou não que vale no envio, com a explicação ao lado. Com `options`, vira um grupo de caixas e o valor, a lista das marcadas.

```tsx title="convencional.tsx"
import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

function InvoiceByEmail() {
  // O `onChange` recebe `true` ou `false`.
  const [byEmail, setByEmail] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        hint="Vai para compras@bompreco.com.br."
        value={byEmail}
        onChange={setByEmail}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{String(byEmail)}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ invoiceByEmail: z.boolean() });

export default function InvoiceByEmailForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ invoiceByEmail: true }}
      fields={[
        {
          name: "invoiceByEmail",
          type: "checkbox",
          label: "Enviar a nota fiscal por e-mail",
          hint: "Vai para compras@bompreco.com.br.",
        },
      ]}
      submitLabel="Finalizar pedido"
      onSubmit={() => {
        toast.success("Pedido finalizado");
      }}
    />
  );
}
```

[API do CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md)

### SwitchField

Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva.

```tsx title="convencional.tsx"
import { SwitchField, toast } from "@geminexus/reactify";

// A chave vale na hora: cada troca já salva a preferência.
function CustomerNotice() {
  return (
    <SwitchField
      className="w-full max-w-sm"
      label="Avisar o cliente a cada mudança de status"
      hint="Por e-mail e WhatsApp."
      defaultValue
      onChange={(on) => {
        toast.success(on ? "Avisos ligados" : "Avisos desligados");
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ notifyCustomer: z.boolean() });

export default function CustomerNoticeForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ notifyCustomer: true }}
      fields={[
        {
          name: "notifyCustomer",
          type: "switch",
          label: "Avisar o cliente a cada mudança de status",
          hint: "Por e-mail e WhatsApp.",
        },
      ]}
      submitLabel="Salvar preferências"
      onSubmit={() => {
        toast.success("Preferências salvas");
      }}
    />
  );
}
```

[API do SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md)

### SliderField

Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. Com `range`, dois polegares e o valor `[de, até]`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { SliderField } from "@geminexus/reactify";

const marks = [
  { value: 0, label: "0%" },
  { value: 15, label: "15%" },
  { value: 30, label: "30%" },
];

function MaxDiscount() {
  // O `onChange` recebe o número a cada passo do polegar.
  const [discount, setDiscount] = useState<number | undefined>(12);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        marks={marks}
        value={discount}
        onChange={setDiscount}
        formatValue={(value) => `${value}%`}
        hint="Acima disso, o pedido vai para aprovação."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{discount ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  maxDiscount: z.number().max(30, "O desconto vai até 30%."),
});

export default function MaxDiscountForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ maxDiscount: 12 }}
      fields={[
        {
          name: "maxDiscount",
          type: "slider",
          label: "Desconto máximo no pedido",
          min: 0,
          max: 30,
          marks: [
            { value: 0, label: "0%" },
            { value: 15, label: "15%" },
            { value: 30, label: "30%" },
          ],
          formatValue: (value) => `${value}%`,
          hint: "Acima disso, o pedido vai para aprovação.",
        },
      ]}
      submitLabel="Salvar política"
      onSubmit={() => {
        toast.success("Política de desconto salva");
      }}
    />
  );
}
```

[API do SliderField](https://geminexus.github.io/Reactify/api/SliderField.md)

## Guia

### Props

#### Solto ou no formulário

O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "select"`, com a validação do schema zod. Troque o status.

```tsx title="convencional.tsx"
import { SelectField, toast } from "@geminexus/reactify";

import { orderStatuses } from "./pedidos";

function OrderStatus() {
  return (
    <SelectField
      className="w-full max-w-xs"
      label="Status do pedido"
      options={orderStatuses}
      defaultValue="picking"
      hint="O cliente recebe um aviso a cada troca."
      onChange={(status) => {
        const label = orderStatuses.find((option) => option.value === status)?.label;
        toast.success(`Pedido marcado como “${label}”`);
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { orderStatuses } from "./pedidos";

const schema = z.object({ status: z.string({ error: "Escolha o status." }) });

export default function OrderStatusForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ status: "picking" }}
      fields={[
        {
          name: "status",
          type: "select",
          label: "Status do pedido",
          options: orderStatuses,
          hint: "O cliente recebe um aviso a cada troca.",
        },
      ]}
      submitLabel="Salvar status"
      onSubmit={() => {
        toast.success("Status salvo");
      }}
    />
  );
}
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Várias escolhas e grupos

Com `multiple`, o valor é a lista dos `value` e a lista segue aberta a cada escolha; o gatilho mostra dois rótulos e “+N”. A opção com `group` vai para o grupo dela; com `disabled`, aparece sem poder ser escolhida.

```tsx title="produtos-do-kit.tsx"
import { SelectField } from "@geminexus/reactify";

import { products } from "./pedidos";

function KitProducts() {
  return (
    <SelectField
      className="w-full max-w-sm"
      label="Produtos do kit"
      multiple
      clearable
      options={products}
      defaultValue={["cafe-500", "acucar-1k", "detergente"]}
      hint="Sabão em pó está sem estoque."
    />
  );
}
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Opção desenhada

`renderItem(option, { selected, active })` desenha cada opção da lista: aqui, um `ListItem` com o ícone do canal e a descrição; `selected` marca a escolhida. O papel de opção, o teclado e a escolha continuam do campo.

```tsx title="canais-de-venda.tsx"
import type { ReactNode } from "react";
import { AutocompleteField, ListItem, type FieldOption } from "@geminexus/reactify";
import { GlobeIcon, PackageIcon, PhoneIcon, ShoppingBagIcon, StoreIcon } from "lucide-react";

const channels: FieldOption[] = [
  { value: "online-store", label: "Loja virtual", description: "Pedidos pelo site" },
  { value: "marketplace", label: "Marketplace", description: "Mercado Livre e Amazon" },
  { value: "physical-store", label: "Loja física", description: "Balcão da Rua das Palmeiras" },
  { value: "wholesale", label: "Atacado", description: "Pedido mínimo de 20 caixas" },
  { value: "phone-sales", label: "Televendas", description: "(31) 3222-4800" },
];

const icons: Record<string, ReactNode> = {
  "online-store": <GlobeIcon aria-hidden />,
  marketplace: <ShoppingBagIcon aria-hidden />,
  "physical-store": <StoreIcon aria-hidden />,
  wholesale: <PackageIcon aria-hidden />,
  "phone-sales": <PhoneIcon aria-hidden />,
};

// `renderItem` só desenha: o papel de opção e o teclado continuam do campo.
function SalesChannels() {
  return (
    <AutocompleteField
      className="w-full max-w-sm"
      label="Canais de venda do produto"
      multiple
      options={channels}
      defaultValue={["online-store", "physical-store"]}
      renderItem={(option, { selected }) => (
        <ListItem
          density="compact"
          icon={icons[option.value]}
          title={option.label}
          description={option.description}
          selected={selected}
        />
      )}
    />
  );
}
```

#### Carregando as opções

Com `loading`, um traço anda pela borda enquanto as opções chegam da API; o campo segue focável. Use “Restaurar o exemplo” para carregar de novo.

```tsx title="transportadora.tsx"
import { useEffect, useState } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";

const carriers: FieldOption[] = [
  { value: "rapido-sul", label: "Rápido Sul", description: "Coleta até 16h" },
  { value: "translog", label: "Translog Express", description: "Coleta até 18h" },
  { value: "correios", label: "Correios · Sedex", description: "Postagem na agência" },
];

// As opções chegam da API depois de um tempo; enquanto isso, o campo carrega.
function Carrier() {
  const [options, setOptions] = useState<FieldOption[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setOptions(carriers), 2000);
    return () => clearTimeout(timer);
  }, []);
  const loading = options.length === 0;

  return (
    <SelectField
      className="w-full max-w-xs"
      label="Transportadora"
      options={options}
      loading={loading}
      placeholder={loading ? "Carregando transportadoras…" : "Escolha a transportadora"}
    />
  );
}
```

#### Somente leitura

Com `readonly`, o valor fica visível e focável, sem edição: a moldura fica tracejada, a lista não abre e a chave não vira.

```tsx title="somente-leitura.tsx"
import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O pedido já faturado: os valores ficam à vista e focáveis, sem edição.
function InvoicedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-104"
        readonly
        hint="Definido na abertura do pedido."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="shipped"
        readonly
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="express"
        readonly
      />
      <CheckboxField label="Enviar a nota fiscal por e-mail" defaultValue readonly />
      <SwitchField label="Avisar o cliente a cada mudança de status" defaultValue readonly />
      <SliderField
        label="Desconto aplicado"
        min={0}
        max={30}
        defaultValue={8}
        formatValue={(value) => `${value}%`}
        readonly
      />
    </div>
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Desabilitado, com o motivo

Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.

```tsx title="desabilitado.tsx"
import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
function BlockedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-118"
        disabled
        hint="Pedido com nota emitida: o cliente não muda."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="new"
        disabled
        hint="Libera depois da aprovação do pagamento."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="pickup"
        disabled
        hint="A loja de retirada está fechada hoje."
      />
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        disabled
        hint="O cliente não tem e-mail cadastrado."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        disabled
        hint="O cliente pediu para não receber avisos."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={0}
        formatValue={(value) => `${value}%`}
        disabled
        hint="Produtos em promoção não aceitam desconto."
      />
    </div>
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Erro

`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. No `FormBuilder`, o erro sai do schema sozinho.

```tsx title="erro.tsx"
import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
function OrderWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField label="Cliente" options={customers} required error="Escolha o cliente." />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="delivered"
        error="O pedido ainda não saiu do depósito."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        required
        error="Escolha a forma de entrega."
      />
      <CheckboxField
        label="Li e aceito as condições de troca"
        required
        error="Aceite as condições para finalizar."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        defaultValue
        error="O WhatsApp do cliente não está confirmado."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={25}
        formatValue={(value) => `${value}%`}
        error="Acima de 20%, peça a aprovação do gerente."
      />
    </div>
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `↑` `↓` | Na lista aberta, anda entre as opções; no grupo de opção, troca a marcada. |
| `Enter` | Escolhe a opção em destaque e fecha a lista. |
| `Espaço` | Marca a caixa ou vira a chave. |
| `Esc` | Fecha a lista sem trocar o valor. |
| `←` `→` | Na faixa, move o polegar um passo. |

- Cada campo liga o rótulo, a ajuda e o erro ao controle; o erro entra na descrição acessível.
- O grupo de opção é uma parada de Tab só; as setas andam dentro dele.
- Com `required`, o controle leva `aria-required` e o rótulo, a marca; quem valida é o schema.

## Quando usar e quando não usar

- Até 5 opções que cabem à vista: **RadioField**.
- Mais que isso: **SelectField**; acima de 15, ou com busca no servidor, **AutocompleteField**.
- Preferência que vale na hora: **SwitchField**; aceite que vale no envio: **CheckboxField**.
- Um número numa faixa conhecida: **SliderField**; um número exato, o **NumberField**.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md)
- [DateField](https://geminexus.github.io/Reactify/componentes/campos-de-data.md)
- [FileField](https://geminexus.github.io/Reactify/componentes/campos-de-arquivo.md)
