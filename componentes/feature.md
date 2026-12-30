# Feature

Um recurso, benefício ou passo: ícone num quadro tonal, título e uma frase. Vários numa grade formam a seção de recursos.

```tsx
import { Feature } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | O ícone do recurso, num quadro tonal. |
| `title` (obrigatória) | `ReactNode` | — | O nome do recurso. |
| `description` | `ReactNode` | — | Uma ou duas frases sobre ele. |
| `href` | `string` | — | Com `href`, o título vira link e o bloco inteiro fica clicável. |
| `children` | `ReactNode` | — | Conteúdo livre abaixo da descrição (uma lista, um "Saiba mais"). |
| `layout` | `"vertical" \| "horizontal"` | `"vertical"` | O ícone em cima (`vertical`) ou ao lado do texto (`horizontal`). Padrão: `"vertical"`. |
| `color` | `KitColor` | `"primary"` | O tom do quadro do ícone: um tom do kit ou uma cor CSS. Padrão: `"primary"`. |
| `centered` | `boolean` | `false` | Texto centrado (só no `vertical`). Padrão: `false`. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | O nível do título. Padrão: 3. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<FeaturePart>` | — | Classes por parte (`featureParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-layout` (`"vertical" | "horizontal"`): A forma em vigor (`layout`).
- `classNames.icon`
- `classNames.body`
- `classNames.title`
- `classNames.description`
- `classNames.link`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FeaturePart](https://geminexus.github.io/Reactify/api/tipos/FeaturePart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md).

## Anatomia

- `className`: Raiz
- `classNames.icon`: Quadro do ícone
- `classNames.body`: Coluna de texto
- `classNames.title`: Título (h2 a h6)
- `classNames.description`: Descrição
- `classNames.link`: Link do título (com href)

## Guia

### Props

#### Numa grade

O uso mais comum: a lista de recursos numa `Grid`, que põe quantas colunas couberem. O `Feature` não tem moldura nem largura própria: ocupa a célula.

```tsx title="grade.tsx"
import { Feature, Grid } from "@geminexus/reactify";

import { features } from "./recursos";

function FeatureGrid() {
  return (
    <Grid minItemWidth={15} maxColumns={3} gap="lg" className="w-full">
      {features.map((feature) => (
        <Feature key={feature.title} {...feature} />
      ))}
    </Grid>
  );
}
```

```tsx title="recursos.tsx"
import {
  BoxesIcon,
  FileTextIcon,
  LineChartIcon,
  PackageIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

export const features = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos em um fluxo só",
    description: "Do carrinho à entrega, cada pedido mostra a etapa em que está e quem cuida dela.",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque que avisa",
    description: "Saldo por depósito e alerta de reposição antes de o produto acabar.",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas conciliadas",
    description: "Emissão, vencimento e baixa automática quando o pagamento cai.",
  },
  {
    icon: <TruckIcon aria-hidden />,
    title: "Entregas rastreadas",
    description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
  },
  {
    icon: <UsersIcon aria-hidden />,
    title: "Clientes com histórico",
    description: "Compras, contatos e preferências de cada cliente numa ficha só.",
  },
  {
    icon: <LineChartIcon aria-hidden />,
    title: "Relatórios prontos",
    description: "Receita, margem e giro por período, sem montar planilha.",
  },
];
```

#### Forma e alinhamento

`layout` é `"vertical"`, `"horizontal"` (padrão `"vertical"`): o ícone em cima ou ao lado do texto. `centered` centra o texto, e só vale no `vertical`. O ícone ao lado serve à lista em uma coluna; o centrado, a poucos itens com frase curta.

```tsx title="formas.tsx"
import { Feature, Grid } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

const delivery = {
  icon: <TruckIcon aria-hidden />,
  title: "Entregas rastreadas",
  description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
};

function Layouts() {
  return (
    <Grid minItemWidth={14} gap="lg" className="w-full">
      <Feature {...delivery} />
      <Feature {...delivery} centered />
      <Feature {...delivery} layout="horizontal" />
    </Grid>
  );
}
```

#### Cor do ícone

`color` pinta o quadro do ícone com um tom do kit ou uma cor CSS livre (padrão `"primary"`). Use o tom pelo significado, não para colorir a grade: uma seção de recursos fica melhor numa cor só.

```tsx title="cores.tsx"
import { Feature, Grid } from "@geminexus/reactify";
import { AlertTriangleIcon, BadgeCheckIcon, ClockIcon, PaletteIcon } from "lucide-react";

function Colors() {
  return (
    <Grid minItemWidth={14} maxColumns={2} gap="lg" className="w-full">
      <Feature
        color="success"
        icon={<BadgeCheckIcon aria-hidden />}
        title="Pagamento confirmado"
        description="A baixa da fatura acontece sozinha quando o valor cai na conta."
      />
      <Feature
        color="warning"
        icon={<AlertTriangleIcon aria-hidden />}
        title="Estoque no limite"
        description="O aviso chega quando o saldo cruza o mínimo que você definiu."
      />
      <Feature
        color="info"
        icon={<ClockIcon aria-hidden />}
        title="Prazo à vista"
        description="Cada pedido mostra quanto tempo falta para a data prometida."
      />
      <Feature
        // Uma cor CSS livre: o quadro usa a cor em 14% e o ícone segue o texto.
        color="oklch(0.65 0.2 320)"
        icon={<PaletteIcon aria-hidden />}
        title="Vitrine com a sua marca"
        description="Cores, logo e domínio próprios na página de compra."
      />
    </Grid>
  );
}
```

#### Com link

Com `href`, o título vira link (pelo `linkRenderer` do `KitProvider`) e o bloco inteiro fica clicável; no hover, o título ganha o sublinhado e o ícone sobe um pouco. Dentro de um `Card`, a área de clique é o cartão todo.

```tsx title="com-link.tsx"
import { Card, Feature, Grid } from "@geminexus/reactify";
import { BoxesIcon, FileTextIcon, PackageIcon } from "lucide-react";

const modules = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos",
    description: "Acompanhe cada pedido, da compra à entrega.",
    href: "/recursos/pedidos",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque",
    description: "Saldo por depósito, inventário e reposição.",
    href: "/recursos/estoque",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas",
    description: "Emissão, cobrança e conciliação bancária.",
    href: "/recursos/faturas",
  },
];

function LinkedFeatures() {
  return (
    <Grid minItemWidth={14} className="w-full">
      {modules.map((module) => (
        // O bloco não tem moldura: o `Card` a dá, e o link cobre o cartão todo.
        <Card key={module.title} variant="outlined">
          <Feature {...module} />
        </Card>
      ))}
    </Grid>
  );
}
```

#### Conteúdo a mais

O `children` entra abaixo da descrição: uma lista do que o recurso cobre, um selo, um trecho de código.

```tsx title="com-lista.tsx"
import { Feature } from "@geminexus/reactify";
import { CheckIcon, TruckIcon } from "lucide-react";

const items = [
  "Rotas do dia por entregador",
  "Prova de entrega com foto",
  "Aviso por e-mail e SMS",
];

function WithList() {
  return (
    <Feature
      layout="horizontal"
      icon={<TruckIcon aria-hidden />}
      title="Entregas rastreadas"
      description="Do centro de distribuição à porta do cliente, sem ligar para a transportadora."
      className="max-w-md"
    >
      {/* O `children` entra abaixo da descrição. */}
      <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-ui text-foreground">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2">
            <CheckIcon aria-hidden className="size-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </Feature>
  );
}
```

### Exemplos

#### Como funciona, em três passos

O `icon` aceita qualquer nó: aqui, o número do passo, num quadro redondo (`classNames.icon`) e no tom `neutral`. Com `centered`, os três passos leem como uma sequência.

```tsx title="como-funciona.tsx"
import { Feature, Grid } from "@geminexus/reactify";

const steps = [
  {
    title: "Importe o catálogo",
    description: "Suba a planilha de produtos ou conecte a loja virtual que você já usa.",
  },
  {
    title: "Receba os pedidos",
    description: "Cada venda entra na fila de separação, com o estoque já reservado.",
  },
  {
    title: "Acompanhe a entrega",
    description: "O cliente recebe o rastreio e você vê o que está atrasado.",
  },
];

function HowItWorks() {
  return (
    <Grid minItemWidth={14} gap="lg" className="w-full">
      {steps.map((step, index) => (
        <Feature
          key={step.title}
          centered
          color="neutral"
          // O "ícone" é o número do passo: qualquer nó cabe no quadro.
          icon={<span className="text-ui font-semibold tabular-nums">{index + 1}</span>}
          title={step.title}
          description={step.description}
          classNames={{ icon: "rounded-full" }}
        />
      ))}
    </Grid>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Com `href`, leva o foco ao link do título. |

- O título é um heading (`headingLevel`, padrão `3`): um nível abaixo do título da seção em que a grade está.
- O quadro do ícone é decorativo (`aria-hidden`): o título diz o que o recurso é.
- Com `href`, há um link só, com o título como nome, e a área dele cobre o bloco; o anel de foco aparece em volta do bloco inteiro.
- Não ponha outro link nem botão dentro de um `Feature` com `href`: ele ficaria embaixo da área do link.

## Quando usar e quando não usar

Use para listar recursos, benefícios ou passos: a seção de recursos de uma página de apresentação, o "como funciona" de uma tela vazia, os módulos de um produto.

- Para o bloco com moldura, mídia e ações, use o **Card** (ou o `Feature` dentro dele).
- Para um número com variação, use a **Metric**.
- Para uma lista de itens com ação por linha, use a **List**.

## Veja também

- [Grid](https://geminexus.github.io/Reactify/componentes/grid.md)
- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
