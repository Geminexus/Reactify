import type { ReactNode } from "react";
import { expect } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
import { Col, Container, Row } from "@geminexus/reactify/components/shell/row/row";
import preview from "../../.storybook/preview";

function Block({ children, ...rest }: { children: ReactNode; "data-testid"?: string }) {
  return (
    <div
      {...rest}
      className="rounded-md border border-border bg-card px-3 py-2 text-ui text-foreground"
    >
      {children}
    </div>
  );
}

// Largura fixa para medir: a Row ocupa a do contêiner.
function Frame({ children }: { children: ReactNode }) {
  return <div style={{ width: 600 }}>{children}</div>;
}

const width = (element: HTMLElement) => element.getBoundingClientRect().width;

const meta = preview.meta({
  title: "Cascas/Row e Col",
  component: Row,
  args: {
    gap: "md",
    align: "stretch",
    justify: "start",
  },
  argTypes: {
    gap: {
      control: "inline-radio",
      options: ["none", "xs", "sm", "md", "lg", "xl"],
      description: "Espaço entre as colunas, na escala do kit.",
      table: { defaultValue: { summary: "md" } },
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end", "stretch", "baseline"],
      description: "Alinhamento no eixo vertical.",
      table: { defaultValue: { summary: "stretch" } },
    },
    justify: {
      control: "inline-radio",
      options: ["start", "center", "end", "between", "around", "evenly"],
      description: "Distribuição das colunas na linha.",
      table: { defaultValue: { summary: "start" } },
    },
    children: { control: false, description: "As `Col`." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Linha de 12 colunas (\`Row\`) com colunas (\`Col\`) que dizem a largura por breakpoint: \`cols\` (celular), \`sm\`, \`md\`, \`lg\` e \`xl\`. Cada valor vale do breakpoint dele para cima.

**Responsividade**
- \`cols={12} md={6} lg={4}\`: a linha inteira abaixo de 768px (\`md\`), metade de 768px a 1023px e um terço a partir de 1024px (\`lg\`).
- Os breakpoints são 640px (\`sm\`), 768px (\`md\`), 1024px (\`lg\`) e 1280px (\`xl\`). Só com \`md\`, a coluna ocupa a linha inteira abaixo dele.
- \`offset\` e \`order\` também aceitam um valor por breakpoint: \`offset={{ lg: 2 }}\`.
- A linha quebra quando a soma passa de 12.

**Quando usar**
- Métricas e cartões lado a lado, com largura que muda por tela.
- Formulário ou resumo em colunas de larguras diferentes.

**Quando não usar**
- Para empilhar ou enfileirar itens sem largura definida: use a \`Stack\`.
- Para conteúdo com lateral: use o \`SplitLayout\`.`,
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <Row {...args}>
      <Col cols={4}>
        <Block>Pedidos</Block>
      </Col>
      <Col cols={4}>
        <Block>Clientes</Block>
      </Col>
      <Col cols={4}>
        <Block>Faturas</Block>
      </Col>
    </Row>
  ),
});

export const DozeColunas = meta.story({
  name: "Doze colunas",
  parameters: {
    docs: {
      description: {
        story:
          'Dois `Col cols={6}` numa `Row` de 600px com `gap="md"` (16px): cada um mede `(600 + 16) / 2 - 16 = 292px`.',
      },
    },
  },
  render: () => (
    <Frame>
      <Row gap="md">
        <Col cols={6} data-testid="a">
          <Block>Dados do cliente</Block>
        </Col>
        <Col cols={6} data-testid="b">
          <Block>Endereço de entrega</Block>
        </Col>
      </Row>
    </Frame>
  ),
  play: async ({ canvas }) => {
    await expect(Math.abs(width(canvas.getByTestId("a")) - 292)).toBeLessThanOrEqual(1);
    await expect(Math.abs(width(canvas.getByTestId("b")) - 292)).toBeLessThanOrEqual(1);
  },
});

export const SemEspaco = meta.story({
  name: "Sem espaço",
  parameters: {
    docs: {
      description: {
        story: '`KitDefaults` com `Row: { gap: "none" }`: dois `Col cols={6}` medem 300px cada.',
      },
    },
  },
  render: () => (
    <KitDefaults value={{ Row: { gap: "none" } }}>
      <Frame>
        <Row>
          <Col cols={6} data-testid="a">
            <Block>Subtotal</Block>
          </Col>
          <Col cols={6} data-testid="b">
            <Block>Total</Block>
          </Col>
        </Row>
      </Frame>
    </KitDefaults>
  ),
  play: async ({ canvas }) => {
    await expect(Math.abs(width(canvas.getByTestId("a")) - 300)).toBeLessThanOrEqual(1);
    await expect(Math.abs(width(canvas.getByTestId("b")) - 300)).toBeLessThanOrEqual(1);
  },
});

export const AutoEPreencher = meta.story({
  name: "Auto e preencher",
  parameters: {
    docs: {
      description: {
        story:
          '`cols="auto"` mede o conteúdo (o botão); a `Col` sem span ocupa o que sobra: as duas somam a largura da `Row` menos o gap.',
      },
    },
  },
  render: () => (
    <Frame>
      <Row gap="md" align="center">
        <Col cols="auto" data-testid="auto">
          <Button>Novo pedido</Button>
        </Col>
        <Col data-testid="fill">
          <Block>Buscar por cliente ou número do pedido</Block>
        </Col>
      </Row>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const auto = width(canvas.getByTestId("auto"));
    const fill = width(canvas.getByTestId("fill"));
    await expect(Math.abs(auto + fill - (600 - 16))).toBeLessThanOrEqual(1);
    await expect(auto).toBeLessThan(200);
  },
});

const responsiveColumns = (
  <Row gap="md">
    {["Pedidos", "Clientes", "Produtos"].map((label) => (
      <Col key={label} cols={12} md={6} lg={4} data-testid={label}>
        <Block>{label}</Block>
      </Col>
    ))}
  </Row>
);

export const Responsivo = meta.story({
  name: "Responsivo no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "`cols={12} md={6} lg={4}`: abaixo de 768px (`md`) cada coluna ocupa a linha inteira. Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  render: () => responsiveColumns,
  play: async ({ canvas }) => {
    const first = canvas.getByTestId("Pedidos");
    const row = first.parentElement as HTMLElement;
    await expect(Math.abs(width(first) - width(row))).toBeLessThanOrEqual(1);
  },
});

export const ResponsivoMd = meta.story({
  name: "Responsivo a partir do md",
  globals: { viewport: { value: "tablet", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "A partir de 768px (`md`) e abaixo de 1024px (`lg`), duas colunas por linha: metade da `Row` menos metade do gap.",
      },
    },
  },
  render: () => responsiveColumns,
  play: async ({ canvas }) => {
    const first = canvas.getByTestId("Pedidos");
    const row = first.parentElement as HTMLElement;
    await expect(Math.abs(width(first) - ((width(row) + 16) / 2 - 16))).toBeLessThanOrEqual(1);
  },
});

export const SoComMd = meta.story({
  name: "Só com md no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "`<Col md={6}>` sem `cols`: abaixo de 768px (`md`) a coluna ocupa a linha inteira (largura 12).",
      },
    },
  },
  render: () => (
    <Frame>
      <Row data-testid="row">
        <Col md={6} data-testid="col">
          <Block>Resumo da fatura</Block>
        </Col>
      </Row>
    </Frame>
  ),
  play: async ({ canvas }) => {
    await expect(
      Math.abs(width(canvas.getByTestId("col")) - width(canvas.getByTestId("row"))),
    ).toBeLessThanOrEqual(1);
  },
});

