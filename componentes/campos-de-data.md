# Campo de data

Uma data ou um intervalo, digitado na máscara do `locale` ou escolhido no calendário, com limites, dias bloqueados e feriados. Serve solto ou no `FormBuilder`, pelo `type: "date"`.

```tsx
import { DateField } from "@geminexus/reactify";
```

## API

### Props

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

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `((value: Date) => void) \| ((value: DateRangeValue \| undefined) => void) \| ((value: string \| undefined) => void) \| ((value: IsoDateRangeValue \| undefined) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

### Partes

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

- A data digitada segue a máscara do `locale` (dd/mm/aaaa em pt-BR); o calendário é opcional.
- O nome acessível de cada dia traz a data por extenso e, no feriado, o nome dele.
- O rótulo, a ajuda e o erro se ligam ao controle; o erro entra na descrição acessível.

## Quando usar e quando não usar

Use para um dia (prazo, entrega, vencimento) ou um período de dias. Para hora, use um **TextField** com máscara; para um mês ou ano soltos, um **SelectField**.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md)
- [SelectField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md)
