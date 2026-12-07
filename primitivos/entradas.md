# Entradas

Os controles crus de entrada, sobre o Base UI, para montar um campo fora do padrão. No formulário do dia a dia, use os [campos do kit](https://geminexus.github.io/Reactify/componentes.md#formulario), que já trazem rótulo, erro e validação.

## Field

Junta rótulo, controle e descrição num campo, com o espaçamento e o estado de erro do kit.

```tsx
import { Field, FieldLabel, FieldDescription } from "@geminexus/reactify/primitives";
```

```tsx title="campo.tsx"
import { Field, FieldDescription, FieldLabel, Input } from "@geminexus/reactify/primitives";

function CodigoDoProduto() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="codigo-do-produto">Código do produto</FieldLabel>
      <Input id="codigo-do-produto" placeholder="PRD-0042" />
      <FieldDescription>Aparece na etiqueta da caixa.</FieldDescription>
    </Field>
  );
}
```

### Field

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical" \| "responsive" \| null` | `"vertical"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### FieldLabel

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### FieldDescription

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Label

O rótulo solto de um controle. Com `htmlFor` apontando para o `id`, clicar no texto foca o campo.

```tsx
import { Label } from "@geminexus/reactify/primitives";
```

```tsx title="rotulo.tsx"
import { Input, Label } from "@geminexus/reactify/primitives";

function InvoiceEmail() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="email-da-fatura">E-mail para a fatura</Label>
      <Input id="email-da-fatura" type="email" placeholder="financeiro@exemplo.com" />
    </div>
  );
}
```

### Props

Sem props próprias.

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Input

A caixa de texto de uma linha. Ligue o rótulo pelo `id` (`Label` com `htmlFor`).

```tsx
import { Input } from "@geminexus/reactify/primitives";
```

```tsx title="input.tsx"
import { Input, Label } from "@geminexus/reactify/primitives";

function CouponCode() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="codigo-do-cupom">Código do cupom</Label>
      <Input
        id="codigo-do-cupom"
        autoComplete="off"
        spellCheck={false}
        placeholder="FRETEGRATIS"
        className="uppercase"
      />
    </div>
  );
}
```

### Props

Sem props próprias.

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## InputGroup

Uma caixa com peças dentro: ícone, prefixo, botão. O `InputGroupAddon` fica no início ou no fim.

```tsx
import { InputGroup, InputGroupAddon } from "@geminexus/reactify/primitives";
```

```tsx title="busca.tsx"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { SearchIcon } from "lucide-react";

function BuscarPedidos() {
  return (
    <InputGroup className="w-full max-w-xs">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput aria-label="Buscar pedidos" placeholder="Buscar pedidos" />
    </InputGroup>
  );
}
```

### InputGroup

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### InputGroupAddon

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `align` | `"inline-end" \| "inline-start" \| "block-start" \| "block-end" \| null` | `"inline-start"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Textarea

Texto de várias linhas, que cresce com o conteúdo.

```tsx
import { Textarea } from "@geminexus/reactify/primitives";
```

```tsx title="observacoes.tsx"
import { Label, Textarea } from "@geminexus/reactify/primitives";

function ObservacoesDaEntrega() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="observacoes">Observações da entrega</Label>
      <Textarea id="observacoes" placeholder="Portão azul; tocar o interfone 12." />
    </div>
  );
}
```

### Props

Sem props próprias.

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Checkbox

Liga ou desliga uma opção. Dentro do `Label`, o texto inteiro vira área de clique.

```tsx
import { Checkbox } from "@geminexus/reactify/primitives";
```

```tsx title="nota-por-email.tsx"
import { Checkbox, Label } from "@geminexus/reactify/primitives";

function NotaPorEmail() {
  return (
    <Label className="flex items-center gap-2">
      <Checkbox defaultChecked />
      Enviar a nota fiscal por e-mail
    </Label>
  );
}
```

### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## RadioGroup

Uma escolha entre poucas opções à vista; as setas andam entre elas.

```tsx
import { RadioGroup, RadioGroupItem } from "@geminexus/reactify/primitives";
```

```tsx title="pagamento.tsx"
import { Label, RadioGroup, RadioGroupItem } from "@geminexus/reactify/primitives";

const formas = [
  { value: "pix", label: "Pix" },
  { value: "cartao", label: "Cartão de crédito" },
  { value: "boleto", label: "Boleto" },
];

function FormaDePagamento() {
  return (
    <RadioGroup defaultValue="pix" aria-label="Forma de pagamento">
      {formas.map((forma) => (
        <Label key={forma.value} className="flex items-center gap-2">
          <RadioGroupItem value={forma.value} />
          {forma.label}
        </Label>
      ))}
    </RadioGroup>
  );
}
```

### RadioGroup

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### RadioGroupItem

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Switch

Liga ou desliga algo que vale na hora, sem botão de salvar.

```tsx
import { Switch } from "@geminexus/reactify/primitives";
```

```tsx title="aviso.tsx"
import { Label, Switch } from "@geminexus/reactify/primitives";