export const Deslocamento = meta.story({
  name: "Deslocamento",
  parameters: {
    docs: {
      description: {
        story:
          "`offset={3}` empurra a coluna três doze avos: `(600 + 16) * 3 / 12 = 154px` da borda esquerda.",
      },
    },
  },
  render: () => (
    <Frame>
      <Row gap="md" data-testid="row">
        <Col cols={6} offset={3} data-testid="col">
          <Block>Resumo da fatura</Block>
        </Col>
      </Row>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const left = canvas.getByTestId("col").getBoundingClientRect().left;
    const rowLeft = canvas.getByTestId("row").getBoundingClientRect().left;
    await expect(Math.abs(left - rowLeft - 154)).toBeLessThanOrEqual(1);
  },
});

export const Ordem = meta.story({
  name: "Ordem",
  parameters: {
    docs: {
      description: {
        story:
          '`order="last"` manda a primeira coluna para o fim e `order="first"` traz a segunda para o início, sem mudar o HTML.',
      },
    },
  },
  render: () => (
    <Frame>
      <Row>
        <Col cols={6} order="last" data-testid="resumo">
          <Block>Resumo</Block>
        </Col>
        <Col cols={6} order="first" data-testid="itens">
          <Block>Itens do pedido</Block>
        </Col>
      </Row>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const itens = canvas.getByTestId("itens").getBoundingClientRect().left;
    const resumo = canvas.getByTestId("resumo").getBoundingClientRect().left;
    await expect(itens).toBeLessThan(resumo);
  },
});

