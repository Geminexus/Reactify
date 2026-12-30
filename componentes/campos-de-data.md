# Campos de data e hora

Uma data, um intervalo ou uma hora do dia, digitados na máscara do `locale` ou escolhidos no calendário e na lista de horários, com limites, dias bloqueados e feriados. Servem soltos ou no `FormBuilder`, pelo `type: "date"` e `type: "time"`.

```tsx
import { DateField, TimeField } from "@geminexus/reactify";
```

## API

### DateField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). @example <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} /> |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "control" \| "calendar" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `min` | `Date` | — | Primeiro dia aceito. Antes dele, o dia fica desabilitado no calendário, a navegação para e a data digitada mostra erro. |
| `max` | `Date` | — | Último dia aceito, com as mesmas regras do `min`. |
| `defaultOpen` | `boolean` | `false` | A lista (no `date`, o calendário) começa aberta ao montar; depois, abre e fecha como sempre. Não abre com `readonly` nem `disabled`. Padrão `false`. |
| `range` | `boolean` | — | Intervalo: o valor vira `{ from: Date; to: Date }`. O primeiro clique no calendário marca uma ponta e o segundo fecha o intervalo (e o calendário). O campo mostra "dd/mm/aaaa – dd/mm/aaaa" e não aceita digitação: o intervalo se escolhe no calendário. Não atravessa dia de `isDateDisabled`: o segundo clique depois de um bloqueio recomeça dali. |
| `isDateDisabled` | `(date: Date) => boolean` | — | Dias que não se escolhem (fim de semana, dia sem expediente): desabilitados no calendário e com erro se digitados. |
| `holidays` | `readonly DateHoliday[]` | — | Feriados: o dia ganha uma marca e o nome aparece em tooltip e no nome acessível do dia. Não bloqueia (para isso, `isDateDisabled`). |
| `valueFormat` | `"date" \| "iso"` | — | Como o valor viaja: `"date"` (padrão) é um `Date` (ou `DateRangeValue` com `range`); `"iso"` é o texto `"yyyy-MM-dd"` (ou `{ from, to }` em texto com `range`), o que a API e o `z.iso.date()` esperam. O texto lido e gravado vale para o dia local, sem passar por UTC. Texto digitado que não vira data vai ao valor como o próprio texto, e o `z.iso.date()` do schema o recusa. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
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
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `((value: string) => void) \| ((value: Date \| undefined) => void) \| ((value: DateRangeValue \| undefined) => void) \| ((value: IsoDateRangeValue \| undefined) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-label-placement` (`"hidden" | "inline"`): O rótulo fora do lugar de sempre no `base` (`labelPlacement`); ausente no `top`.
- `classNames.popup`
- `classNames.calendar`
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

Tipos do kit citados: [DateHoliday](https://geminexus.github.io/Reactify/api/tipos/DateHoliday.md), [DateRangeValue](https://geminexus.github.io/Reactify/api/tipos/DateRangeValue.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [IsoDateRangeValue](https://geminexus.github.io/Reactify/api/tipos/IsoDateRangeValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### TimeField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). @example <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} /> |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "option" \| "control" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `step` | `number \| false` | `30` | De quantos em quantos minutos a lista de horários anda. Vale só para a lista: a digitação aceita qualquer minuto (o que o app restringe é regra do schema). `false` tira a lista e o botão que a abre. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `min` | `string` | — | Primeiro horário aceito (`"08:00"`): antes dele, o digitado mostra erro e a lista não o traz. |
| `max` | `string` | — | Último horário aceito (`"18:00"`), com as mesmas regras do `min`. |
| `defaultOpen` | `boolean` | `false` | A lista (no `date`, o calendário) começa aberta ao montar; depois, abre e fecha como sempre. Não abre com `readonly` nem `disabled`. Padrão `false`. |
| `seconds` | `boolean` | `false` | Com segundos: o valor vira `"HH:mm:ss"` e a máscara ganha a terceira parte. Padrão `false`. |
| `hourCycle` | `12 \| 24` | — | Relógio de 12 horas (com AM/PM) ou de 24. Sem ele, segue o `locale` do `KitProvider`. Muda só o que a pessoa vê e digita: o valor é sempre em 24 horas. |
| `slotProps` | `SlotProps<InputSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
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
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `classNames.popup`
- `classNames.option`
  - `data-selected`: O horário é o valor do campo.
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Peças

### TimeField

Hora do dia, digitada com máscara ou escolhida na lista de horários. O valor é o texto `"HH:mm"` em 24 horas, o que a API e o `z.iso.time()` esperam; o que a pessoa vê segue o relógio do `locale`. Digite “0915” ou abra a lista.

```tsx title="convencional.tsx"
import { TimeField, toast } from "@geminexus/reactify";

function DeliveryTime() {
  return (
    <TimeField
      className="w-full max-w-xs"
      label="Horário da entrega"
      hint="Entregamos das 8h às 18h."
      // A lista anda de 15 em 15 minutos dentro da faixa; a digitação aceita qualquer minuto dela.
      min="08:00"
      max="18:00"
      step={15}
      defaultValue="14:30"
      clearable
      onChange={(time) => {
        // O valor é o texto "HH:mm" em 24 horas; limpar entrega `undefined`.
        toast.success(time ? `Entrega às ${time}` : "Entrega sem horário");
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
  // O campo guarda "HH:mm"; texto que não é hora chega como foi digitado e o schema recusa.
  deliveryTime: z.iso.time({ error: "Digite um horário válido." }),
});

export default function DeliveryScheduleForm() {
  return (
    <FormBuilder
      className="w-full max-w-md"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15), deliveryTime: "14:30" }}
      fields={[
        { name: "deliveryDate", type: "date", label: "Data da entrega", colSpan: 7 },
        {
          name: "deliveryTime",
          type: "time",
          label: "Horário",
          min: "08:00",
          max: "18:00",
          step: 15,
          colSpan: 5,
        },
      ]}
      submitLabel="Agendar entrega"
      onSubmit={(values) => {
        toast.success(`Entrega agendada para as ${values.deliveryTime}`);
      }}
    />
  );
}
```

[API do TimeField](https://geminexus.github.io/Reactify/api/TimeField.md)

## Guia

### Props

#### Solto ou no formulário

O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe o `Date` (e `undefined` ao limpar); no `FormBuilder`, uma entrada `type: "date"`, validada pelo `z.date()`. Digite a data ou abra o calendário.

```tsx title="convencional.tsx"
import { DateField, toast, useFormat } from "@geminexus/reactify";

