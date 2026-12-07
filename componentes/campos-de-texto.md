# Campos de texto e número

Digitar texto, senha, código, número e dinheiro, com máscara, contador e formato do `locale`. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.

```tsx
import { TextField, TextareaField, SecretField, OtpField, NumberField, CurrencyField } from "@geminexus/reactify";
```

## API

### TextField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `counter` | `boolean \| number` | — | Contador de caracteres sob o campo: `true` mostra quantos há; um número mostra "atual/máximo". Só mostra: o limite em si é regra do schema (`max`), e o campo não corta a digitação. Acima do número, o contador fica `text-destructive` e leva `data-over`. |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `mask` | `MaskPattern` | — | Máscara da digitação: um preset (`cpf`, `cnpj`, `phone` com 10 ou 11 dígitos, `cep`), um padrão (`#` dígito, `A` letra, `X` qualquer; o resto é fixo, como em `"AAA-####"`) ou uma função que recebe o texto digitado e devolve o padrão. O `cnpj` aceita letras nas 12 primeiras posições (CNPJ alfanumérico), sempre maiúsculas. O campo sempre mostra o valor mascarado. |
| `prefix` | `ReactNode` | — | Texto fixo antes do valor, dentro da moldura (`R$`, `https://`). Não faz parte do valor; entra na descrição acessível do controle. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `suffix` | `ReactNode` | — | Texto fixo depois do valor (`kg`, `%`), com as mesmas regras do `prefix`. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `preserveMask` | `boolean` | — | `true` guarda o valor com a máscara ("123.456.789-01"); o padrão guarda só o que foi digitado nos tokens ("12345678901"). |
| `inputType` | `"text" \| "email" \| "tel" \| "url" \| "search"` | `"text"` | O `type` do input, que decide o teclado do celular e a validação do navegador. Padrão `"text"`. Com `mask`, o teclado numérico ou de telefone já vem do preset. |
| `autoComplete` | `string` | — | O `autocomplete` nativo do input (`"email"`, `"postal-code"`, `"off"`…). |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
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

Tipos do kit citados: [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [MaskPattern](https://geminexus.github.io/Reactify/api/tipos/MaskPattern.md).

### TextareaField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `counter` | `boolean \| number` | — | Contador de caracteres sob o campo: `true` mostra quantos há; um número mostra "atual/máximo". Só mostra: o limite em si é regra do schema (`max`), e o campo não corta a digitação. Acima do número, o contador fica `text-destructive` e leva `data-over`. |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `rows` | `number` | — | Altura mínima, em linhas. Sem `rows`, a área começa com 96px. |
| `maxRows` | `number` | — | Altura máxima, em linhas; o texto rola depois dela. Sem ela, a área cresce sem limite. |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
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

### SecretField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `autoComplete` | `"new-password" \| "current-password" \| "off"` | `"new-password"` | O `autocomplete` do input. Padrão `"new-password"` (cadastro e troca de senha); use `"current-password"` num login, para o gerenciador de senhas preencher. |
| `revealable` | `boolean` | — | Botão de mostrar e ocultar dentro da moldura: troca o texto entre oculto e à vista. Só muda a exibição; o valor é o mesmo. |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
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

### OtpField

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onComplete` | `(code: string) => void` | Chamado com o código inteiro quando ele fica completo. Uma vez por código: apagar uma casa e digitar de novo chama outra vez. |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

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

### NumberField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `prefix` | `ReactNode` | — | Texto fixo antes do valor, dentro da moldura (`R$`, `https://`). Não faz parte do valor; entra na descrição acessível do controle. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `suffix` | `ReactNode` | — | Texto fixo depois do valor (`kg`, `%`), com as mesmas regras do `prefix`. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `min` | `number` | — |  |
| `max` | `number` | — |  |
| `step` | `number` | — | Quanto as setas (botões e teclado) andam; padrão 1. Param em `min` e `max`. |
| `controls` | `"split" \| "hidden"` | — | Botões de passo: `split` (padrão) põe − e + nas pontas; `hidden` esconde os dois (peso, preço, código), e as setas do teclado seguem valendo. |
| `precision` | `number` | — | Casas decimais fixas na exibição, no `locale` do `KitProvider`. |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `number \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `number \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: number) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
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

### CurrencyField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `currency` | `string` | — | Código ISO 4217 da moeda; padrão: a `currency` do `KitProvider` (`"BRL"` sem ela). O valor aparece no formato do `locale` do `KitProvider` ("R$ 1.234,50" em pt-BR) e vai ao formulário como número puro (`1234.5`); vazio vai como `undefined`. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `number \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `number \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: number) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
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

## Peças

### TextareaField

Texto longo, que cresce com o conteúdo entre `rows` e `maxRows`; o contador mostra quanto falta.

```tsx title="convencional.tsx"
import { useState } from "react";
import { TextareaField } from "@geminexus/reactify";

function DeliveryNotes() {
  // O `onChange` recebe o texto a cada tecla.
  const [notes, setNotes] = useState(
    "Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria.",
  );
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TextareaField
        label="Observações da entrega"
        rows={3}
        maxRows={6}
        counter={200}
        value={notes}
        onChange={setNotes}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        O <code className="font-mono">onChange</code> recebeu {notes.length} caracteres.
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export default function DeliveryNotesForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{
        notes: "Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria.",
      }}
      fields={[
        {
          name: "notes",
          type: "textarea",
          label: "Observações da entrega",
          rows: 3,
          maxRows: 6,
          counter: 200,
        },
      ]}
      submitLabel="Salvar observações"
      onSubmit={() => {
        toast.success("Observações salvas");
      }}
    />
  );
}
```

[API do TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md)

### SecretField

Senha e chave de acesso: o texto fica oculto e `revealable` põe o botão de mostrar. O `autoComplete` padrão é `new-password`; num login, use `current-password`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { SecretField } from "@geminexus/reactify";

function PortalPassword() {
  // O `onChange` recebe o texto; aqui só o tamanho aparece, nunca a senha.
  const [password, setPassword] = useState("");
  const ok = password.length >= 8;
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SecretField
        label="Senha do portal do cliente"
        revealable
        hint="Pelo menos 8 caracteres."
        value={password}
        onChange={setPassword}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        {password.length} de 8 caracteres{ok ? ": pronta para salvar." : "."}
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  password: z.string().min(8, "Use pelo menos 8 caracteres."),
});

