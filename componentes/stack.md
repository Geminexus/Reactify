# Stack

Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint.

```tsx
import { Stack } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `direction` (aceita breakpoint) | `Responsive<StackDirection>` | `"vertical"` | `vertical` (padrão): pilha. `horizontal`: fileira. Aceita um valor por breakpoint, `{ base: "vertical", md: "horizontal" }`: pilha no celular, fileira a partir de 768px (`md`). Sem `base`, abaixo do primeiro breakpoint vale `vertical`; com `{ mobile: v }`, acima do celular volta a `vertical`. Para sobrescrever pelo `className` uma classe de direção de um breakpoint, use o mesmo prefixo (`md:flex-col`; no escopo de contêiner, `@kit-md:flex-col`). |
| `gap` (aceita breakpoint) | `Responsive<FlexGap>` | `"md"` | Espaço entre os filhos, na escala do kit (`none` a `xl`). Um token vale para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint. Com `{ mobile: v }`, acima do celular volta ao padrão (o do `KitDefaults` ou `md`). Padrão: `md` (16px). @example <Stack gap={{ base: "sm", md: "lg" }} /> |
| `align` (aceita breakpoint) | `Responsive<FlexAlign>` | `"stretch"` | Alinhamento no eixo cruzado; aceita um valor por breakpoint (`{ mobile: v }` volta a `stretch` acima do celular). Padrão: `stretch`. @example <Stack align={{ base: "start", md: "baseline" }} /> |
| `justify` (aceita breakpoint) | `Responsive<FlexJustify>` | `"start"` | Distribuição no eixo principal; aceita um valor por breakpoint (`{ mobile: v }` volta a `start` acima do celular). Padrão: `start`. @example <Stack justify={{ base: "start", md: "between" }} /> |
| `wrap` | `boolean` | `true` | Quebra linha na fileira quando falta largura. Padrão: `true`. |
| `children` | `ReactNode` | — | Os itens empilhados. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [FlexAlign](https://geminexus.github.io/Reactify/api/tipos/FlexAlign.md), [FlexGap](https://geminexus.github.io/Reactify/api/tipos/FlexGap.md), [FlexJustify](https://geminexus.github.io/Reactify/api/tipos/FlexJustify.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [StackDirection](https://geminexus.github.io/Reactify/api/tipos/StackDirection.md).

## Guia

### Props

#### Direção por breakpoint

`direction={{ base: "vertical", md: "horizontal" }}`: abaixo de 768px (`md`), os totais ficam sobre as ações; dele para cima, lado a lado, com `justify="between"` levando as ações para a direita. `align` também muda: estica na pilha e alinha pela base na fileira. Troque a largura do quadro para Celular.

```tsx title="rodape-da-fatura.tsx"
import { Button, Card, Stack, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";

const fatura = { numero: "FT-2026-0331", subtotal: 1200, frete: 39.9, desconto: 60 };

function RodapeDaFatura() {
  const { formatNumber } = useFormat();
  const total = fatura.subtotal + fatura.frete - fatura.desconto;
  return (
    <Card title={`Fatura ${fatura.numero}`} subtitle="Mercado Bom Preço" className="w-full">
      {/* Pilha abaixo de 768px (`md`); dele para cima, totais à esquerda e ações à direita. */}
      <Stack
        direction={{ base: "vertical", md: "horizontal" }}
        justify="between"
        align={{ base: "stretch", md: "end" }}
        gap="lg"
      >
        <Stack gap="xs">
          <span className="text-meta text-muted-foreground tabular-nums">
            Subtotal {formatNumber("currency", fatura.subtotal)} · frete{" "}
            {formatNumber("currency", fatura.frete)} · desconto{" "}
            {formatNumber("currency", fatura.desconto)}
          </span>
          <span className="text-title font-semibold tabular-nums">
            {formatNumber("currency", total)}
          </span>
        </Stack>
        <Stack direction="horizontal" gap="sm">
          <Button prependIcon={<DownloadIcon aria-hidden />}>Baixar PDF</Button>
          <Button
            variant="flat"
            color="primary"
            prependIcon={<SendIcon aria-hidden />}
            onClick={() => toast.success(`Fatura ${fatura.numero} enviada ao cliente`)}
          >
            Enviar ao cliente
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
```

#### Fileira que quebra

Na fileira, o que não cabe desce para a linha de baixo (`wrap`, padrão). `gap={{ x: "sm", y: "xs" }}` dá um espaço por eixo: 8px entre os filtros e 4px entre as linhas.

```tsx title="filtros-ativos.tsx"
import { Button, Chip, Stack } from "@geminexus/reactify";
import { useState } from "react";

const todos = [
  "Situação: em separação",
  "Cidade: Goiânia",
  "Cidade: Anápolis",
  "Entrega: expressa",
  "Valor acima de R$ 500,00",
  "Cliente desde 2020",
];

function FiltrosAtivos() {
  const [filtros, setFiltros] = useState(todos);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {/* Fileira que quebra: 8px entre os filtros e 4px entre as linhas. */}
      <Stack direction="horizontal" gap={{ x: "sm", y: "xs" }} align="center">
        {filtros.map((filtro) => (
          <Chip key={filtro} variant="tonal" density="compact">
            {filtro}
          </Chip>
        ))}
        {filtros.length === 0 && (
          <span className="text-meta text-muted-foreground">Nenhum filtro: todos os pedidos.</span>
        )}
      </Stack>
      <Stack direction="horizontal" gap="sm">
        <Button
          size="sm"
          disabled={filtros.length === 0 ? "Não há filtro para tirar." : false}
          onClick={() => setFiltros((atuais) => atuais.slice(0, -1))}
        >
          Tirar o último
        </Button>
        <Button size="sm" variant="text" onClick={() => setFiltros(todos)}>
          Restaurar
        </Button>
      </Stack>
    </div>
  );
}
```

#### Centrar

`align` e `justify` em `center` centram nos dois eixos: o vazio de uma lista, um aviso no meio do painel.

```tsx title="sem-entregas.tsx"
import { Button, Stack } from "@geminexus/reactify";
import { CalendarPlusIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

function SemEntregas() {
  const [agendada, setAgendada] = useState(false);
  return (
    // `align` e `justify` em `center` centram nos dois eixos.
    <Stack
      align="center"
      justify="center"
      gap="sm"
      className="min-h-64 w-full rounded-lg border border-dashed border-border p-6 text-center"
    >
      <TruckIcon aria-hidden className="size-8 text-muted-foreground" />
      <p className="m-0 font-semibold">
        {agendada ? "Entrega agendada para amanhã, 9h" : "Nenhuma entrega agendada"}
      </p>
      <p className="m-0 max-w-sm text-body text-muted-foreground">
        As entregas do dia aparecem aqui, na ordem da rota.
      </p>
      <Button
        prependIcon={<CalendarPlusIcon aria-hidden />}
        disabled={agendada ? "Já há uma entrega agendada para amanhã." : false}
        onClick={() => setAgendada(true)}
      >
        Agendar entrega
      </Button>
    </Stack>
  );
}
```

#### Lista

`render={<ul />}` troca a tag: a pilha vira a lista e cada filho é um `li`, e o leitor de tela anuncia quantos itens há.

```tsx title="tarefas.tsx"
import { CheckboxField, Stack } from "@geminexus/reactify";
import { useId } from "react";

const tarefas = [
  "Separar o pedido 4F2A9C",
  "Emitir a fatura FT-2026-0331",
  "Conferir o estoque de café de 500 g",
  "Ligar para a Padaria Estrela sobre a entrega atrasada",
];

function Tarefas() {
  const tituloId = useId();
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <h2 id={tituloId} className="m-0 text-title font-semibold">
        Tarefas de hoje
      </h2>
      {/* `render` troca a tag: a pilha vira a lista. O `role` devolve o anúncio
          de lista que o `list-none` tira no Safari com o VoiceOver. */}
      <Stack render={<ul />} role="list" aria-labelledby={tituloId} gap="xs" className="m-0 p-0">
        {tarefas.map((tarefa, indice) => (
          <li key={tarefa} className="list-none rounded-md border border-border px-3 py-2">
            <CheckboxField label={tarefa} defaultValue={indice === 0} />
          </li>
        ))}
      </Stack>
    </div>
  );
}
```

## Acessibilidade

- A `Stack` não tem papel nem foco: é só layout. A ordem de leitura e do Tab é a do código, em qualquer direção.
- Para uma lista de verdade, use `render={<ul />}` e filhos `li`: o leitor de tela anuncia a lista e o número de itens.

## Quando usar e quando não usar

Use para o espaço entre blocos sem classe solta: grupos apertados (`xs`, `sm`) e separação generosa (`lg`, `xl`).

- Para colunas de largura definida, prefira a **Row** com **Col**.
- Para um conteúdo com uma lateral fixa, use o **SplitLayout**.
- Para uma lista de registros com busca e seleção, use a **List**.

## Veja também

- [Row](https://geminexus.github.io/Reactify/componentes/row.md)
- [SplitLayout](https://geminexus.github.io/Reactify/componentes/split-layout.md)