function DeliveryDate() {
  const { formatDate } = useFormat();
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data de entrega"
      defaultValue={new Date(2026, 11, 15)}
      clearable
      onChange={(date) => {
        toast.success(date ? `Entrega para ${formatDate(date, "date")}` : "Entrega sem data");
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
});

export default function DeliveryDateForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15) }}
      fields={[{ name: "deliveryDate", type: "date", label: "Data de entrega", clearable: true }]}
      submitLabel="Agendar entrega"
      onSubmit={() => {
        toast.success("Entrega agendada");
      }}
    />
  );
}
```

#### Limites e dias bloqueados

`min` e `max` param a navegação do calendário; `isDateDisabled` bloqueia dias (aqui, o fim de semana). O dia fora da regra fica desabilitado no calendário e, digitado, mostra o erro.

```tsx title="agendamento.tsx"
import { DateField } from "@geminexus/reactify";

// A coleta vale de amanhã até 30 dias à frente, só em dia útil.
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const lastDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

function PickupSchedule() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data da coleta"
      min={tomorrow}
      max={lastDay}
      isDateDisabled={isWeekend}
      hint="Dias úteis, nos próximos 30 dias."
    />
  );
}
```

#### Intervalo

Com `range`, o valor vira `{ from, to }`: o primeiro clique marca uma ponta e o segundo fecha o intervalo e o calendário. O intervalo se escolhe só no calendário.

```tsx title="periodo.tsx"
import { DateField } from "@geminexus/reactify";

function SalesPeriod() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Período das vendas"
      range
      defaultValue={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }}
      clearable
      hint="O relatório soma os pedidos faturados no período."
    />
  );
}
```

#### Feriados

`holidays` marca o dia, com o nome no tooltip e no nome acessível. Não bloqueia: para isso, `isDateDisabled`.

```tsx title="feriados.tsx"
import { DateField, type DateHoliday } from "@geminexus/reactify";

const holidays: DateHoliday[] = [
  { date: new Date(2026, 11, 25), name: "Natal" },
  { date: new Date(2027, 0, 1), name: "Confraternização Universal" },
];

// O feriado ganha uma marca e o nome; para bloqueá-lo, use `isDateDisabled`.
function YearEndShipping() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Despacho do pedido"
      defaultValue={new Date(2026, 11, 23)}
      holidays={holidays}
      hint="Nos feriados, a transportadora não coleta."
    />
  );
}
```

#### Data em texto

Com `valueFormat="iso"`, o valor é o texto `yyyy-MM-dd`, o que a API e o `z.iso.date()` esperam, sem passar por UTC. Limpe o campo: o valor vira `undefined`.

```tsx title="vencimento.tsx"
import { useState } from "react";
import { DateField } from "@geminexus/reactify";

