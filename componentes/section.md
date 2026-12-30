# Section

Faixa de página com rótulo, título, descrição, ações e conteúdo, no respiro e na largura certos: o bloco de uma página de apresentação ou de uma página longa de app.

```tsx
import { Section } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `eyebrow` | `ReactNode` | — | Rótulo curto acima do título ("Recursos", "Preços"). |
| `title` | `ReactNode` | — | O título da seção. Sem ele, a seção não tem cabeçalho (só o conteúdo). |
| `description` | `ReactNode` | — | Uma ou duas frases abaixo do título. |
| `actions` | `ReactNode` | — | Ações do cabeçalho (um "Ver todos", um par de botões). |
| `children` | `ReactNode` | — | O conteúdo da seção. |
| `align` | `"start" \| "center"` | `"start"` | O cabeçalho encostado no começo ou centrado. Padrão: `"start"`. |
| `tone` | `"plain" \| "muted" \| "inverse"` | `"plain"` | O fundo: `plain` (o da página), `muted` (a faixa suave que alterna com as vizinhas) ou `inverse` (a faixa escura de contraste, para a chamada final; o que vai dentro dela usa o tema escuro). Padrão: `"plain"`. |
| `spacing` | `"none" \| "sm" \| "md" \| "lg"` | `"lg"` | O respiro em cima e embaixo. Padrão: `"lg"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | O nível do título (`h1` a `h6`). Padrão: 2. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<SectionPart>` | — | Classes por parte (`sectionParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-tone` (`"plain" | "muted" | "inverse"`): O fundo (`tone`).
  - `data-align` (`"start" | "center"`): O alinhamento do cabeçalho (`align`).
- `classNames.container`
- `classNames.header`
- `classNames.eyebrow`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.content`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SectionPart](https://geminexus.github.io/Reactify/api/tipos/SectionPart.md).

## Anatomia

- `className`: Raiz
- `classNames.container`: Contêiner da largura
- `classNames.header`: Cabeçalho
- `classNames.eyebrow`: Rótulo
- `classNames.title`: Título (h1 a h6)
- `classNames.description`: Descrição
- `classNames.actions`: Ações
- `classNames.content`: Conteúdo

## Guia

### Props

#### Cabeçalho

`eyebrow`, `title`, `description` e `actions` são todos opcionais; sem nenhum, a seção é só a faixa com o conteúdo. Com largura (a partir de `md`, medido na própria seção), as ações ficam à direita do texto, alinhadas pela base; abaixo disso, descem para baixo dele. Troque a largura do quadro para Celular.

```tsx title="cabecalho.tsx"
import { Button, Section } from "@geminexus/reactify";

function SectionHeader() {
  return (
    <Section
      id="estoque"
      eyebrow="Estoque"
      title="Produtos perto do fim"
      description="Itens com menos de 10 unidades no Depósito Sul. Reponha antes do fim de semana."
      spacing="sm"
      actions={
        <>
          <Button variant="outlined">Exportar</Button>
          <Button variant="flat" color="primary">
            Repor estoque
          </Button>
        </>
      }
    />
  );
}
```

#### Alinhamento

`align` é `"start"`, `"center"` (padrão `"start"`). Centrado, o rótulo, o título, a descrição e as ações formam uma coluna no meio; o conteúdo segue na largura toda.

```tsx title="centrado.tsx"
import { Card, Grid, Section } from "@geminexus/reactify";
import { BellRingIcon, InboxIcon, TruckIcon } from "lucide-react";

const resources = [
  {
    id: "pedidos",
    icon: <InboxIcon aria-hidden />,
    title: "Pedidos num lugar só",
    text: "Loja virtual, marketplace e balcão entram na mesma fila.",
  },
  {
    id: "estoque",
    icon: <BellRingIcon aria-hidden />,
    title: "Estoque que avisa",
    text: "O alerta chega antes de o produto acabar.",
  },
  {
    id: "entrega",
    icon: <TruckIcon aria-hidden />,
    title: "Entrega rastreada",
    text: "O cliente acompanha cada etapa sem precisar ligar.",
  },
];

function CenteredHeader() {
  return (
    <Section
      id="recursos"
      eyebrow="Recursos"
      title="Tudo o que a loja precisa, sem planilha"
      description="Pedidos, estoque e entregas na mesma tela, do balcão ao depósito."
      align="center"
      spacing="md"
    >
      <Grid minItemWidth={13}>
        {resources.map((resource) => (
          <Card key={resource.id} variant="tonal" title={resource.title}>
            <span className="text-primary [&_svg]:size-5">{resource.icon}</span>
            <p className="text-body text-muted-foreground">{resource.text}</p>
          </Card>
        ))}
      </Grid>
    </Section>
  );
}
```

#### Tom

`tone` é `"plain"`, `"muted"`, `"inverse"` (padrão `"plain"`): o fundo da página, a faixa suave que alterna com as vizinhas, ou a faixa invertida (escura no tema claro, clara no escuro).

```tsx title="tons.tsx"
import { Section } from "@geminexus/reactify";

const tones = [
  { tone: "plain", text: "O fundo da página: a faixa de conteúdo comum." },
  { tone: "muted", text: "A faixa suave, que alterna com as vizinhas e separa sem fio." },
  { tone: "inverse", text: "A faixa invertida, para a chamada que fecha a página." },
] as const;

function SectionTones() {
  return (
    <div className="w-full">
      {tones.map(({ tone, text }) => (
        <Section
          key={tone}
          tone={tone}
          spacing="sm"
          eyebrow={tone}
          title="Entrega em todo o país"
          description={text}
        />
      ))}
    </div>
  );
}
```

#### Respiro e largura

`spacing` é o respiro em cima e embaixo: `"none"`, `"sm"`, `"md"`, `"lg"` (padrão `"lg"`); em `md` e `lg` ele cresce quando a seção passa de 768px. `width` é a largura do conteúdo, a mesma do `Container` (padrão `"contained"`).

```tsx title="respiro-e-largura.tsx"
import { Section } from "@geminexus/reactify";

function SpacingAndWidth() {
  return (
    <div className="w-full">
      <Section
        tone="muted"
        spacing="sm"
        width="narrow"
        title="Política de troca"
        description="Largura de leitura (narrow) e respiro curto (sm): um bloco de texto no meio da página."
      >
        <p className="text-body text-pretty">
          A troca pode ser pedida em até 30 dias depois da entrega, pela página do pedido. A
          primeira troca tem frete grátis; nas seguintes, o frete de volta fica com quem compra.
        </p>
      </Section>
      <Section
        spacing="lg"
        width="full"
        title="Lojas parceiras"
        description="Largura toda (full) e respiro longo (lg): a faixa que abre uma parte nova da página."
      >
        <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-ui text-muted-foreground">
          O conteúdo vai de uma borda à outra.
        </div>
      </Section>
    </div>
  );
}
```

### Exemplos

#### Seção de uma página de app

Título, um Ver todos nas ações e a grade de cartões no conteúdo. Com `id`, a seção vira uma região com o nome do título, e o leitor de tela salta direto a ela.

```tsx title="pedidos-recentes.tsx"
import { Button, Card, Chip, Grid, Section, useFormat } from "@geminexus/reactify";
import { ArrowRightIcon } from "lucide-react";

import { orders } from "./orders";

function RecentOrders() {
  const { formatNumber } = useFormat();
  return (
    <Section
      id="pedidos-recentes"
      title="Pedidos recentes"
      description="Os três últimos pedidos da loja."
      spacing="sm"
      actions={
        <Button
          href="/pedidos"
          variant="text"
          color="primary"
          appendIcon={<ArrowRightIcon aria-hidden />}
        >
          Ver todos
        </Button>
      }
    >
      <Grid minItemWidth={14}>
        {orders.map((order) => (
          <Card
            key={order.id}
            title={`Pedido #${order.id}`}
            subtitle={order.customer}
            href={`/pedidos/${order.id}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Chip variant="tonal" color={order.tone} density="compact">
                {order.status}
              </Chip>
              <span className="text-title tabular-nums">
                {formatNumber("currency", order.total)}
              </span>
            </div>
          </Card>
        ))}
      </Grid>
    </Section>
  );
}
```

```ts title="orders.ts"
export interface Order {
  id: string;
  customer: string;
  status: "Em transporte" | "Separado" | "Entregue";
  tone: "progress" | "info" | "success";
  total: number;
}

export const orders: Order[] = [
  {
    id: "4827",
    customer: "Empório Vida Plena",
    status: "Em transporte",
    tone: "progress",
    total: 1284,
  },
  { id: "4826", customer: "Livraria do Bairro", status: "Separado", tone: "info", total: 412.9 },
  { id: "4825", customer: "Café Aurora", status: "Entregue", tone: "success", total: 89.7 },
];
```

#### Chamada final

A faixa `inverse`, centrada, fecha a página com uma frase e dois botões: o principal em `flat` e o secundário em `outlined`.

```tsx title="chamada-final.tsx"
import { Button, Section } from "@geminexus/reactify";

function FinalCall() {
  return (
    <Section
      id="comecar"
      tone="inverse"
      align="center"
      title="Comece a vender hoje"
      description="Crie a conta em dois minutos e cadastre os primeiros produtos sem pagar nada."
      actions={
        <>
          <Button href="/criar-conta" variant="flat" color="primary" size="lg">
            Criar conta grátis
          </Button>
          <Button href="/contato" variant="outlined" size="lg">
            Falar com vendas
          </Button>
        </>
      }
    />
  );
}
```

#### Faixas de uma página de apresentação

Três seções empilhadas, alternando o tom: a página ganha ritmo sem fio nem cartão em volta. Cada uma tem o próprio `id` e um `h2`.

```tsx title="pagina.tsx"
import { Button, Card, Grid, Section, useFormat } from "@geminexus/reactify";

import { orders } from "./orders";

const steps = [
  {
    id: "cadastro",
    title: "1. Cadastre os produtos",
    text: "Importe a planilha ou cadastre um a um.",
  },
  { id: "venda", title: "2. Receba os pedidos", text: "Cada canal de venda cai na mesma fila." },
  {
    id: "envio",
    title: "3. Despache",
    text: "A etiqueta sai pronta e o cliente recebe o rastreio.",
  },
];

function LandingSections() {
  const { formatNumber } = useFormat();
  return (
    <div className="w-full">
      <Section
        id="como-funciona"
        eyebrow="Como funciona"
        title="Da vitrine à entrega em três passos"
        align="center"
        spacing="md"
      >
        <Grid minItemWidth={13}>
          {steps.map((step) => (
            <Card key={step.id} title={step.title}>
              <p className="text-body text-muted-foreground">{step.text}</p>
            </Card>
          ))}
        </Grid>
      </Section>
      {/* A faixa suave separa da vizinha sem fio. */}
      <Section
        id="ao-vivo"
        tone="muted"
        spacing="md"
        eyebrow="Ao vivo"
        title="Pedidos chegando agora"
        description="Uma amostra da fila de uma loja de demonstração."
        actions={<Button variant="outlined">Abrir a demonstração</Button>}
      >
        <Grid minItemWidth={13}>
          {orders.map((order) => (
            <Card key={order.id} title={`Pedido #${order.id}`} subtitle={order.customer}>
              <div className="flex items-baseline justify-between gap-3 text-ui">
                <span className="text-muted-foreground">{order.status}</span>
                <span className="font-semibold tabular-nums">
                  {formatNumber("currency", order.total)}
                </span>
              </div>
            </Card>
          ))}
        </Grid>
      </Section>
      <Section
        id="criar-conta"
        tone="inverse"
        align="center"
        spacing="md"
        title="Pronto para a primeira venda?"
        description="Sem cartão de crédito e sem prazo de teste."
        actions={
          <Button variant="flat" color="primary" size="lg">
            Criar conta grátis
          </Button>
        }
      />
    </div>
  );
}
```

```ts title="orders.ts"
export interface Order {
  id: string;
  customer: string;
  status: "Em transporte" | "Separado" | "Entregue";
  tone: "progress" | "info" | "success";
  total: number;
}

