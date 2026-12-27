import { expect, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Testimonial } from "@geminexus/reactify/components/marketing/testimonial/testimonial";
import { AuthLayout } from "@geminexus/reactify/components/shell/auth-layout/auth-layout";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Cascas/AuthLayout",
  component: AuthLayout,
  args: {
    brand: "Loja Aurora",
    title: "Entrar",
    description: "Acesse o painel de pedidos da sua loja.",
    footer: "Não tem conta? Fale com quem administra a loja.",
    children: (
      <Button block variant="flat" color="primary">
        Continuar com e-mail
      </Button>
    ),
  },
  argTypes: {
    title: { control: "text", description: "O título da tela: o `h1` da página." },
    description: { control: "text", description: "Uma frase de apoio abaixo do título." },
    brand: { control: false, description: "A marca, acima do título." },
    children: { control: false, description: "O formulário." },
    footer: { control: false, description: "A linha de troca abaixo do formulário." },
    aside: { control: false, description: "O painel lateral: duas colunas onde ele aparece." },
    variant: {
      control: "inline-radio",
      options: ["card", "plain"],
      description: "A superfície do formulário. Sem `aside`, `card`; com ele, `plain`.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "A largura da coluna do formulário.",
      table: { defaultValue: { summary: "sm" } },
    },
    align: {
      control: "inline-radio",
      options: ["center", "start"],
      description: "O alinhamento da marca, do título e do rodapé.",
      table: { defaultValue: { summary: "center" } },
    },
    backdrop: {
      control: "inline-radio",
      options: ["none", "grid", "dots", "glow"],
      description: "O desenho de fundo, decorativo.",
      table: { defaultValue: { summary: "none" } },
    },
    classNames: { control: false, description: "Classes por parte (`authLayoutParts`)." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A tela centrada fora do `AppShell`: entrar, criar conta, recuperar senha, convite. Os exemplos completos (com `FormBuilder`, código de verificação, entrada pela conta da empresa) ficam na página do site.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O título é o `h1` e dá nome ao único `main` da tela.
    await expect(canvas.getByRole("heading", { level: 1, name: "Entrar" })).toBeVisible();
    await expect(canvas.getByRole("main", { name: "Entrar" })).toBeVisible();
  },
});

export const ComPainelLateral = meta.story({
  name: "Com painel lateral",
  args: {
    align: "start",
    backdrop: "none",
    // Na bancada, o painel aparece em qualquer largura.
    asideHide: false,
    aside: (
      <Testimonial
        size="lg"
        quote="O fechamento do mês, que levava dois dias, sai em uma tarde."
        name="Marina Duarte"
        role="Sócia da Empório Duarte"
      />
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com `aside`, a tela vira duas colunas e a superfície padrão passa a `plain`. Por padrão o painel aparece a partir de `lg` (1024px).",
      },
    },
  },
});

export const Customizado = meta.story({
  args: {
    backdrop: "dots",
    classNames: {
      panel: "rounded-3xl shadow-lg",
      title: "text-display",
      footer: "text-meta",
    },
  },
  parameters: {
    docs: {
      description: {
        story: "`classNames` em três partes: o cartão, o título e a linha de troca.",
      },
    },
  },
});