// O valor viaja como o texto `yyyy-MM-dd`, que a API guarda: sem passar por UTC.
function InvoiceDueDate() {
  const [dueDate, setDueDate] = useState<string | undefined>("2026-12-28");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <DateField
        label="Vencimento da fatura"
        valueFormat="iso"
        value={dueDate}
        onChange={setDueDate}
        clearable
      />
      <p className="m-0 text-meta text-muted-foreground">
        Vai à API como <code className="font-mono tabular-nums">{dueDate ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

#### Hora: faixa, passo e teclado

`min` e `max` limitam o horário: a lista só traz o que cabe na faixa e o digitado fora dela mostra o limite. `step` é de quantos em quantos minutos a lista anda (30 por padrão); a digitação aceita qualquer minuto. ↑ e ↓ somam e tiram um da parte sob o cursor, e ao sair o campo completa o óbvio (“9” vira 09:00). Aqui, cada ponta limita a outra.

```tsx title="janela-de-atendimento.tsx"
import { Stack, TimeField } from "@geminexus/reactify";
import { useState } from "react";

function ServiceWindow() {
  const [opens, setOpens] = useState<string | undefined>("09:00");
  const [closes, setCloses] = useState<string | undefined>("18:00");
  return (
    <Stack direction="horizontal" gap="md" wrap className="w-full max-w-md">
      <TimeField
        className="min-w-36 flex-1"
        label="Abre às"
        value={opens}
        onChange={setOpens}
        // Uma ponta limita a outra: a loja não abre depois de fechar.
        max={closes}
        step={60}
      />
      <TimeField
        className="min-w-36 flex-1"
        label="Fecha às"
        value={closes}
        onChange={setCloses}
        min={opens}
        step={60}
      />
    </Stack>
  );
}
```

#### Hora: relógio de 12 horas e segundos

Sem `hourCycle`, o relógio é o do `locale` do `KitProvider`: 24 horas em pt-BR, “02:30 PM” em en-US. `hourCycle={12}` ou `{24}` fixa um deles. Muda só o que a pessoa vê e digita: o valor é sempre em 24 horas. `seconds` soma a terceira parte (`"HH:mm:ss"`) e `step={false}` tira a lista.

```tsx title="relogio-e-segundos.tsx"
import { Stack, TimeField } from "@geminexus/reactify";
import { useState } from "react";

function ClockFormats() {
  const [alarm, setAlarm] = useState<string | undefined>("14:30");
  return (
    <Stack gap="md" className="w-full max-w-xs">
      {/* Sem `hourCycle`, o relógio segue o `locale` do `KitProvider`; aqui, 12 horas à força. */}
      <TimeField
        label="Lembrete do pedido (12 horas)"
        hourCycle={12}
        value={alarm}
        onChange={setAlarm}
        hint={`O valor segue em 24 horas: ${alarm ?? "vazio"}`}
      />
      {/* Com `seconds`, o valor vira "HH:mm:ss"; `step={false}` tira a lista de horários. */}
      <TimeField label="Início da gravação" seconds step={false} defaultValue="07:45:10" />
    </Stack>
  );
}
```

#### Somente leitura, desabilitado e erro

`readonly` deixa a data à vista e focável, sem abrir o calendário. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.

```tsx title="estados.tsx"
import { DateField } from "@geminexus/reactify";

function OrderDates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <DateField
        label="Data do pedido"
        defaultValue={new Date(2026, 11, 2)}
        readonly
        hint="Registrada na abertura do pedido."
      />
      <DateField label="Data da entrega" disabled hint="Agende depois da separação do estoque." />
      <DateField
        label="Vencimento da fatura"
        defaultValue={new Date(2026, 10, 20)}
        required
        error="O vencimento não pode ser antes da data do pedido."
      />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `←` `→` | No calendário, anda um dia. |
| `↑` `↓` | No calendário, anda uma semana. |
| `Enter` | Escolhe o dia em foco e fecha o calendário. |
| `Esc` | Fecha o calendário sem trocar a data. |
| `↑` `↓` | No campo de hora, soma e tira um da parte sob o cursor (hora, minuto, período). |
| `Alt` `↓` | No campo de hora, abre a lista de horários. |
| `Home` `End` | Na lista de horários, vai ao primeiro e ao último; as setas andam um a um. |

- A data digitada segue a máscara do `locale` (dd/mm/aaaa em pt-BR); o calendário é opcional.
- O nome acessível de cada dia traz a data por extenso e, no feriado, o nome dele.
- A lista de horários é um `listbox` com o nome do campo: o foco entra no horário do valor, e Enter escolhe e fecha.
- O rótulo, a ajuda e o erro se ligam ao controle; o erro entra na descrição acessível.

## Quando usar e quando não usar

Use para um dia (prazo, entrega, vencimento) ou um período de dias. Para a hora do dia (entrega, abertura, lembrete), o **TimeField**; data e hora juntas são os dois campos lado a lado. Para um mês ou ano soltos, um **SelectField**.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md)
- [SelectField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md)