export const orders: Order[] = [
  {
    id: "4827",
    customer: "Empório Vida Plena",
    status: "Em transporte",
    tone: "progress",
    total: 1284,
  },
  { id: "4826", customer: "Livraria do Bairro", status: "Separado", tone: "info", total: 412.9 },
  { id: "4825", customer: "Café Aurora", status: "Entregue", tone: "success", total: 89.7 },
];
```

## Acessibilidade

- A raiz é um `<section>`. Com `id` e `title`, ela leva o título como nome (`aria-labelledby`) e vira uma região que o leitor de tela lista; sem `id`, passe `aria-label` ou `aria-labelledby` você mesmo.
- O título sai num heading de nível `2` por padrão. Ajuste `headingLevel` à página: `1` só na faixa que abre a página, e um nível abaixo do título de onde a seção está.
- O rótulo (`eyebrow`) é texto comum antes do título, não um heading.
- Os tons trocam os papéis de cor só dentro da faixa; confira o contraste do que você põe no `inverse` (uma cor livre, uma imagem).

## Quando usar e quando não usar

Use para dividir uma página em faixas com título: recursos, preços, depoimentos e chamada final numa página de apresentação; blocos de uma página longa de app.

- Para o título e as ações da página inteira, use a **Page**.
- Para um bloco com moldura dentro de uma tela, use o **Card**.
- Para a faixa que abre a página, com título grande e mídia, use o **Hero**.
- Não aninhe seções: dentro de uma, organize com **Grid**, **Row** e **Stack**.

## Veja também

- [Grid](https://geminexus.github.io/Reactify/componentes/grid.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
- [Hero](https://geminexus.github.io/Reactify/componentes/hero.md)
