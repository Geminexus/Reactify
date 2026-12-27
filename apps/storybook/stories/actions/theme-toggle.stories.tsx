import { expect, fn, waitFor } from "storybook/test";
import { StoreIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ThemeToggle } from "@geminexus/reactify/components/actions/theme-toggle/theme-toggle";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Ações/ThemeToggle",
  component: ThemeToggle,
  args: {
    mode: "toggle",
    transition: "fade",
    variant: "text",
    onThemeChange: fn(),
  },
  argTypes: {
    mode: {
      control: "inline-radio",
      options: ["toggle", "cycle"],
      description:
        "`toggle` alterna claro e escuro; `cycle` passa por claro, escuro e o tema do aparelho.",
      table: { defaultValue: { summary: "toggle" } },
    },
    transition: {
      control: "inline-radio",
      options: ["fade", "circle", "none"],
      description:
        "Como a página troca de tema. Sem suporte do navegador, ou no movimento reduzido, a troca é direta.",
      table: { defaultValue: { summary: "fade" } },
    },
    variant: {
      control: "inline-radio",
      options: ["flat", "tonal", "outlined", "text", "plain"],
      description: "O estilo, como no `Button`.",
      table: { defaultValue: { summary: "text" } },
    },
    "aria-label": {
      control: "text",
      description: "O nome acessível. Sem ele, é a ação que o clique faz.",
    },
    onThemeChange: { description: "Chamado depois de trocar, com a escolha nova." },
    classNames: { control: false, description: "Classes por parte, as do `Button`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Botão que troca o tema do app e grava a escolha. Na bancada, a troca vale até a barra de tema mudar de novo.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: /^Mudar para o tema/ });
    const before = button.getAttribute("data-theme-choice");
    const after = before === "dark" ? "light" : "dark";
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-theme-choice", after));
    await expect(document.documentElement).toHaveClass(after);
    await expect(args.onThemeChange).toHaveBeenCalledWith(after);
    // O nome diz o que o próximo clique faz.
    await expect(button).toHaveAccessibleName(
      after === "dark" ? "Mudar para o tema claro" : "Mudar para o tema escuro",
    );
    // Volta ao tema em que a story abriu.
    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-theme-choice", before ?? "light"));
  },
});

export const Ciclo = meta.story({
  args: { mode: "cycle" },
  parameters: {
    docs: {
      description: {
        story:
          '`mode="cycle"` passa por claro, escuro e o tema do aparelho; o ícone mostra a escolha em vigor.',
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button");
    const seen = new Set<string | null>();
    // Três cliques dão a volta e param na escolha em que a story abriu.
    const first = button.getAttribute("data-theme-choice");
    for (let step = 0; step < 3; step += 1) {
      const current = button.getAttribute("data-theme-choice");
      seen.add(current);
      await userEvent.click(button);
      await waitFor(() => expect(button).not.toHaveAttribute("data-theme-choice", current ?? ""));
    }
    await expect([...seen].sort()).toEqual(["dark", "light", "system"]);
    await expect(button).toHaveAttribute("data-theme-choice", first ?? "");
  },
});

const transitions = ["fade", "circle", "none"] as const;

export const Transicoes = meta.story({
  name: "Transições",
  parameters: {
    docs: {
      description: {
        story:
          "`transition`: `fade`, `circle` (o tema novo abre em círculo a partir do botão) e `none`. Clique em cada um para comparar.",
      },
    },
  },
  render: (args) => (
    <div className="flex flex-wrap items-start gap-8">
      {transitions.map((transition) => (
        <div key={transition} className="flex flex-col items-center gap-2">
          <ThemeToggle {...args} transition={transition} variant="outlined" />
          <code className="font-mono text-meta text-muted-foreground">{transition}</code>
        </div>
      ))}
    </div>
  ),
});

export const NaBarraDoApp = meta.story({
  name: "Na barra do app",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story: "O lugar comum: entre as ações da `AppBar`, só o ícone.",
      },
    },
  },
  render: (args) => (
    <div className="bg-background pb-24">
      <AppBar
        brand={
          <>
            <StoreIcon aria-hidden className="size-5 text-primary" />
            Loja Aurora
          </>
        }
        title="Pedidos"
        actions={
          <>
            <ThemeToggle {...args} />
            <Button variant="flat" color="primary">
              Novo pedido
            </Button>
          </>
        }
      />
    </div>
  ),
});
