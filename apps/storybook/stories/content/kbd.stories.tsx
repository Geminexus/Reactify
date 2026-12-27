import { useState } from "react";
import { expect } from "storybook/test";

import { Kbd } from "@geminexus/reactify/components/content/kbd/kbd";
import { useShortcut } from "@geminexus/reactify/helpers";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/Kbd",
  component: Kbd,
  args: {
    keys: "mod+k",
    size: "md",
  },
  argTypes: {
    keys: {
      control: "text",
      description:
        'O atalho, no mesmo texto do `useShortcut` (`"mod+k"`, `"shift+?"`, `"escape"`). `mod` vira ⌘ no Mac e Ctrl no resto.',
    },
    children: {
      control: "text",
      description: "Uma tecla escrita à mão (`Esc`, `F2`), no lugar de `keys`.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md"],
      description: "O tamanho da tecla.",
      table: { defaultValue: { summary: "md" } },
    },
    separator: {
      control: "text",
      description: "O que vai entre as teclas de `keys` (um “+”, por exemplo).",
    },
    classNames: { control: false, description: "Classes por parte (`kbdParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Tecla ou atalho de teclado como a pessoa o vê no teclado dela: ⌘K no Mac, Ctrl K no resto.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    // O navegador de teste não é da Apple: `mod` aparece como Ctrl.
    await expect(canvas.getByText("K")).toBeVisible();
    await expect(canvas.getByText(/^(Ctrl|⌘)$/)).toBeVisible();
  },
});

const shortcuts = [
  { keys: "mod+k", action: "Buscar em tudo" },
  { keys: "mod+shift+p", action: "Imprimir a etiqueta" },
  { keys: "alt+up", action: "Subir o item na fila" },
  { keys: "shift+?", action: "Ver os atalhos" },
  { keys: "mod+enter", action: "Enviar o pedido" },
  { keys: "escape", action: "Fechar o painel" },
  { keys: "space", action: "Marcar a linha" },
  { keys: "mod+backspace", action: "Excluir o rascunho" },
];

const sizes = ["md", "sm"] as const;

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Os dois tamanhos, com modificadores, símbolos (setas, Enter, Backspace) e teclas com nome. No Mac, os modificadores viram ⌘, ⌥ e ⇧.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-x-10 gap-y-8">
      {sizes.map((size) => (
        <section key={size} className="flex min-w-0 flex-col gap-3">
          <code className="font-mono text-meta text-muted-foreground">size="{size}"</code>
          <ul className="flex flex-col divide-y divide-border">
            {shortcuts.map((shortcut) => (
              <li key={shortcut.keys} className="flex items-center justify-between gap-4 py-2">
                <span className="text-ui">{shortcut.action}</span>
                <Kbd keys={shortcut.keys} size={size} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  ),
});

export const TeclaEscritaAMao = meta.story({
  name: "Tecla escrita à mão",
  args: { keys: undefined },
  parameters: {
    docs: {
      description: {
        story:
          "Com `children`, a peça desenha o texto como veio: serve à tecla solta no meio de uma frase.",
      },
    },
  },
  render: (args) => (
    <p className="max-w-sm text-ui">
      Pressione <Kbd {...args}>F2</Kbd> para renomear o produto e <Kbd {...args}>Esc</Kbd> para
      desistir da edição.
    </p>
  ),
});

export const ComSeparador = meta.story({
  name: "Com separador",
  args: { keys: "mod+shift+p", separator: "+" },
  parameters: {
    docs: {
      description: {
        story: "`separator` entra entre as teclas e fica fora do leitor de tela.",
      },
    },
  },
});

function NewOrderShortcut() {
  const [created, setCreated] = useState(0);
  // Tecla solta: não dispara com o foco no campo de texto.
  useShortcut("n", () => setCreated((count) => count + 1));
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <p className="text-ui">
        Pressione <Kbd keys="n" /> para criar um pedido.
      </p>
      <label className="flex flex-col gap-1 text-meta text-muted-foreground">
        Observação do pedido
        <input
          className="h-9 rounded-sm border border-border bg-background px-3 text-ui text-foreground"
          placeholder="Digitar aqui não cria pedido"
        />
      </label>
      <p className="text-ui tabular-nums" role="status">
        Pedidos criados: {created}
      </p>
    </div>
  );
}

export const AtalhoQueAge = meta.story({
  name: "Atalho que age",
  parameters: {
    docs: {
      description: {
        story:
          "O `useShortcut` liga o mesmo texto do `Kbd` a uma ação. A tecla solta não dispara enquanto a pessoa digita num campo.",
      },
    },
  },
  render: () => <NewOrderShortcut />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.keyboard("n");
    await expect(canvas.getByRole("status")).toHaveTextContent("Pedidos criados: 1");
    // Com o foco no campo, a mesma tecla só escreve.
    const field = canvas.getByRole("textbox", { name: "Observação do pedido" });
    await userEvent.click(field);
    await userEvent.keyboard("n");
    await expect(field).toHaveValue("n");
    await expect(canvas.getByRole("status")).toHaveTextContent("Pedidos criados: 1");
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`kbdParts`): a tecla no tom primário e o separador mais forte.",
      },
    },
  },
  args: {
    keys: "mod+shift+p",
    separator: "+",
    classNames: {
      key: "border-primary/40 bg-primary/10 text-foreground",
      separator: "font-semibold text-foreground",
    },
  },
});
