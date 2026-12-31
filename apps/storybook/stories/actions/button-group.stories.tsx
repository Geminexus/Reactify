import { Redo2Icon, Undo2Icon } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ButtonGroup } from "@geminexus/reactify/components/actions/button-group/button-group";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Ações/ButtonGroup",
  component: ButtonGroup,
  args: {
    children: (
      <>
        <Button prependIcon={<Undo2Icon aria-hidden />}>Desfazer</Button>
        <Button prependIcon={<Redo2Icon aria-hidden />}>Refazer</Button>
      </>
    ),
    label: "Histórico",
    variant: "outlined",
    color: "neutral",
    size: "md",
    orientation: "horizontal",
    block: false,
    disabled: false,
  },
  argTypes: {
    label: { control: "text", description: "O nome do grupo para o leitor de tela." },
    variant: {
      control: "inline-radio",
      options: ["outlined", "tonal", "flat", "text"],
      description: "O estilo dos botões de dentro.",
    },
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "success", "destructive"],
      description: "O papel dos botões de dentro.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl"],
      description: "O tamanho dos botões de dentro.",
    },
    rounded: {
      control: "inline-radio",
      options: ["none", "sm", "md", "lg", "full"],
      description: "O raio das pontas do grupo.",
    },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "O sentido em que os botões se encostam.",
      table: { defaultValue: { summary: "horizontal" } },
    },
    block: {
      control: "boolean",
      description: "Largura toda, em partes iguais.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Bloqueia todos os botões.",
      table: { defaultValue: { summary: "false" } },
    },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: { component: "Botões encostados numa peça só, para ações vizinhas." },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Histórico" });
    await expect(group).toBeVisible();
    // O estilo do grupo chega aos botões.
    await expect(canvas.getByRole("button", { name: "Desfazer" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: { description: { story: "Os estilos, em pé e com a largura toda." } },
  },
  render: () => (
    <div className="flex w-80 flex-col items-start gap-4">
      {(["outlined", "tonal", "flat", "text"] as const).map((variant) => (
        <ButtonGroup
          key={variant}
          label={`Histórico (${variant})`}
          variant={variant}
          color={variant === "flat" ? "primary" : "neutral"}
        >
          <Button>Desfazer</Button>
          <Button>Refazer</Button>
          <Button>Limpar</Button>
        </ButtonGroup>
      ))}
      <ButtonGroup label="Decisão sobre o pedido" variant="tonal" block>
        <Button>Aprovar</Button>
        <Button>Devolver</Button>
        <Button>Recusar</Button>
      </ButtonGroup>
      <ButtonGroup label="Documentos" orientation="vertical">
        <Button>Nota fiscal</Button>
        <Button>Etiqueta de envio</Button>
      </ButtonGroup>
      <ButtonGroup label="Sem dados" disabled>
        <Button>Imprimir</Button>
        <Button>Baixar PDF</Button>
      </ButtonGroup>
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "O grupo é só a raiz: `className` nela, e `className` em cada botão de dentro.",
      },
    },
  },
  render: (args) => (
    <ButtonGroup {...args} className="shadow-sm">
      <Button className="font-semibold" prependIcon={<Undo2Icon aria-hidden />}>
        Desfazer
      </Button>
      <Button prependIcon={<Redo2Icon aria-hidden />}>Refazer</Button>
    </ButtonGroup>
  ),
});