export default function PortalPasswordForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      validateOn="blur"
      fields={[
        {
          name: "password",
          type: "secret",
          label: "Senha do portal do cliente",
          revealable: true,
          hint: "Pelo menos 8 caracteres.",
        },
      ]}
      submitLabel="Criar acesso"
      onSubmit={() => {
        toast.success("Acesso criado");
      }}
    />
  );
}
```

[API do SecretField](https://geminexus.github.io/Reactify/api/SecretField.md)

### OtpField

Um código curto, uma casa por dígito; colar preenche todas. `onComplete` recebe o código inteiro, e `submitOnComplete` envia o formulário.

```tsx title="convencional.tsx"
import { OtpField, toast } from "@geminexus/reactify";

// O código que o cliente recebe por SMS confirma a entrega.
function DeliveryCode() {
  return (
    <OtpField
      label="Código de confirmação da entrega"
      length={6}
      hint="O cliente recebeu o código por SMS."
      onComplete={(code) => {
        toast.success(`Entrega confirmada com o código ${code}`);
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  code: z.string().length(6, "O código tem 6 dígitos."),
});

// `submitOnComplete` envia o formulário assim que a última casa é preenchida.
export default function DeliveryCodeForm() {
  return (
    <FormBuilder
      schema={schema}
      fields={[
        {
          name: "code",
          type: "otp",
          label: "Código de confirmação da entrega",
          length: 6,
          submitOnComplete: true,
          hint: "O cliente recebeu o código por SMS.",
        },
      ]}
      submitLabel="Confirmar entrega"
      onSubmit={(values) => {
        toast.success(`Entrega confirmada com o código ${values.code}`);
      }}
    />
  );
}
```

[API do OtpField](https://geminexus.github.io/Reactify/api/OtpField.md)

### NumberField

Um número exato, com − e + nas pontas e as setas do teclado, parando em `min` e `max`. Para peso e preço, `controls="hidden"` e `precision`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { NumberField } from "@geminexus/reactify";

function ItemQuantity() {
  // O `onChange` recebe o número; limpo, `undefined`.
  const [quantity, setQuantity] = useState<number | undefined>(6);
  const [weight, setWeight] = useState<number | undefined>(12.5);
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <NumberField
        label="Quantidade"
        min={1}
        max={48}
        suffix="cx."
        value={quantity}
        onChange={setQuantity}
      />
      <NumberField
        label="Peso bruto"
        controls="hidden"
        precision={2}
        suffix="kg"
        hint="Da etiqueta da caixa."
        clearable
        value={weight}
        onChange={setWeight}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(quantity) ?? "undefined"}</code> e{" "}
        <code className="font-mono">{JSON.stringify(weight) ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  quantity: z.number({ error: "Informe a quantidade." }).int().min(1).max(48, "Até 48 caixas."),
  // Vazio, o número chega ao `onSubmit` como `undefined`.
  grossWeight: z.number().positive("O peso é maior que zero.").optional(),
});

export default function ItemQuantityForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ quantity: 6, grossWeight: 12.5 }}
      fields={[
        { name: "quantity", type: "number", label: "Quantidade", min: 1, max: 48, suffix: "cx." },
        {
          name: "grossWeight",
          type: "number",
          label: "Peso bruto",
          controls: "hidden",
          precision: 2,
          suffix: "kg",
          hint: "Da etiqueta da caixa.",
        },
      ]}
      submitLabel="Adicionar ao pedido"
      onSubmit={() => {
        toast.success("Item adicionado");
      }}
    />
  );
}
```

[API do NumberField](https://geminexus.github.io/Reactify/api/NumberField.md)

### CurrencyField

Dinheiro no formato do `locale`, com a moeda do `KitProvider`; o valor vai como número puro, e vazio vai como `undefined`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { CurrencyField } from "@geminexus/reactify";

// A moeda e o formato vêm do `KitProvider`; o `onChange` recebe o número puro.
function CreditLimit() {
  const [limit, setLimit] = useState<number | undefined>(15000);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <CurrencyField
        label="Limite de crédito"
        clearable
        hint="Revisado a cada 6 meses."
        value={limit}
        onChange={setLimit}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{JSON.stringify(limit) ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  creditLimit: z
    .number({ error: "Informe o limite." })
    .max(50000, "Acima de R$ 50 mil, peça aprovação."),
});

export default function CreditLimitForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ creditLimit: 15000 }}
      fields={[
        {
          name: "creditLimit",
          type: "currency",
          label: "Limite de crédito",
          clearable: true,
          hint: "Revisado a cada 6 meses.",
        },
      ]}
      submitLabel="Salvar limite"
      onSubmit={() => {
        toast.success("Limite salvo");
      }}
    />
  );
}
```

[API do CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md)

## Guia

### Props

#### Solto ou no formulário

O mesmo endereço nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "text"` por campo. No formulário, o texto vazio vai ao `onSubmit` como `undefined`, o que o `.optional()` do schema aceita: limpe o Complemento e salve.

