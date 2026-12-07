# DateField

Data fora do `FormBuilder`, com a mesma máscara do `locale` do
`KitProvider` e o mesmo calendário do campo `date` do formulário. Controlado
com `value`, não controlado com `defaultValue`; o `onChange` recebe o
`Date` (ou `{ from, to }` com `range`) e `undefined` ao limpar. Texto
digitado que não é uma data aceita chega como `Date` inválido, que o
`z.date()` do schema recusa. Com `valueFormat="iso"`, o valor é o texto
`"yyyy-MM-dd"` (`{ from, to }` em texto com `range`) e o texto digitado que
não é data chega como o próprio texto, que o `z.iso.date()` recusa. Serve
direto no `Controller` do react-hook-form (`{...field}`).

```tsx
import { DateField } from "@geminexus/reactify";
```

## Props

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
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `min` | `Date` | — | Primeiro dia aceito. Antes dele, o dia fica desabilitado no calendário, a navegação para e a data digitada mostra erro. |
| `max` | `Date` | — | Último dia aceito, com as mesmas regras do `min`. |
| `range` | `boolean` | — | Intervalo: o valor vira `{ from: Date; to: Date }`. O primeiro clique no calendário marca uma ponta e o segundo fecha o intervalo (e o calendário). O campo mostra "dd/mm/aaaa – dd/mm/aaaa" e não aceita digitação: o intervalo se escolhe no calendário. Não atravessa dia de `isDateDisabled`: o segundo clique depois de um bloqueio recomeça dali. |
| `isDateDisabled` | `(date: Date) => boolean` | — | Dias que não se escolhem (fim de semana, dia sem expediente): desabilitados no calendário e com erro se digitados. |
| `holidays` | `readonly DateHoliday[]` | — | Feriados: o dia ganha uma marca e o nome aparece em tooltip e no nome acessível do dia. Não bloqueia (para isso, `isDateDisabled`). |
| `valueFormat` | `"date" \| "iso"` | — | Como o valor viaja: `"date"` (padrão) é um `Date` (ou `DateRangeValue` com `range`); `"iso"` é o texto `"yyyy-MM-dd"` (ou `{ from, to }` em texto com `range`), o que a API e o `z.iso.date()` esperam. O texto lido e gravado vale para o dia local, sem passar por UTC. Texto digitado que não vira data vai ao valor como o próprio texto, e o `z.iso.date()` do schema o recusa. |
| `classNames` | `Partial<Record<"counter" \| "popup" \| "control" \| "calendar" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `string \| Date \| DateRangeValue \| IsoDateRangeValue \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `string \| Date \| DateRangeValue \| IsoDateRangeValue \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `((value: Date) => void) \| ((value: DateRangeValue \| undefined) => void) \| ((value: string \| undefined) => void) \| ((value: IsoDateRangeValue \| undefined) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

## Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

## Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.popup`
- `classNames.calendar`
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

Tipos do kit citados: [DateHoliday](https://geminexus.github.io/Reactify/api/tipos/DateHoliday.md), [DateRangeValue](https://geminexus.github.io/Reactify/api/tipos/DateRangeValue.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [IsoDateRangeValue](https://geminexus.github.io/Reactify/api/tipos/IsoDateRangeValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/DateField.json](https://geminexus.github.io/Reactify/api/DateField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
