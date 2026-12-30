# Skeleton

O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela, avatar, métrica ou formulário.

```tsx
import { Skeleton } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `preset` | `"form" \| "table" \| "text" \| "list" \| "card" \| "avatar" \| "metric"` | — | Parágrafo: `lines` linhas, a última mais curta. Tabela: cabeçalho e `rows` linhas. `columns` é a quantidade ou a descrição das colunas reais (cabeçalho e largura). Abaixo do `cardBelow` (padrão `md`, 48rem do contêiner) vira cartões, como a `DataTable`. É contêiner de consulta: a largura vem do pai (num pai que encolhe ao conteúdo, dê largura a ele). Lista: `rows` itens de título e descrição, com ou sem avatar à esquerda. Cartão: título (com avatar, se pedido) e `lines` linhas de texto. Avatar: o círculo de 40px. Métrica: o rótulo e o valor, na caixa da `Metric` real (as mesmas linhas de texto), para o número chegar sem deslocar a grade. Liga a variação e o gráfico que a métrica real mostra. Formulário: `fields` pares de rótulo e campo, na grade do `FormBuilder`, e a linha de ações no fim. O campo tem a altura do campo real na densidade da subárvore. |
| `animation` | `"pulse" \| "shimmer"` | `"pulse"` | Como o bloco se move enquanto carrega: `pulse` (a opacidade vai e volta) ou `shimmer` (um brilho atravessa o bloco). Aceita padrão pelo `KitDefaults` (chave `Skeleton`). Padrão: `"pulse"`. |
| `count` | `number` | — | Quantos blocos iguais desenhar, um depois do outro, como irmãos (o contêiner de fora dá o espaço entre eles): seis cartões de uma grade, oito linhas de uma lista própria. Padrão: 1. |
| `classNames` | `ClassNames<SkeletonPart>` | — | Classes por parte: `block` é cada forma que pulsa (as do preset e o próprio bloco simples). `className` é a região (no bloco simples, o próprio bloco). |
| `loading` | `boolean` | — | `false` desenha só os `children`, sem a região que anuncia "Carregando"; `true` (padrão) desenha o preset no lugar deles. Com `children`, o esqueleto vira o envoltório do conteúdo: `loading={query.isPending}`. |
| `lines` | `number` | — | Quantidade de linhas do parágrafo. Padrão: 3. Linhas de texto sob o título. Padrão: 3. |
| `cardBelow` | `false \| "sm" \| "md" \| "lg" \| "xl"` | `"md"` | O mesmo `cardBelow` da `DataTable` que o esqueleto imita: abaixo dessa largura do contêiner, cartões; `false`, sempre tabela. Padrão `"md"`; aceita padrão pelo `KitDefaults` (chave `Skeleton`). |
| `rows` | `number` | — | Linhas abaixo do cabeçalho. Padrão: 5. Quantidade de itens. Padrão: 4. |
| `columns` | `number \| readonly SkeletonColumn[]` | — | Quantidade de colunas ou a descrição das colunas reais (cabeçalho e largura), para o esqueleto ter a forma da tabela. Padrão: 4. Campos por linha a partir de `md` (768px da tela ou, num escopo de contêiner como a `Drawer`, dele); abaixo, um por linha, como a grade do `FormBuilder`. Padrão: 1. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro das linhas, o mesmo da `DataTable`: a linha do esqueleto tem a altura da linha real; os cartões do contêiner estreito usam o mesmo degrau na escala de bloco. Aceita valor por breakpoint, resolvido por CSS. Respiro de cada item, o do `ListItem` real. Padrão: o da subárvore. Aceita valor por breakpoint, resolvido por CSS. Respiro interno do cartão, o do `Card` real. Padrão: o da subárvore. Aceita valor por breakpoint, resolvido por CSS. |
| `avatar` | `boolean` | `false` | Círculo de avatar à esquerda de cada item. Padrão: `false`. Círculo de avatar ao lado do título. Padrão: `false`. |
| `delta` | `boolean` | `false` | Guarda o lugar do selo de variação (`delta` da `Metric`). Padrão: `false`. |
| `sparkline` | `boolean` | `false` | Guarda o lugar do gráfico de tendência (`sparkline` da `Metric`). Padrão: `false`. |
| `size` | `"md" \| "lg"` | `"md"` | O tamanho do valor, o mesmo `size` da `Metric`. Padrão: `"md"`. |
| `layout` | `"label-first" \| "value-first"` | `"label-first"` | A ordem visual, o mesmo `layout` da `Metric`. Padrão: `"label-first"`. |
| `fields` | `number` | — | Quantidade de campos. Padrão: 3. |
| `actions` | `number` | — | Botões na linha de ações, à direita; `0` tira a linha. Padrão: 1. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-preset` (`"text" | "table" | "list" | "card" | "avatar" | "metric" | "form"`): O preset em vigor (`preset`); o bloco simples não o tem.
  - `data-card-below` (`"sm" | "md" | "lg" | "xl" | "none"`): Preset `table`: o corte do modo cartão (`cardBelow`; `none` com `false`), que a variante `table-card:` lê.