export const GapPorEixo = meta.story({
  name: "Gap por eixo",
  parameters: {
    docs: {
      description: {
        story:
          '`gap={{ x: "lg", y: "xs" }}` separa as colunas em 24px na horizontal e 4px na vertical. Três `Col cols={4}` numa `Row` de 600px ficam na mesma linha e somam 600px com os dois espaços.',
      },
    },
  },
  render: () => (
    <Frame>
      <Row gap={{ x: "lg", y: "xs" }}>
        {[
          { id: "a", order: "Pedido 1042", detail: "3 itens, entrega expressa" },
          { id: "b", order: "Pedido 1043", detail: "1 item, retirada na loja" },
          { id: "c", order: "Pedido 1044", detail: "5 itens, entrega agendada" },
        ].map((item) => (
          <Col cols={4} key={item.id} data-testid={item.id}>
            <div className="rounded-md border border-border bg-card p-3">
              <p className="text-ui font-medium text-foreground">{item.order}</p>
              <p className="text-ui text-muted-foreground">{item.detail}</p>
            </div>
          </Col>
        ))}
      </Row>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const [a, b, c] = ["a", "b", "c"].map((id) => canvas.getByTestId(id).getBoundingClientRect());
    await expect(Math.abs(a.width + b.width + c.width + 2 * 24 - 600)).toBeLessThanOrEqual(1);
    await expect(Math.abs(a.top - b.top)).toBeLessThanOrEqual(1);
    await expect(Math.abs(b.top - c.top)).toBeLessThanOrEqual(1);
  },
});

export const ResumoDePedidos = meta.story({
  name: "Resumo de pedidos",
  parameters: {
    docs: {
      description: {
        story:
          "Quatro cartões de métrica: um por linha abaixo de 640px, dois de 640px a 1023px e quatro a partir de 1024px.",
      },
    },
  },
  render: () => (
    <Row gap="lg">
      {[
        ["Pedidos no mês", "1.248"],
        ["Faturamento", "R$ 182.430,00"],
        ["Ticket médio", "R$ 146,17"],
        ["Prazo de entrega", "3,2 dias"],
      ].map(([label, value]) => (
        <Col key={label} cols={12} sm={6} lg={3}>
          <div className="flex flex-col gap-1 rounded-md border border-border bg-card p-4">
            <span className="text-ui text-muted-foreground">{label}</span>
            <span className="text-xl font-semibold text-foreground">{value}</span>
          </div>
        </Col>
      ))}
    </Row>
  ),
});

export const Customizado = meta.story({
  name: "Customizado",
  parameters: {
    docs: {
      description: {
        story:
          "Formulário de entrega: endereço e número lado a lado, alinhados pela base, com `className` na `Row` e na `Col`.",
      },
    },
  },
  render: () => (
    <Row gap="sm" align="end" className="rounded-md border border-border p-4">
      <Col cols={12} md={8}>
        <Block>Rua das Flores</Block>
      </Col>
      <Col cols={6} md={2} className="font-semibold">
        <Block>120</Block>
      </Col>
      <Col cols={6} md={2}>
        <Button>Calcular frete</Button>
      </Col>
    </Row>
  ),
});

const desktop = { viewport: { value: "desktop", isRotated: false } } as const;

const orders = [
  ["#4821", "Camila Duarte", "Enviado"],
  ["#4822", "Rafael Moreira", "Em separação"],
  ["#4823", "Beatriz Nogueira", "Aguardando pagamento"],
];

// Cabeçalho de página e lista curta de pedidos, o conteúdo de cada largura.
function ContainerSample({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex items-baseline justify-between gap-3 border-b border-border pb-2">
        <h3 className="text-lg font-semibold text-foreground">Pedidos</h3>
        <span className="text-ui text-muted-foreground">{label}</span>
      </div>
      <ul className="flex flex-col gap-2">
        {orders.map(([id, customer, status]) => (
          <li
            key={id}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2 text-ui text-foreground"
          >
            <span className="tabular-nums">{id}</span>
            <span className="min-w-0 truncate">{customer}</span>
            <span className="text-muted-foreground">{status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const ContainerLarguras = meta.story({
  name: "Container",
  globals: desktop,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          "O `Container` limita e centra o conteúdo: `full` ocupa tudo, `contained` vai até 1152px (`max-w-6xl`) e `narrow` até 768px (`max-w-3xl`). Com `gutters={false}`, as calhas laterais saem.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6 bg-muted/30 py-4">
      {(["full", "contained", "narrow"] as const).map((containerWidth) => (
        <Container
          key={containerWidth}
          width={containerWidth}
          data-testid={containerWidth}
          className="bg-background"
        >
          <ContainerSample label={`width="${containerWidth}"`} />
        </Container>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Largura de conteúdo: sem as calhas (`px-8` no desktop).
    const content = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return width(element) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    };
    await expect(content(canvas.getByTestId("contained"))).toBeLessThanOrEqual(1152);
    await expect(content(canvas.getByTestId("narrow"))).toBeLessThanOrEqual(768);
    await expect(content(canvas.getByTestId("full"))).toBeGreaterThan(1152);
  },
});