```tsx title="convencional.tsx"
import { useState } from "react";
import { TextField } from "@geminexus/reactify";

function DeliveryAddress() {
  // O `onChange` recebe o texto, não o evento; limpo, o campo solto entrega `""`.
  const [complement, setComplement] = useState("Loja 3");
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CEP" mask="cep" defaultValue="30140071" autoComplete="postal-code" />
      <TextField label="Número" defaultValue="1250" />
      <TextField
        label="Complemento"
        hint="Opcional."
        clearable
        value={complement}
        onChange={setComplement}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(complement)}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  zipCode: rules.cep({ message: "O CEP tem 8 dígitos." }),
  number: z.string().min(1, "Informe o número."),
  // Vazio, o texto chega ao `onSubmit` como `undefined`: o `.optional()` aceita.
  complement: z.string().optional(),
});

export default function DeliveryAddressForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ zipCode: "30140071", number: "1250", complement: "Loja 3" }}
      fields={[
        { name: "zipCode", type: "text", label: "CEP", mask: "cep", autoComplete: "postal-code" },
        { name: "number", type: "text", label: "Número" },
        {
          name: "complement",
          type: "text",
          label: "Complemento",
          hint: "Opcional.",
          clearable: true,
        },
      ]}
      submitLabel="Salvar endereço"
      onSubmit={(values) => {
        toast.success(
          values.complement === undefined
            ? "Endereço salvo, sem complemento"
            : `Endereço salvo: ${values.complement}`,
        );
      }}
    />
  );
}
```

#### Máscara, prefixo e contador

`mask` formata a digitação (`cnpj`, `phone`, `cep` ou um padrão como `"AAA-####"`) e guarda só os dígitos. `prefix` e `suffix` ficam fora do valor; `counter` mostra os caracteres, e passa a vermelho acima do número.

