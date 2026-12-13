# Row

Grade de 12 colunas: a `Row` é a linha, cada `Col` diz a largura por breakpoint, e o `Container` limita e centra a página.

```tsx
import { Row, Col, Container } from "@geminexus/reactify";
```

## API

### Row

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `gap` (aceita breakpoint) | `Responsive<FlexGap>` | `"md"` | Espaço entre as colunas, na escala do kit (`none` a `xl`). Um token vale para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint, resolvido por CSS. Com `{ mobile: v }`, acima do celular volta ao padrão (o do `KitDefaults` ou `md`). Padrão: `md` (16px). @example <Row gap={{ x: "lg", y: "xs" }} /> <Row gap={{ base: "sm", md: { x: "xl" } }} /> |
| `align` (aceita breakpoint) | `Responsive<FlexAlign>` | `"stretch"` | Alinhamento das colunas no eixo vertical; aceita um valor por breakpoint (`{ mobile: v }` volta a `stretch` acima do celular). Padrão: `stretch`. @example <Row align={{ base: "start", md: "center" }} /> |
| `justify` (aceita breakpoint) | `Responsive<FlexJustify>` | `"start"` | Distribuição das colunas na linha; aceita um valor por breakpoint (`{ mobile: v }` volta a `start` acima do celular). Padrão: `start`. @example <Row justify={{ base: "start", lg: "between" }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [FlexAlign](https://geminexus.github.io/Reactify/api/tipos/FlexAlign.md), [FlexGap](https://geminexus.github.io/Reactify/api/tipos/FlexGap.md), [FlexJustify](https://geminexus.github.io/Reactify/api/tipos/FlexJustify.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

### Col

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `cols` (aceita breakpoint) | `Responsive<ColSpan>` | — | Largura a partir do menor breakpoint (celular): 1 a 12 doze avos, `"auto"` pelo conteúdo, `true` para ocupar o que sobra. Sem nenhum span, vale `true`; só com `sm`, `md`, `lg` ou `xl`, vale 12 (linha inteira abaixo do primeiro breakpoint). Aceita um valor por breakpoint: `cols={{ base: 12, md: 6 }}` equivale a `cols={12} md={6}`. Se o atalho e o objeto dizem o mesmo breakpoint, o atalho vence e o desenvolvimento avisa. Com `{ mobile: v }`, acima do celular a coluna volta a ocupar o que sobra (`true`), ou ao atalho que vier. |
| `sm` | `ColSpan` | — | Largura a partir de 640px (`sm`). |
| `md` | `ColSpan` | — | Largura a partir de 768px (`md`). |
| `lg` | `ColSpan` | — | Largura a partir de 1024px (`lg`). |
| `xl` | `ColSpan` | — | Largura a partir de 1280px (`xl`). |
| `offset` (aceita breakpoint) | `Responsive<ColOffset>` | — | Deslocamento à esquerda em doze avos; aceita um valor por breakpoint (`{ mobile: v }` volta a 0 acima do celular). |
| `order` (aceita breakpoint) | `Responsive<ColOrder>` | — | Ordem visual (número, `first` ou `last`); aceita um valor por breakpoint (`{ mobile: v }` volta a 0, a ordem do fonte, acima do celular). |
| `alignSelf` (aceita breakpoint) | `Responsive<FlexAlign \| "auto">` | — | Alinhamento desta coluna no eixo vertical, sobre o `align` da `Row`; `"auto"` volta ao da `Row`. Aceita um valor por breakpoint (`{ mobile: v }` volta a `auto` acima do celular). @example <Col alignSelf={{ base: "stretch", lg: "end" }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ColOffset](https://geminexus.github.io/Reactify/api/tipos/ColOffset.md), [ColOrder](https://geminexus.github.io/Reactify/api/tipos/ColOrder.md), [ColSpan](https://geminexus.github.io/Reactify/api/tipos/ColSpan.md), [FlexAlign](https://geminexus.github.io/Reactify/api/tipos/FlexAlign.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

### Container

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `width` | `ContainerWidth` | `"contained"` | Largura máxima: toda, até `max-w-6xl` ou até `max-w-3xl`. Padrão: `contained`. |
| `gutters` | `boolean` | `true` | Calhas laterais (`--page-gutter`: 16px, 32px a partir de `md`). Padrão: `true`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-width` (`"full" | "contained" | "narrow"`): A largura máxima em vigor (`width`).

Tipos do kit citados: [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Peças

### Col

A largura em doze avos vale do breakpoint dela para cima: `cols` (desde o celular), `sm`, `md`, `lg` e `xl`. Sem span, a coluna ocupa o que sobra; `cols="auto"` mede o conteúdo. `offset` e `order` também aceitam um valor por breakpoint. Abaixo de 768px (`md`), o rótulo fica sobre os campos e os botões perdem o deslocamento.

```tsx title="colunas.tsx"
import { Button, Col, Row, SelectField, TextField } from "@geminexus/reactify";
import { PlusIcon, SearchIcon } from "lucide-react";

function Colunas() {
  return (
    <div className="flex w-full flex-col gap-8">
      {/* Sem span, a busca ocupa o que sobra; `cols="auto"` mede o botão. */}
      <Row gap="sm" align="end">
        <Col>
          <TextField
            label="Buscar pedidos"
            placeholder="Cliente, código ou cidade"
            prependIcon={<SearchIcon aria-hidden />}
          />
        </Col>
        <Col cols="auto">
          <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
            Novo pedido
          </Button>
        </Col>
      </Row>

      {/* A partir de 768px (`md`), rótulo à esquerda (3) e campos à direita (9). */}
      <Row gap="md">
        <Col cols={12} md={3}>
          <p className="m-0 font-semibold">Aviso de entrega</p>
          <p className="m-0 text-meta text-muted-foreground">Quando o cliente recebe o e-mail.</p>
        </Col>
        <Col cols={12} md={9}>
          <Row gap="md">
            <Col cols={12} sm={6}>
              <SelectField
                label="Enviar"
                defaultValue="saida"
                options={[
                  { value: "saida", label: "Na saída do depósito" },
                  { value: "vespera", label: "Na véspera da entrega" },
                ]}
              />
            </Col>
            <Col cols={12} sm={6}>
              <TextField label="Cópia para" defaultValue="logistica@bompreco.example.com" />
            </Col>
          </Row>
        </Col>
        {/* `offset` alinha os botões com os campos, só a partir de `md`. */}
        <Col cols={12} md={9} offset={{ md: 3 }}>
          <div className="flex flex-wrap gap-2">
            <Button variant="flat" color="primary">
              Salvar aviso
            </Button>
            <Button>Enviar um teste</Button>
          </div>
        </Col>
      </Row>
    </div>
  );
}
```

[API do Col](https://geminexus.github.io/Reactify/api/Col.md)

### Container

Limita e centra o conteúdo: `full` ocupa tudo, `contained` (padrão) vai até 1152px e `narrow` até 768px, com as calhas laterais do kit (16px abaixo de `md`, 32px dele para cima). `gutters={false}` tira as calhas. O exemplo abre em `narrow`: num quadro mais estreito que 1152px, `contained` ocupa o mesmo que `full`. A `Page` já usa um por dentro.

```tsx title="container.tsx"
import { ButtonToggle, Chip, Container, type ContainerWidth } from "@geminexus/reactify";
import { useState } from "react";

const pedidos = [
  { codigo: "4F2A9C", cliente: "Mercado Bom Preço", situacao: "Em separação" },
  { codigo: "4F2B11", cliente: "Padaria Estrela", situacao: "Despachado" },
  { codigo: "4F2B3E", cliente: "Farmácia Vida", situacao: "Aguardando pagamento" },
];

const larguras: Record<ContainerWidth, string> = {
  full: "toda a largura",
  contained: "até 1152px",
  narrow: "até 768px",
};

function LargurasDoContainer() {
  const [largura, setLargura] = useState<ContainerWidth>("narrow");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Largura do contêiner"
        mandatory
        value={[largura]}
        onValueChange={([valor]) => valor && setLargura(valor as ContainerWidth)}
        items={(Object.keys(larguras) as ContainerWidth[]).map((valor) => ({
          value: valor,
          label: valor,
        }))}
        classNames={{ item: "font-mono" }}
      />
      {/* O fundo mostra a faixa toda; o contêiner limita, centra e põe as calhas. */}
      <div className="rounded-lg bg-muted py-4">
        <Container width={largura} className="rounded-md bg-background py-4">
          <p className="m-0 mb-3 flex items-baseline justify-between gap-3">
            <span className="font-semibold">Pedidos de hoje</span>
            <span className="text-meta text-muted-foreground">{larguras[largura]}</span>
          </p>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {pedidos.map((pedido) => (
              <li key={pedido.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                <span className="font-mono text-meta">{pedido.codigo}</span>
                <span className="min-w-0 flex-1 text-body">{pedido.cliente}</span>
                <Chip variant="tonal" density="compact">
                  {pedido.situacao}
                </Chip>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </div>
  );
}
```

[API do Container](https://geminexus.github.io/Reactify/api/Container.md)

## Guia

### Props

#### Largura por breakpoint

Lateral de filtros e conteúdo: abaixo de 768px (`md`), cada `Col` ocupa a linha inteira (`cols={12}`), com os filtros em cima; dele para cima, `md={3}` e `md={9}`. Uma `Row` dentro da `Col` faz a grade dos cartões: um por linha no celular e dois a partir de 640px (`sm`). Troque a largura do quadro para Celular.

```tsx title="lateral-e-conteudo.tsx"
import { Card, CheckboxField, Chip, Col, Row, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { produtos } from "./produtos";

const categorias = [...new Set(produtos.map((produto) => produto.categoria))];

function LateralEConteudo() {
  const { formatNumber } = useFormat();
  const [marcadas, setMarcadas] = useState<string[]>(categorias);
  const visiveis = produtos.filter((produto) => marcadas.includes(produto.categoria));
  return (
    // Abaixo de 768px (`md`), filtros em cima e produtos embaixo; dele para cima, 3 + 9.
    <Row gap="lg" className="w-full">
      <Col cols={12} md={3}>
        <CheckboxField
          label="Categorias"
          options={categorias.map((categoria) => ({ value: categoria, label: categoria }))}
          value={marcadas}
          onChange={(valor: string[]) => setMarcadas(valor)}
        />
      </Col>
      <Col cols={12} md={9}>
        {/* Os cartões: um por linha no celular e dois a partir de 640px (`sm`). */}
        <Row gap="md">
          {visiveis.map((produto) => (
            <Col key={produto.sku} cols={12} sm={6}>
              <Card title={produto.nome} subtitle={produto.categoria} className="h-full">
                <p className="m-0 flex items-center justify-between gap-2">
                  <span className="font-semibold tabular-nums">
                    {formatNumber("currency", produto.preco)}
                  </span>
                  {produto.estoque === 0 ? (
                    <Chip variant="tonal" color="danger" density="compact">
                      Sem estoque
                    </Chip>
                  ) : (
                    <span className="text-meta text-muted-foreground tabular-nums">
                      {produto.estoque} em estoque
                    </span>
                  )}
                </p>
              </Card>
            </Col>
          ))}
          {visiveis.length === 0 && (
            <Col>
              <p className="m-0 py-6 text-center text-body text-muted-foreground">
                Marque uma categoria para ver os produtos.
              </p>
            </Col>
          )}
        </Row>
      </Col>
    </Row>
  );
}
```

```ts title="produtos.ts"
export interface Produto {
  sku: string;
  nome: string;
  categoria: string;
  /** Na moeda do provider. */
  preco: number;
  estoque: number;
}

export const produtos: Produto[] = [
  {
    sku: "CAF-500",
    nome: "Café torrado e moído, 500 g",
    categoria: "Mercearia",
    preco: 18.5,
    estoque: 46,
  },
  { sku: "ARZ-5KG", nome: "Arroz tipo 1, 5 kg", categoria: "Mercearia", preco: 27.9, estoque: 120 },
  {
    sku: "DET-500",
    nome: "Detergente neutro, 500 ml",
    categoria: "Limpeza",
    preco: 2.89,
    estoque: 0,
  },
  {
    sku: "LEI-1L",
    nome: "Leite integral, 1 l",
    categoria: "Laticínios",
    preco: 5.49,
    estoque: 210,
  },
  {
    sku: "SAB-90",
    nome: "Sabonete de glicerina, 90 g",
    categoria: "Higiene",
    preco: 3.19,
    estoque: 8,
  },
  {
    sku: "QJO-500",
    nome: "Queijo muçarela fatiado, 500 g",
    categoria: "Laticínios",
    preco: 32.9,
    estoque: 17,
  },
];
```

#### Espaço e alinhamento

`gap` aceita um valor por breakpoint (`{ base: "sm", lg: "lg" }`: 8px no celular, 24px a partir de 1024px) e `{ x, y }` para um por eixo. `align` diz a altura das colunas: `stretch` (padrão) iguala os cartões da mesma linha; `start` deixa cada um na altura do conteúdo.

```tsx title="painel.tsx"
import { ButtonToggle, Card, Chip, Col, Metric, Row, type FlexAlign } from "@geminexus/reactify";
import { useState } from "react";

const metricas = [
  { rotulo: "Pedidos no mês", valor: 1248, formato: "integer", variacao: 0.08 },
  { rotulo: "Faturamento", valor: 182430, formato: "currency", variacao: 0.12 },
  { rotulo: "Ticket médio", valor: 146.17, formato: "currency", variacao: -0.03 },
  { rotulo: "Entregas atrasadas", valor: 14, formato: "integer", variacao: -0.21 },
] as const;

const atrasadas = [
  { codigo: "E-2045", cliente: "Padaria Estrela", atraso: "2 h" },
  { codigo: "E-2052", cliente: "Farmácia Vida", atraso: "1 dia" },
  { codigo: "E-2058", cliente: "Oficina Rocha", atraso: "40 min" },
];

const tarefas = ["Conferir o estoque de café", "Emitir a fatura FT-2026-0331"];

function Painel() {
  const [alinhamento, setAlinhamento] = useState<FlexAlign>("stretch");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Alinhamento das colunas"
        mandatory
        value={[alinhamento]}
        onValueChange={([valor]) => valor && setAlinhamento(valor as FlexAlign)}
        items={[
          { value: "stretch", label: "stretch" },
          { value: "start", label: "start" },
        ]}
        classNames={{ item: "font-mono" }}
      />
      {/* 8px entre os cartões no celular; 24px a partir de 1024px (`lg`). */}
      <Row gap={{ base: "sm", lg: "lg" }} align={alinhamento}>
        {metricas.map((metrica) => (
          // Um por linha no celular, dois a partir de 640px (`sm`), quatro a partir de 1024px (`lg`).
          <Col key={metrica.rotulo} cols={12} sm={6} lg={3}>
            <Card className="h-full">
              <Metric
                label={metrica.rotulo}
                value={metrica.valor}
                format={metrica.formato}
                delta={{
                  value: metrica.variacao,
                  format: "percent",
                  label: "vs. fevereiro",
                  goodWhen: metrica.rotulo === "Entregas atrasadas" ? "down" : "up",
                }}
              />
            </Card>
          </Col>
        ))}
        <Col cols={12} lg={8}>
          <Card headingLevel={2} title="Entregas atrasadas" className="h-full">
            <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
              {atrasadas.map((entrega) => (
                <li key={entrega.codigo} className="flex items-center gap-3 py-3 text-body">
                  <span className="font-mono text-meta">{entrega.codigo}</span>
                  <span className="min-w-0 flex-1">{entrega.cliente}</span>
                  <Chip variant="tonal" color="warning" density="compact">
                    {entrega.atraso}
                  </Chip>
                </li>
              ))}
            </ul>
          </Card>
        </Col>
        <Col cols={12} lg={4}>
          {/* Mais curto que a coluna ao lado: com `stretch`, estica até a altura dela. */}
          <Card headingLevel={2} title="Tarefas de hoje" className="h-full">
            <ul className="m-0 flex list-disc flex-col gap-1 ps-5 text-body">
              {tarefas.map((tarefa) => (
                <li key={tarefa}>{tarefa}</li>
              ))}
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
```

### Exemplos

#### Formulário e resumo

Pedido em duas colunas: o formulário com `lg={8}` e o resumo com `lg={4}`. Abaixo de 1024px (`lg`), o resumo desce para baixo do formulário; os campos de dentro ficam lado a lado a partir de 768px (`md`). Troque a entrega: o total muda.

```tsx title="formulario-e-resumo.tsx"
import { Button, Card, Col, Row, SelectField, TextField, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const itens = [
  { produto: "Café torrado e moído, 500 g", quantidade: 10, preco: 18.5 },
  { produto: "Arroz tipo 1, 5 kg", quantidade: 4, preco: 27.9 },
];

const fretes = { expressa: 39.9, normal: 19.9, retirada: 0 } as const;
type Entrega = keyof typeof fretes;

function FormularioEResumo() {
  const { formatNumber } = useFormat();
  const [entrega, setEntrega] = useState<Entrega>("normal");
  const subtotal = itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
  return (
    // Abaixo de 1024px (`lg`), o resumo desce para baixo do formulário; dele para cima, 8 + 4.
    <Row gap={{ base: "md", lg: "xl" }} className="w-full">
      <Col cols={12} lg={8}>
        <Card headingLevel={2} title="Endereço de entrega">
          <Row gap="md">
            <Col cols={12}>
              <TextField label="Cliente" defaultValue="Mercado Bom Preço" />
            </Col>
            <Col cols={12} md={8}>
              <TextField label="Rua" defaultValue="Avenida Anhanguera" />
            </Col>
            <Col cols={12} md={4}>
              <TextField label="Número" defaultValue="1520" />
            </Col>
            <Col cols={12} md={6}>
              <TextField label="Cidade" defaultValue="Goiânia" />
            </Col>
            <Col cols={12} md={6}>
              <SelectField
                label="Entrega"
                value={entrega}
                onChange={(valor) => valor && setEntrega(valor as Entrega)}
                options={[
                  { value: "expressa", label: "Expressa, em 1 dia útil" },
                  { value: "normal", label: "Normal, em 3 dias úteis" },
                  { value: "retirada", label: "Retirada na loja" },
                ]}
              />
            </Col>
          </Row>
        </Card>
      </Col>
      <Col cols={12} lg={4}>
        <Card headingLevel={2} title="Resumo">
          {/* Sem espaço entre as colunas: o fio do total corre inteiro; o `pe-4` separa. */}
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-2 text-body">
            {itens.map((item) => (
              <div key={item.produto} className="contents">
                <dt className="pe-4 text-muted-foreground">
                  {item.produto} × {item.quantidade}
                </dt>
                <dd className="m-0 text-end tabular-nums">
                  {formatNumber("currency", item.quantidade * item.preco)}
                </dd>
              </div>
            ))}
            <dt className="pe-4 text-muted-foreground">Frete</dt>
            <dd className="m-0 text-end tabular-nums">
              {formatNumber("currency", fretes[entrega])}
            </dd>
            <dt className="border-t border-border pe-4 pt-2 font-semibold">Total</dt>
            <dd className="m-0 border-t border-border pt-2 text-end font-semibold tabular-nums">
              {formatNumber("currency", subtotal + fretes[entrega])}
            </dd>
          </dl>
          <Button variant="flat" color="primary" block className="mt-4">
            Fechar pedido
          </Button>
        </Card>
      </Col>
    </Row>
  );
}
```

## Acessibilidade

- A grade não tem papel nem foco: é só layout. A ordem de leitura e do Tab é a do código.
- `order` muda só a ordem visual; quem usa leitor de tela ou teclado segue o código. Prefira escrever as colunas na ordem em que fazem sentido lidas.
- Para uma lista de itens, troque a tag com `render={<ul />}` na `Row` e `render={<li />}` em cada `Col`.

## Quando usar e quando não usar

Use para colunas de largura definida que mudam por breakpoint: lateral e conteúdo, formulário e resumo, cartões de um painel.

- Para empilhar ou enfileirar itens sem largura definida, prefira a **Stack**.
- Para um conteúdo com uma lateral fixa (resumo, filtros), use o **SplitLayout**.

## Veja também

- [Stack](https://geminexus.github.io/Reactify/componentes/stack.md)
- [SplitLayout](https://geminexus.github.io/Reactify/componentes/split-layout.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
