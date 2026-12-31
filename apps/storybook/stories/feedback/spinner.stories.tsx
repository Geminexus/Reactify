import { expect } from "storybook/test";

import { Spinner } from "@geminexus/reactify/components/feedback/spinner/spinner";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Spinner",
  component: Spinner,
  args: { size: "lg", color: "primary" },
  argTypes: {
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl"],
      description: "O tamanho; sem ele, a altura do texto em volta.",
    },
    color: {
      control: "inline-radio",
      options: ["primary", "progress", "success", "neutral"],
      description: "Um tom do kit ou uma cor CSS; sem ele, a cor do texto.",
    },
    label: {
      control: "text",
      description: "O nome para o leitor de tela; `null` deixa decorativo.",
    },
  },
  parameters: {
    docs: {
      description: { component: "O indicador de andamento solto, com nome acessível." },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status", { name: "Carregando" })).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: { description: { story: "Os tamanhos, as cores e na linha do texto." } },
  },
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-5">
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
        <Spinner size="xl" />
      </div>
      <div className="flex items-center gap-5">
        <Spinner size="lg" color="primary" />
        <Spinner size="lg" color="progress" />
        <Spinner size="lg" color="success" />
        <Spinner size="lg" color="neutral" />
      </div>
      <p className="m-0 flex items-center gap-2 text-body text-muted-foreground">
        <Spinner label={null} />
        Calculando o frete
      </p>
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: { docs: { description: { story: "`classNames.icon` e a classe da raiz." } } },
  args: { className: "rounded-full bg-secondary p-2", classNames: { icon: "text-foreground" } },
});