- `classNames.block`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SkeletonColumn](https://geminexus.github.io/Reactify/api/tipos/SkeletonColumn.md), [SkeletonPart](https://geminexus.github.io/Reactify/api/tipos/SkeletonPart.md).

## Anatomia

- `className`: Raiz
- `classNames.block`: Forma que pulsa

## Guia

### Props

#### Presets

Com `preset`, o esqueleto é o lugar de uma região inteira e anuncia “Carregando” ao leitor de tela. `text` e `card` contam `lines`; `list` conta `rows`; `list` e `card` aceitam `avatar`.

```tsx title="presets.tsx"
import { Skeleton } from "@geminexus/reactify";

function Presets() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">text</p>
        <Skeleton preset="text" lines={4} />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">list, com avatar</p>
        <Skeleton preset="list" rows={3} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">card, com avatar</p>
        <Skeleton preset="card" lines={2} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">avatar</p>
        <Skeleton preset="avatar" />
      </section>
    </div>
  );
}
```

#### Tabela com as colunas reais

Em `columns`, a descrição das colunas da tabela (cabeçalho e largura) dá ao esqueleto a forma dela; `align: "end"` encosta o traço à direita e `height` dá a altura de um controle. Abaixo do `cardBelow` (padrão `md`, 768px de contêiner), vira cartões, como a `DataTable`; a `density` aceita valor por breakpoint.

```tsx title="tabela.tsx"
import { Skeleton } from "@geminexus/reactify";

function InvoiceTableSkeleton() {
  return (
    // O preset `table` mede o contêiner: abaixo de 768px (o `cardBelow` padrão), vira cartões.
    <div className="w-full">
      <Skeleton
        preset="table"
        rows={4}
        aria-label="Carregando faturas"
        columns={[
          { header: "Fatura", width: "5rem" },
          { header: "Cliente", width: "12rem" },
          { header: "Vencimento", width: "6.5rem" },
          { header: "Valor", width: "5rem", align: "end" },
          { width: "2.25rem", height: "2.25rem", align: "end", shrink: true },
        ]}
      />
    </div>
  );
}
```

#### Métrica

`metric` tem a caixa da **Metric**: o rótulo e o valor nas mesmas linhas de texto. `delta` e `sparkline` guardam o lugar do selo e do gráfico que a métrica real mostra; `size` e `layout` são os dela. Use quando o rótulo também vem da busca; com o rótulo já conhecido, o `loading` da própria `Metric` basta.

```tsx title="metricas.tsx"
import { Button, Metric, Skeleton } from "@geminexus/reactify";
import { useState } from "react";

// O cartão de cada métrica: o mesmo com o esqueleto e com o número.
const card = "rounded-lg border border-border bg-card p-4";

function MetricSkeletons() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar os números" : "Carregar de novo"}
      </Button>
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
        {/* O esqueleto liga o que a métrica real mostra: o selo e o gráfico. */}
        <div className={card}>
          <Skeleton preset="metric" delta loading={loading} aria-label="Carregando a receita">
            <Metric
              label="Receita no mês"
              value={48_200}
              format="currency"
              delta={{ value: 0.12, format: "percent", goodWhen: "up" }}
            />
          </Skeleton>
        </div>
        <div className={card}>
          <Skeleton
            preset="metric"
            delta
            sparkline
            loading={loading}
            aria-label="Carregando os pedidos"
          >
            <Metric
              label="Pedidos"
              value={1_284}
              delta={{ value: 96, goodWhen: "up" }}
              sparkline={[980, 1_040, 1_010, 1_120, 1_190, 1_160, 1_284]}
            />
          </Skeleton>
        </div>
        <div className={card}>
          <Skeleton preset="metric" loading={loading} aria-label="Carregando o estoque">
            <Metric label="Produtos sem estoque" value={7} />
          </Skeleton>
        </div>
      </div>
    </div>
  );
}
```

#### Formulário

`form` desenha `fields` pares de rótulo e campo e a linha de ações (`actions` botões; `0` tira). O campo tem a altura do campo real na densidade em vigor. `columns` põe os campos lado a lado a partir de `md` (768px da tela ou, dentro de uma `Drawer` ou de um painel do `SplitLayout`, do contêiner); abaixo disso, um por linha, como o `FormBuilder`.

```tsx title="formulario.tsx"
import { Button, FormBuilder, Skeleton, toast } from "@geminexus/reactify";
import { useState } from "react";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string().optional(),
  city: z.string().optional(),
});

function FormSkeleton() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar o cliente" : "Carregar de novo"}
      </Button>
      {/* Quatro campos, dois por linha a partir de 768px, e o botão de salvar. */}
      <Skeleton
        preset="form"
        fields={4}
        columns={2}
        loading={loading}
        aria-label="Carregando o cliente"
      >
        <FormBuilder
          schema={customerSchema}
          defaultValues={{
            name: "Mercado Bom Preço",
            email: "compras@bompreco.com.br",
            phone: "31999990000",
            city: "Belo Horizonte",
          }}
          fields={[
            { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 6 } },
            {
              name: "email",
              type: "text",
              inputType: "email",
              label: "E-mail",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "phone",
              type: "text",
              label: "Telefone",
              mask: "phone",
              colSpan: { base: 12, md: 6 },
            },
            { name: "city", type: "text", label: "Cidade", colSpan: { base: 12, md: 6 } },
          ]}
          submitLabel="Salvar cliente"
          onSubmit={() => {
            toast.success("Cliente salvo");
          }}
        />
      </Skeleton>
    </div>
  );
}
```

#### Envoltório

Com `children`, o preset guarda o lugar do conteúdo: com `loading`, desenha o esqueleto; sem, só o conteúdo, sem a região que anuncia.

```tsx title="envoltorio.tsx"
import { Button, Card, Skeleton } from "@geminexus/reactify";
import { useState } from "react";

function SkeletonWrapper() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar o pedido" : "Carregar de novo"}
      </Button>
      {/* Carregando, o preset no lugar; pronto, só o conteúdo, sem a região que anuncia. */}
      <Skeleton preset="card" lines={2} loading={loading}>
        <Card title="Pedido #4821" subtitle="Mercado Bom Preço">
          <p className="text-ui text-muted-foreground">
            14 itens, entrega prevista para sexta-feira.
          </p>
        </Card>
      </Skeleton>
    </div>
  );
}
```

#### Bloco simples

Sem `preset`, é só a forma, no tamanho do `className`, e decorativa: quem a usa anuncia o carregamento (aqui, a região com `role="status"`).

```tsx title="bloco-simples.tsx"
import { Skeleton } from "@geminexus/reactify";

function PlainBlock() {
  return (
    // O bloco simples é decorativo: quem o usa anuncia o carregamento.
    <div role="status" aria-label="Carregando produto" className="flex w-full max-w-sm gap-4">
      <Skeleton className="size-20 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col gap-2 pt-1">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-2 h-6 w-24" />
      </div>
    </div>
  );
}
```

#### Vários blocos iguais

No bloco simples, `count` desenha a mesma forma várias vezes, como irmãos: os seis cartões de uma grade, as linhas de uma lista própria. O contêiner de fora dá as colunas e o espaço entre eles.

```tsx title="varios-blocos.tsx"
import { Skeleton } from "@geminexus/reactify";

function ProductGridLoading() {
  return (
    // Os blocos saem como irmãos: a grade de fora dá as colunas e o espaço.
    <div
      role="status"
      aria-label="Carregando produtos"
      className="grid w-full max-w-xl grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4"
    >
      <Skeleton count={6} className="h-32 rounded-lg" />
    </div>
  );
}
```

### Exemplos

#### Carregamento de uma lista

As entregas do dia chegam depois de 1,5 s; até lá, quatro itens de esqueleto no lugar delas. Clique em Recarregar. A `List` e a `DataTable` já trazem o esqueleto pelo `loading` delas; o preset serve à lista que o app desenha.

```tsx title="entregas-do-dia.tsx"
import { Button, Card, Skeleton } from "@geminexus/reactify";
import { RefreshCwIcon, TruckIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { deliveries } from "./entregas";

function TodayDeliveries() {
  const [loading, setLoading] = useState(true);

  // A busca de mentira do exemplo: as entregas chegam em 1,5 s.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Card
      title="Entregas de hoje"
      className="w-full max-w-md"
      headerActions={
        <Button
          size="sm"
          variant="text"
          prependIcon={<RefreshCwIcon aria-hidden />}
          disabled={loading ? "As entregas estão carregando." : undefined}
          onClick={() => setLoading(true)}
        >
          Recarregar
        </Button>
      }
    >
      {/* O esqueleto tem a forma da lista: quatro itens com o círculo à esquerda. */}
      <Skeleton preset="list" rows={4} avatar loading={loading} aria-label="Carregando entregas">
        <ul className="flex flex-col">
          {deliveries.map((delivery) => (
            <li key={delivery.id} className="flex items-center gap-3 py-2.5">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
              >
                <TruckIcon className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="text-ui font-medium break-words">
                  Pedido #{delivery.order} · {delivery.customer}
                </span>
                <span className="text-meta text-muted-foreground tabular-nums">
                  {delivery.window} · {delivery.city}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Skeleton>
    </Card>
  );
}
```

```ts title="entregas.ts"
export interface Delivery {
  id: string;
  order: string;
  customer: string;
  city: string;
  window: string;
}

export const deliveries: Delivery[] = [
  { id: "e1", order: "4821", customer: "Mercado Bom Preço", city: "Campinas", window: "8h–10h" },
  { id: "e2", order: "4820", customer: "Padaria Trigo Fino", city: "Sorocaba", window: "10h–12h" },
  { id: "e3", order: "4818", customer: "Café Serra Azul", city: "Jundiaí", window: "13h–15h" },
  { id: "e4", order: "4815", customer: "Oficina do Bairro", city: "Valinhos", window: "15h–17h" },
];
```

## Acessibilidade

- O preset é uma região `role="status"` com o nome “Carregando”; um `aria-label` próprio (“Carregando entregas”) troca o nome. As formas ficam fora do leitor de tela.
- O bloco simples não anuncia nada: ponha-o numa região que anuncie.

## Quando usar e quando não usar

Use quando se conhece a forma do conteúdo que vem: o esqueleto copia essa forma, e a tela não salta quando ele chega.

- Para a ação em andamento de um botão, use o `loading` do **Button**.
- Para uma tarefa longa com porcentagem, use o **Progress**.
- Para uma busca com vazio e erro, o **QueryState** já desenha o esqueleto.
- O `FormBuilder` com `loadDefaults` e a `Metric` com `loading` já trazem o próprio esqueleto; os presets `form` e `metric` servem à tela que ainda não montou a peça.

## Veja também

- [QueryState](https://geminexus.github.io/Reactify/componentes/query-state.md)
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md)
