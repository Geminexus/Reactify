# Hero

A abertura de uma página de apresentação: rótulo, título grande, descrição, ações e a mídia, centrados ou lado a lado, com um desenho de fundo opcional.

```tsx
import { Hero } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `eyebrow` | `ReactNode` | — | Selo ou rótulo acima do título (um `Chip` "Novo", o nome do produto). |
| `title` (obrigatória) | `ReactNode` | — | A promessa da página, em uma frase. |
| `description` | `ReactNode` | — | Uma ou duas frases que explicam o título. |
| `actions` | `ReactNode` | — | As ações: a principal e, no máximo, uma secundária. |
| `note` | `ReactNode` | — | Texto pequeno abaixo das ações ("Sem cartão de crédito"). |
| `media` | `ReactNode` | — | A imagem, a captura do produto ou uma peça viva. |
| `layout` | `"center" \| "split"` | `"center"` | A forma: `center` (texto centrado e a mídia embaixo) ou `split` (texto e mídia lado a lado; empilha quando o contêiner estreita). Padrão: `"center"`. |
| `backdrop` | `"none" \| "grid" \| "dots" \| "glow"` | `"none"` | O desenho de fundo, que some para as bordas: `grid` (malha de fios), `dots` (pontos) ou `glow` (um clarão suave da cor primária no topo). Decorativo. Padrão: `"none"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `1 \| 2 \| 3` | `1` | O nível do título. Padrão: 1 (o título da página). |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<HeroPart>` | — | Classes por parte (`heroParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-layout` (`"center" | "split"`): A forma em vigor (`layout`).
  - `data-backdrop` (`"none" | "grid" | "dots" | "glow"`): O desenho de fundo (`backdrop`).
- `classNames.backdrop`
- `classNames.container`
- `classNames.body`
- `classNames.eyebrow`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.note`
- `classNames.media`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HeroPart](https://geminexus.github.io/Reactify/api/tipos/HeroPart.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Anatomia

- `className`: Raiz
- `classNames.backdrop`: Desenho de fundo
- `classNames.container`: Contêiner de largura
- `classNames.body`: Coluna de texto
- `classNames.eyebrow`: Rótulo
- `classNames.title`: Título (h1 a h3)
- `classNames.description`: Descrição
- `classNames.actions`: Ações
- `classNames.note`: Nota
- `classNames.media`: Mídia

## Guia

### Props

#### Centrado

`layout` é `"center"`, `"split"` (padrão `"center"`). No centrado, o texto fica no meio e a `media` vem embaixo. `eyebrow` recebe um texto ou um nó (um `Chip` de novidade), `actions` leva a ação principal e, no máximo, uma secundária, e `note` é a linha pequena que tira a última objeção.

```tsx title="centrado.tsx"
import { Button, Chip, Hero } from "@geminexus/reactify";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";

import { SalesPanel } from "./painel";

function CenteredHero() {
  return (
    <Hero
      headingLevel={2}
      backdrop="glow"
      eyebrow={
        <Chip variant="tonal" color="primary" prependIcon={<SparklesIcon aria-hidden />}>
          Novo: conciliação de faturas
        </Chip>
      }
      title="Venda mais, com menos planilha"
      description="Pedidos, estoque e faturas da sua loja num só lugar, do primeiro clique à entrega."
      actions={
        <>
          <Button
            variant="flat"
            color="primary"
            size="lg"
            href="/cadastro"
            appendIcon={<ArrowRightIcon aria-hidden />}
          >
            Começar grátis
          </Button>
          <Button variant="outlined" size="lg" href="/demonstracao">
            Ver demonstração
          </Button>
        </>
      }
      note="14 dias grátis. Sem cartão de crédito."
      media={<SalesPanel />}
      classNames={{ media: "max-w-2xl" }}
    />
  );
}
```

```tsx title="painel.tsx"
import { Card, Chip, Metric } from "@geminexus/reactify";

const revenuePerDay = [3120, 3480, 3310, 3890, 4020, 3760, 4310, 4480, 4250, 4690, 4820, 5140];

const recentOrders = [
  { id: "#4821", customer: "Marina Duarte", total: "R$ 389,90", status: "Pago", color: "success" },
  {
    id: "#4820",
    customer: "Otávio Lima",
    total: "R$ 1.240,00",
    status: "Separando",
    color: "progress",
  },
  {
    id: "#4819",
    customer: "Lia Prado",
    total: "R$ 612,50",
    status: "Enviado",
    color: "info",
  },
] as const;

/** A "captura do produto": o painel de vendas da loja, desenhado com peças do kit. */
export function SalesPanel() {
  return (
    <Card variant="outlined" className="w-full text-start shadow-lg">
      <Metric
        size="lg"
        label="Receita de hoje"
        value={5140}
        format="currency"
        delta={{ value: 0.12, format: "percent", label: "vs. ontem", goodWhen: "up" }}
        sparkline={revenuePerDay}
      />
      <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border border-t border-border p-0">
        {recentOrders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 py-2.5 text-ui">
            <span className="min-w-0 flex-1 whitespace-nowrap text-foreground">
              {order.customer}
            </span>
            <span className="text-muted-foreground tabular-nums">{order.total}</span>
            <Chip variant="tonal" color={order.color} density="compact">
              {order.status}
            </Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

#### Lado a lado

`layout="split"` põe o texto à esquerda e a mídia à direita, com a mesma largura. Quando o contêiner estreita (abaixo do breakpoint `lg` do contêiner, 1024px), a mídia desce para baixo do texto: veja no Tablet e no Celular, pela barra do exemplo.

```tsx title="lado-a-lado.tsx"
import { Button, Hero } from "@geminexus/reactify";

import { SalesPanel } from "./painel";

function SplitHero() {
  return (
    <Hero
      headingLevel={2}
      layout="split"
      backdrop="grid"
      eyebrow="Gestão para lojas"
      title="O dia da loja inteiro numa tela"
      description="Acompanhe a receita, os pedidos em separação e as entregas atrasadas sem trocar de aba."
      actions={
        <>
          <Button variant="flat" color="primary" size="lg" href="/cadastro">
            Criar minha conta
          </Button>
          <Button variant="text" size="lg" href="/precos">
            Ver preços
          </Button>
        </>
      }
      note="Mais de 2.400 lojas usam todos os dias."
      media={<SalesPanel />}
    />
  );
}
```

```tsx title="painel.tsx"
import { Card, Chip, Metric } from "@geminexus/reactify";

const revenuePerDay = [3120, 3480, 3310, 3890, 4020, 3760, 4310, 4480, 4250, 4690, 4820, 5140];

const recentOrders = [
  { id: "#4821", customer: "Marina Duarte", total: "R$ 389,90", status: "Pago", color: "success" },
  {
    id: "#4820",
    customer: "Otávio Lima",
    total: "R$ 1.240,00",
    status: "Separando",
    color: "progress",
  },
  {
    id: "#4819",
    customer: "Lia Prado",
    total: "R$ 612,50",
    status: "Enviado",
    color: "info",
  },
] as const;

/** A "captura do produto": o painel de vendas da loja, desenhado com peças do kit. */
export function SalesPanel() {
  return (
    <Card variant="outlined" className="w-full text-start shadow-lg">
      <Metric
        size="lg"
        label="Receita de hoje"
        value={5140}
        format="currency"
        delta={{ value: 0.12, format: "percent", label: "vs. ontem", goodWhen: "up" }}
        sparkline={revenuePerDay}
      />
      <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border border-t border-border p-0">
        {recentOrders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 py-2.5 text-ui">
            <span className="min-w-0 flex-1 whitespace-nowrap text-foreground">
              {order.customer}
            </span>
            <span className="text-muted-foreground tabular-nums">{order.total}</span>
            <Chip variant="tonal" color={order.color} density="compact">
              {order.status}
            </Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

#### Desenho de fundo

`backdrop` é `"none"`, `"grid"`, `"dots"`, `"glow"` (padrão `"none"`). Os três usam só os tokens do tema, somem para as bordas e são decorativos: ficam fora do leitor de tela. Um por página.

```tsx title="fundos.tsx"
import { Hero, Stack } from "@geminexus/reactify";

const backdrops = [
  {
    backdrop: "grid",
    title: "Malha de fios",
    text: "Passa a ideia de precisão: painéis, relatórios.",
  },
  { backdrop: "dots", title: "Pontos", text: "Mais leve que a malha, para páginas de texto." },
  { backdrop: "glow", title: "Clarão", text: "A cor primária no topo, para o lançamento." },
] as const;

function Backdrops() {
  return (
    <Stack gap="md" className="w-full">
      {backdrops.map((item) => (
        <Hero
          key={item.backdrop}
          headingLevel={3}
          backdrop={item.backdrop}
          eyebrow={`backdrop="${item.backdrop}"`}
          title={item.title}
          description={item.text}
          className="rounded-xl border border-border"
          // Um quadro de amostra: menos respiro e título menor que o da página.
          classNames={{ container: "py-12", title: "text-section" }}
        />
      ))}
    </Stack>
  );
}
```

#### Só texto e largura

Sem `media`, o `Hero` é a abertura de uma página interna (preços, contato). `width` é a largura do conteúdo, a mesma do `Container`: `"full"`, `"contained"`, `"narrow"` (padrão `"contained"`).

```tsx title="so-texto.tsx"
import { Button, Hero } from "@geminexus/reactify";

function TextOnlyHero() {
  return (
    <Hero
      headingLevel={2}
      width="narrow"
      eyebrow="Preços"
      title="Um plano para cada fase da loja"
      description="Comece de graça e mude de plano quando o volume pedir. Sem fidelidade."
      actions={
        <Button variant="flat" color="primary" size="lg" href="/precos#planos">
          Comparar planos
        </Button>
      }
    />
  );
}
```

### Exemplos

#### Boas-vindas dentro do app

O `Hero` também abre uma tela do app: os primeiros passos de uma conta nova. O título desce para `h2` (`headingLevel`), e `classNames` reduz o respiro (`container`) e o tamanho do título (`title`) para a escala de uma tela de trabalho. A mídia é um `Card` com as etapas.

```tsx title="boas-vindas.tsx"
import { Button, Card, Hero } from "@geminexus/reactify";
import { CheckCircle2Icon, CircleIcon } from "lucide-react";

const steps = [
  { label: "Criar a conta da loja", done: true },
  { label: "Cadastrar o primeiro produto", done: true },
  { label: "Conectar a forma de pagamento", done: false },
  { label: "Receber o primeiro pedido", done: false },
];

function Welcome() {
  return (
    <Hero
      // Dentro do app, o título da tela é de outro nível e a faixa é mais baixa.
      headingLevel={2}
      layout="split"
      backdrop="dots"
      eyebrow="Primeiros passos"
      title="Falta pouco para a primeira venda, Marina"
      description="Conecte uma forma de pagamento e a loja já pode receber pedidos."
      actions={
        <>
          <Button variant="flat" color="primary" href="/configuracoes/pagamento">
            Conectar pagamento
          </Button>
          <Button variant="text" href="/ajuda/primeiros-passos">
            Ler o guia
          </Button>
        </>
      }
      classNames={{ container: "py-12", title: "text-section" }}
      media={
        <Card variant="outlined" title="2 de 4 etapas" headingLevel={3}>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {steps.map((step) => (
              <li key={step.label} className="flex items-center gap-2.5 text-ui">
                {step.done ? (
                  <CheckCircle2Icon aria-hidden className="size-4 shrink-0 text-primary" />
                ) : (
                  <CircleIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                )}
                <span
                  className={step.done ? "text-muted-foreground line-through" : "text-foreground"}
                >
                  <span className="sr-only">{step.done ? "Feito: " : "A fazer: "}</span>
                  {step.label}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      }
    />
  );
}
```

## Acessibilidade

- O título é o `h1` da página por padrão (`headingLevel`, padrão `1`). Com outro `h1` na tela (a `Page` de um app), passe 2 ou 3.
- O desenho de fundo é decorativo (`aria-hidden`) e não recebe clique.
- A ordem de leitura é a da tela: rótulo, título, descrição, ações, nota e mídia. No lado a lado empilhado, o texto vem antes da mídia.
- A mídia é conteúdo do app: imagem leva `alt`, e peça viva que só ilustra pode ficar fora do Tab.

## Quando usar e quando não usar

Use para abrir uma página de apresentação, uma página interna de marketing (preços, contato) ou a tela de boas-vindas de um app.

- Para as faixas seguintes da página (recursos, preços, chamada final), use a **Section**.
- Para o cabeçalho de uma tela de trabalho, com título e ações, use a **Page**.
- Para uma tela sem dados, com uma ação, use o vazio do **QueryState**.

## Veja também

- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
- [Feature](https://geminexus.github.io/Reactify/componentes/feature.md)
- [Reveal](https://geminexus.github.io/Reactify/componentes/reveal.md)