function AvisoDeSaida() {
  return (
    <Label className="flex items-center gap-2">
      <Switch defaultChecked />
      Avisar o cliente quando o pedido sair
    </Label>
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default"` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Select

Uma escolha numa lista fechada. Passe as opções em `items` para o `SelectValue` mostrar o rótulo.

```tsx
import { SelectTrigger } from "@geminexus/reactify/primitives";
```

```tsx title="selecao.tsx"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@geminexus/reactify/primitives";

const depositos = [
  { value: "centro", label: "Depósito Centro" },
  { value: "contagem", label: "Depósito Contagem" },
  { value: "betim", label: "Depósito Betim" },
];

function DepositoDeSaida() {
  return (
    <Select items={depositos} defaultValue="centro">
      <SelectTrigger aria-label="Depósito de saída" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {depositos.map((deposito) => (
          <SelectItem key={deposito.value} value={deposito.value}>
            {deposito.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` | `"sm" \| "default"` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## Combobox

Uma escolha numa lista longa, com busca ao digitar. A lista recebe `items` e desenha cada um por função.

```tsx
import { ComboboxInput, ComboboxItem } from "@geminexus/reactify/primitives";
```

```tsx title="produto.tsx"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@geminexus/reactify/primitives";

const products = [
  "Caderno universitário",
  "Caneta esferográfica azul",
  "Papel A4 (500 folhas)",
  "Grampeador de mesa",
  "Pasta com elástico",
  "Marca-texto amarelo",
];

function ProductSearch() {
  return (
    <Combobox items={products}>
      <ComboboxInput
        aria-label="Produto"
        placeholder="Buscar produto"
        className="w-full max-w-xs"
      />
      <ComboboxContent>
        <ComboboxEmpty>Nenhum produto encontrado.</ComboboxEmpty>
        <ComboboxList>
          {(product: string) => (
            <ComboboxItem key={product} value={product}>
              {product}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

### ComboboxInput

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `showTrigger` | `boolean` | `true` |  |
| `showClear` | `boolean` | `false` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ComboboxItem

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Slider

Um valor numa faixa. `showValue="always"` mostra o número acima do marcador.

```tsx
import { Slider } from "@geminexus/reactify/primitives";
```

```tsx title="desconto.tsx"
import { Slider } from "@geminexus/reactify/primitives";

function DescontoDoPedido() {
  return (
    <Slider
      aria-label="Desconto do pedido, em %"
      defaultValue={[10]}
      max={30}
      showValue="always"
      className="w-full max-w-xs"
    />
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `thumbLabels` | `readonly string[]` | — | Um nome acessível por polegar (intervalo: "Mínimo", "Máximo"). |
| `inputRef` | `Ref<HTMLInputElement>` | — | `ref` do `<input type="range">` do primeiro polegar (o foco de erro do formulário). |
| `showValue` | `"always" \| "drag"` | — | Balão com o valor em cima do polegar. `always` fica sempre à vista; `drag` aparece ao arrastar, ao passar o mouse e ao focar pelo teclado. |
| `formatValue` | `(value: number) => string` | — |  |
| `marks` | `readonly SliderMark[]` | — | Marcas sob a régua, com o rótulo quando houver. |
| `classNames` | `ClassNames<SliderPart>` | — | Classes dos elementos internos (`sliderParts`); a raiz segue no `className`. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.track`
- `classNames.indicator`
- `classNames.thumb`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [SliderMark](https://geminexus.github.io/Reactify/api/tipos/SliderMark.md), [SliderPart](https://geminexus.github.io/Reactify/api/tipos/SliderPart.md).

## Calendar

Os dias de um mês para escolher uma data ou um período. O idioma vem do `KitProvider`; `holidays` marca os feriados.

```tsx
import { Calendar } from "@geminexus/reactify/primitives";
```

```tsx title="entrega.tsx"
import { Calendar } from "@geminexus/reactify/primitives";
import { useState } from "react";

function DeliveryDay() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 15));
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={new Date(2026, 11, 1)}
      disabled={{ dayOfWeek: [0] }}
      holidays={[{ date: new Date(2026, 11, 25), name: "Natal" }]}
      className="rounded-lg border border-border"
    />
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `buttonVariant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"ghost"` |  |
| `holidays` | `readonly CalendarHoliday[]` | — | Dias marcados com o nome em tooltip e no nome acessível; seguem escolhíveis. |

Repassa também as props do react-day-picker.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [CalendarHoliday](https://geminexus.github.io/Reactify/api/tipos/CalendarHoliday.md).
