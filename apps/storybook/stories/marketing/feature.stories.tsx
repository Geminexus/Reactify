import { expect } from "storybook/test";
import { BoxesIcon, FileTextIcon, PackageIcon, TruckIcon, UsersIcon } from "lucide-react";

import { Card } from "@geminexus/reactify/components/content/card/card";
import { Feature } from "@geminexus/reactify/components/marketing/feature/feature";
import { Grid } from "@geminexus/reactify/components/shell/grid/grid";
import preview from "../../.storybook/preview";

const features = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos em um fluxo só",
    description: "Do carrinho à entrega, cada pedido mostra a etapa em que está.",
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
    icon: <UsersIcon aria-hidden />,
    title: "Clientes com histórico",
    description: "Compras, contatos e preferências de cada cliente numa ficha só.",
  },
];

const meta = preview.meta({
  title: "Apresentação/Feature",
  component: Feature,
  args: {
    icon: <TruckIcon aria-hidden />,
    title: "Entregas rastreadas",
    description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
    layout: "vertical",
    color: "primary",
    centered: false,
    headingLevel: 3,
  },
  argTypes: {
    icon: { control: false, description: "O ícone do recurso, num quadro tonal." },
    title: { control: "text", description: "O nome do recurso." },
    description: { control: "text", description: "Uma ou duas frases sobre ele." },
    href: {
      control: "text",
      description: "Com `href`, o título vira link e o bloco inteiro fica clicável.",
    },
    children: { control: false, description: "Conteúdo livre abaixo da descrição." },
    layout: {
      control: "inline-radio",
      options: ["vertical", "horizontal"],
      description: "O ícone em cima ou ao lado do texto.",
      table: { defaultValue: { summary: "vertical" } },
    },
    color: {
      control: "inline-radio",
      options: ["primary", "neutral", "info", "progress", "success", "warning", "danger"],
      description: "O tom do quadro do ícone: um tom do kit ou uma cor CSS.",
      table: { defaultValue: { summary: "primary" } },
    },
    centered: {
      control: "boolean",
      description: "Texto centrado (só no `vertical`).",
      table: { defaultValue: { summary: "false" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3, 4, 5, 6],
      description: "O nível do título.",
      table: { defaultValue: { summary: "3" } },
    },
    classNames: { control: false, description: "Classes por parte (`featureParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Um recurso, benefício ou passo: ícone num quadro tonal, título e uma frase. Vários numa `Grid` formam a seção de recursos.",
      },
    },
  },
  render: (args) => (
    <div className="w-80 max-w-full">
      <Feature {...args} />
    </div>
  ),
});

export const Playground = meta.story({});

const tones = ["primary", "neutral", "info", "progress", "success", "warning", "danger"] as const;

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "As três formas (`vertical`, `centered` e `horizontal`) e os tons do quadro do ícone, mais uma cor CSS livre.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-full flex-col gap-10">
      <Grid minItemWidth={15} gap="lg">
        <Feature {...args} />
        <Feature {...args} centered />
        <Feature {...args} layout="horizontal" />
      </Grid>
      <Grid minItemWidth={12} gap="lg">
        {tones.map((tone) => (
          <Feature
            key={tone}
            layout="horizontal"
            color={tone}
            icon={<TruckIcon aria-hidden />}
            title={tone}
            headingLevel={4}
          />
        ))}
        <Feature
          layout="horizontal"
          color="oklch(0.65 0.2 320)"
          icon={<TruckIcon aria-hidden />}
          title="oklch(0.65 0.2 320)"
          headingLevel={4}
        />
      </Grid>
    </div>
  ),
});

export const NumaGrade = meta.story({
  name: "Numa grade",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "A seção de recursos: a `Grid` põe quantas colunas couberem, sem breakpoint.",
      },
    },
  },
  render: () => (
    <Grid minItemWidth={15} maxColumns={4} gap="lg" className="w-full">
      {features.map((feature) => (
        <Feature key={feature.title} {...feature} />
      ))}
    </Grid>
  ),
});

export const ComLink = meta.story({
  name: "Com link, num cartão",
  args: { href: "/recursos/entregas" },
  parameters: {
    docs: {
      description: {
        story:
          "Com `href`, o título é o link e a área de clique cobre o bloco; dentro de um `Card`, o cartão todo.",
      },
    },
  },
  render: (args) => (
    <Card variant="outlined" className="w-80 max-w-full">
      <Feature {...args} />
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Entregas rastreadas" });
    await expect(link).toHaveAttribute("href", "/recursos/entregas");
    // Uma parada de Tab só: o link do título.
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
});

export const SemIconeETextoLongo = meta.story({
  name: "Sem ícone e texto longo",
  args: {
    icon: undefined,
    title: "Conciliação bancária automática de todas as contas da rede de lojas",
    description:
      "O extrato de cada conta entra todo dia, os pagamentos casam com as faturas pelo valor e pela data, e só o que não bateu fica na fila para alguém olhar. No fim do mês, o fechamento já está pronto.",
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "Em 390px a grade cai para uma coluna; o `Feature` não muda de forma.",
      },
    },
  },
  render: () => (
    <Grid minItemWidth={15} gap="lg" className="w-full">
      {features.map((feature) => (
        <Feature key={feature.title} {...feature} layout="horizontal" />
      ))}
    </Grid>
  ),
});

export const Customizado = meta.story({
  args: {
    classNames: {
      icon: "size-14 rounded-full bg-primary text-primary-foreground [&_svg]:size-6",
      title: "text-heading",
      description: "text-ui",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`featureParts`): o quadro do ícone redondo, maior e preenchido, o título um degrau acima e a descrição menor.",
      },
    },
  },
});