```tsx title="mascaras.tsx"
import { TextField } from "@geminexus/reactify";

function SupplierContact() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CNPJ" mask="cnpj" defaultValue="12345678000190" />
      <TextField label="Telefone" mask="phone" inputType="tel" hint="Com DDD." />
      <TextField label="Site" prefix="https://" inputType="url" defaultValue="bompreco.com.br" />
      <TextField
        label="Código de rastreio"
        counter={13}
        defaultValue="BR123456789"
        hint="Como vem na etiqueta da transportadora."
      />
    </div>
  );
}
```

#### Somente leitura

Com `readonly`, o valor fica visível, focável e selecionável, sem edição: a moldura fica tracejada e o botão de limpar some.

```tsx title="somente-leitura.tsx"
import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// A fatura já emitida: os valores ficam à vista e focáveis, sem edição.
function IssuedInvoice() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="Razão social" defaultValue="Mercado Bom Preço Ltda." readonly />
      <TextareaField
        label="Observações da fatura"
        defaultValue="Pagamento em duas parcelas, com 30 e 60 dias."
        readonly
      />
      <SecretField
        label="Chave da API de cobrança"
        defaultValue="sk_live_4821"
        revealable
        readonly
      />
      <OtpField label="Código de liberação" length={4} defaultValue="7310" readonly />
      <NumberField label="Parcelas" defaultValue={2} readonly />
      <CurrencyField label="Total da fatura" defaultValue={4832.9} readonly />
    </div>
  );
}
```

#### Desabilitado, com o motivo

Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.

```tsx title="desabilitado.tsx"
import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
function LockedInvoice() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField
        label="Razão social"
        defaultValue="Padaria Bom Pão"
        disabled
        hint="Vem do cadastro na Receita: atualize por lá."
      />
      <TextareaField
        label="Observações da fatura"
        disabled
        hint="A fatura já foi enviada ao cliente."
      />
      <SecretField
        label="Chave da API de cobrança"
        disabled
        hint="Só quem administra a conta troca a chave."
      />
      <OtpField label="Código de liberação" length={4} disabled hint="Pedido sem pendência." />
      <NumberField
        label="Parcelas"
        defaultValue={1}
        disabled
        hint="Pagamento por Pix é sempre à vista."
      />
      <CurrencyField
        label="Desconto"
        defaultValue={0}
        disabled
        hint="O cupom já aplicado não soma com outro desconto."
      />
    </div>
  );
}
```

#### Erro

`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. Com uma lista, a primeira fica à vista e as outras vão ao selo “+N”.

```tsx title="erro.tsx"
import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
function InvoiceWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField
        label="CNPJ"
        mask="cnpj"
        defaultValue="12345678000100"
        required
        error="O CNPJ não confere: revise os dígitos."
      />
      <TextareaField
        label="Observações da fatura"
        counter={120}
        defaultValue="Pagamento em duas parcelas, com 30 e 60 dias, boleto enviado para o financeiro e cópia para o setor de compras da loja do centro."
        error="Use até 120 caracteres."
      />
      <SecretField
        label="Senha do portal do cliente"
        defaultValue="1234"
        revealable
        error={["Use pelo menos 8 caracteres.", "Misture letras e números."]}
      />
      <OtpField
        label="Código de liberação"
        length={4}
        defaultValue="7311"
        error="Código errado. Peça um novo ao financeiro."
      />
      <NumberField label="Parcelas" defaultValue={14} max={12} error="Parcele em até 12 vezes." />
      <CurrencyField label="Valor da parcela" required error="Informe o valor da parcela." />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `↑` `↓` | No número, soma ou tira um passo, parando em `min` e `max`. |
| `←` `→` | No código, anda entre as casas. |
| `Backspace` | No código, apaga a casa; numa casa vazia, apaga a anterior. |

- Cada campo liga o rótulo, a ajuda, o contador e o erro ao controle; o erro entra na descrição acessível.
- O `prefix` e o `suffix` entram na descrição acessível: “R$” e “kg” são lidos junto do valor.
- O botão de mostrar a senha diz o estado (`aria-pressed`); o de limpar devolve o foco ao campo.

## Quando usar e quando não usar

- Uma linha de texto: **TextField**; várias linhas: **TextareaField**.
- Senha ou chave: **SecretField**; código enviado por SMS ou e-mail: **OtpField**.
- Quantidade ou medida: **NumberField**; dinheiro: **CurrencyField**.
- Data: o **DateField**; uma opção de uma lista: o **SelectField**.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [SelectField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md)
- [DateField](https://geminexus.github.io/Reactify/componentes/campos-de-data.md)
- [FileField](https://geminexus.github.io/Reactify/componentes/campos-de-arquivo.md)
