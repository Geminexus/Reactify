import { expect } from "storybook/test";
import { DownloadIcon, PrinterIcon, Trash2Icon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Divider } from "@geminexus/reactify/components/content/divider/divider";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/Divider",
  component: Divider,
  args: {
    label: "ou",
    labelPosition: "center",
    orientation: "horizontal",
    line: "solid",
    spacing: "none",
    decorative: false,
  },
  argTypes: {
    label: {
      control: "text",
      description: "Texto ou nó no meio do fio (“ou”, “Hoje”). Só no fio horizontal.",
    },
    labelPosition: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      description: "Onde o rótulo fica no fio.",
      table: { defaultValue: { summary: "center" } },
    },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "Fio deitado (entre blocos) ou em pé (entre itens de uma linha).",
      table: { defaultValue: { summary: "horizontal" } },
    },
    line: {
      control: "inline-radio",
      options: ["solid", "dashed"],
      description: "O traço: contínuo ou tracejado.",
      table: { defaultValue: { summary: "solid" } },
    },
    spacing: {
      control: "inline-radio",
      options: ["none", "sm", "md", "lg"],
      description: "O espaço em volta do fio, na direção em que ele separa.",
      table: { defaultValue: { summary: "none" } },
    },
    decorative: {
      control: "boolean",
      description: "O fio só enfeita e sai da árvore de acessibilidade.",
      table: { defaultValue: { summary: "false" } },
    },
    classNames: { control: false, description: "Classes por parte (`dividerParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo opcional no meio.",
      },
    },
  },
  // Em pé, o fio precisa de uma linha com altura; deitado, de uma coluna com largura.
  render: (args) =>
    args.orientation === "vertical" ? (
      <div className="flex items-center text-ui">
        <span>12 pedidos</span>
        <Divider {...args} spacing={args.spacing === "none" ? "md" : args.spacing} />
        <span>3 atrasados</span>
      </div>
    ) : (
      <div className="flex w-80 max-w-full flex-col gap-3 text-ui">
        <Button variant="outlined" block>
          Entrar com a conta da empresa
        </Button>
        <Divider {...args} />
        <Button variant="flat" color="primary" block>
          Entrar com e-mail
        </Button>
      </div>
    ),
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
    await expect(canvas.getByText("ou")).toBeVisible();
  },
});

const positions = ["start", "center", "end"] as const;
const lines = ["solid", "dashed"] as const;

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "`line` (contínuo e tracejado), sem rótulo e com o rótulo em cada `labelPosition`.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-x-10 gap-y-8">
      {lines.map((line) => (
        <section key={line} className="flex min-w-0 flex-col gap-5">
          <code className="font-mono text-meta text-muted-foreground">line="{line}"</code>
          <Divider line={line} />
          {positions.map((position) => (
            <Divider key={position} line={line} label={position} labelPosition={position} />
          ))}
          <Divider
            line={line}
            label={
              <Chip variant="tonal" density="compact">
                3 novos pedidos
              </Chip>
            }
          />
        </section>
      ))}
    </div>
  ),
});

export const EmPe = meta.story({
  name: "Em pé",
  parameters: {
    docs: {
      description: {
        story:
          '`orientation="vertical"` separa grupos de uma barra de ações; o fio estica até a altura da linha.',
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1.5">
      <Button variant="text" size="icon" aria-label="Imprimir etiqueta">
        <PrinterIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Baixar nota fiscal">
        <DownloadIcon aria-hidden />
      </Button>
      <Divider orientation="vertical" spacing="sm" className="my-1.5" />
      <Button variant="text" color="destructive" size="icon" aria-label="Excluir pedido">
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
});

export const Decorativo = meta.story({
  args: { decorative: true, label: undefined },
  parameters: {
    docs: {
      description: {
        story: "Com `decorative`, o fio não é um separador para o leitor de tela.",
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("separator")).toBeNull();
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`dividerParts`): o fio no tom primário e o rótulo em versalete.",
      },
    },
  },
  args: {
    label: "Hoje",
    labelPosition: "start",
    classNames: {
      line: "border-primary/50",
      label: "text-caption font-semibold tracking-wide text-primary uppercase",
    },
  },
});
