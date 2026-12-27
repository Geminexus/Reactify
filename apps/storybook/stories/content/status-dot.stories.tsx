import { expect } from "storybook/test";

import { Avatar } from "@geminexus/reactify/components/content/avatar/avatar";
import { StatusDot } from "@geminexus/reactify/components/content/status-dot/status-dot";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/StatusDot",
  component: StatusDot,
  args: { label: "Online", color: "success", size: "md", pulse: false, hideLabel: false },
  argTypes: {
    label: { control: "text", description: "O que o ponto diz." },
    hideLabel: {
      control: "boolean",
      description: "Esconde o texto (só o leitor de tela o ouve).",
      table: { defaultValue: { summary: "false" } },
    },
    color: {
      control: "inline-radio",
      options: ["success", "warning", "danger", "info", "progress", "neutral", "primary"],
      description: "Um tom do kit ou uma cor CSS.",
      table: { defaultValue: { summary: "success" } },
    },
    pulse: {
      control: "boolean",
      description: "Uma onda sai do ponto, em laço.",
      table: { defaultValue: { summary: "false" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O tamanho do ponto.",
      table: { defaultValue: { summary: "md" } },
    },
  },
  parameters: {
    docs: {
      description: { component: "Ponto colorido com o estado de algo e o texto que o diz." },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Online")).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: { docs: { description: { story: "Os tons, parados e pulsando." } } },
  render: () => (
    <div className="flex flex-col gap-3">
      <StatusDot label="Online" />
      <StatusDot label="Ausente" color="warning" />
      <StatusDot label="Offline" color="neutral" />
      <StatusDot label="Falha na sincronização" color="danger" />
      <StatusDot label="Sincronizando estoque" color="progress" pulse />
      <StatusDot label="Ao vivo" color="danger" pulse size="lg" />
    </div>
  ),
});

export const NoAvatar = meta.story({
  name: "No avatar",
  parameters: {
    docs: {
      description: {
        story: "Com `hideLabel`, o ponto vai no `badge` do `Avatar`; o rótulo segue lido.",
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-6">
      <Avatar name="Marina Duarte" badge={<StatusDot label="Online" hideLabel pulse />} />
      <Avatar name="Rafael Lima" badge={<StatusDot label="Offline" color="neutral" hideLabel />} />
    </div>
  ),
  play: async ({ canvas }) => {
    // O rótulo escondido continua no texto da página, para o leitor de tela.
    await expect(canvas.getByText("Online")).toBeInTheDocument();
  },
});

export const Customizado = meta.story({
  parameters: { docs: { description: { story: "`classNames` no ponto e no rótulo." } } },
  render: () => (
    <StatusDot
      label="Loja aberta"
      pulse
      classNames={{ dot: "size-3", label: "text-title font-semibold" }}
    />
  ),
});
