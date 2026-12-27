import { expect, fn } from "storybook/test";

import { Rating } from "@geminexus/reactify/components/content/rating/rating";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/Rating",
  component: Rating,
  args: {
    label: "Avalie a entrega",
    defaultValue: 0,
    max: 5,
    readonly: false,
    disabled: false,
    size: "md",
    color: "warning",
    onValueChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "O nome do grupo; sem ele, o leitor de tela ouve só a nota.",
    },
    value: { control: false, description: "A nota, controlada. No `readonly` aceita fração." },
    defaultValue: {
      control: { type: "number", min: 0, max: 5, step: 0.5 },
      description: "A nota de início, sem controlar.",
      table: { defaultValue: { summary: "0" } },
    },
    onValueChange: { description: "Recebe a nota escolhida; 0 quando a pessoa limpa." },
    max: {
      control: { type: "number", min: 1, max: 10 },
      description: "Quantas estrelas.",
      table: { defaultValue: { summary: "5" } },
    },
    readonly: {
      control: "boolean",
      description: "Só mostra a nota, com fração, como uma imagem com texto.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Não aceita escolha.",
      table: { defaultValue: { summary: "false" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O tamanho da estrela.",
      table: { defaultValue: { summary: "md" } },
    },
    color: {
      control: "inline-radio",
      options: ["warning", "primary", "success", "danger", "neutral"],
      description: "Um tom do kit ou uma cor CSS.",
      table: { defaultValue: { summary: "warning" } },
    },
    name: { control: "text", description: "O `name` do campo, para o formulário nativo." },
    classNames: { control: false, description: "Classes por parte (`ratingParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Nota em estrelas: a pessoa escolhe (grupo de opções, com teclado) ou, com `readonly`, a peça só mostra a nota, com fração.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const group = canvas.getByRole("radiogroup", { name: "Avalie a entrega" });
    const four = canvas.getByRole("radio", { name: "4 estrelas" });
    // Clicar marca.
    await userEvent.click(four);
    await expect(four).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(4);
    // Clicar de novo na mesma estrela limpa.
    await userEvent.click(four);
    await expect(four).not.toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(0);
    await expect(canvas.queryByRole("radio", { checked: true })).toBeNull();
    // As setas mudam a nota e o foco acompanha; Home e End vão às pontas.
    canvas.getByRole("radio", { name: "1 estrela" }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    const two = canvas.getByRole("radio", { name: "2 estrelas" });
    await expect(two).toBeChecked();
    await expect(two).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "1 estrela" })).toBeChecked();
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("radio", { name: "5 estrelas" })).toBeChecked();
    // Uma parada de Tab só no grupo.
    await expect(group.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  },
});

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "`size`, `color`, `max`, a fração no `readonly` e o `disabled`. Só o primeiro quadro aceita escolha.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-x-8 gap-y-8">
      {(["sm", "md", "lg"] as const).map((size) => (
        <section key={size} className="flex min-w-0 flex-col items-start gap-3">
          <code className="font-mono text-meta text-muted-foreground">size="{size}"</code>
          <Rating size={size} defaultValue={3} label={`Nota, tamanho ${size}`} />
        </section>
      ))}
      {(["primary", "success", "danger", "neutral"] as const).map((color) => (
        <section key={color} className="flex min-w-0 flex-col items-start gap-3">
          <code className="font-mono text-meta text-muted-foreground">color="{color}"</code>
          <Rating readonly color={color} value={4} />
        </section>
      ))}
      {[4.5, 3.7, 0.5].map((value) => (
        <section key={value} className="flex min-w-0 flex-col items-start gap-3">
          <code className="font-mono text-meta text-muted-foreground">
            readonly value={"{"}
            {value}
            {"}"}
          </code>
          <Rating readonly value={value} />
        </section>
      ))}
      <section className="flex min-w-0 flex-col items-start gap-3">
        <code className="font-mono text-meta text-muted-foreground">max={"{10}"}</code>
        <Rating readonly max={10} value={7} size="sm" />
      </section>
      <section className="flex min-w-0 flex-col items-start gap-3">
        <code className="font-mono text-meta text-muted-foreground">disabled</code>
        <Rating disabled defaultValue={2} label="Avaliação encerrada" />
      </section>
    </div>
  ),
});

export const SoLeitura = meta.story({
  name: "Só leitura",
  args: { readonly: true, value: 4.5, label: undefined, defaultValue: undefined },
  parameters: {
    docs: {
      description: {
        story:
          'Com `readonly`, a peça é uma imagem com o texto da nota, formatado pelo `locale` ("4,5 de 5"), sem parada de Tab.',
      },
    },
  },
  play: async ({ canvas }) => {
    const image = canvas.getByRole("img", { name: "4,5 de 5" });
    await expect(image).toHaveAttribute("data-readonly");
    await expect(canvas.queryByRole("radio")).toBeNull();
  },
});

export const Desabilitado = meta.story({
  args: { disabled: true, defaultValue: 3, label: "Avaliação encerrada" },
  parameters: {
    docs: {
      description: { story: "`disabled` mantém a nota à vista e não aceita clique nem teclado." },
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    const three = canvas.getByRole("radio", { name: "3 estrelas" });
    await expect(three).toBeChecked();
    await expect(three).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "5 estrelas" }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
});

export const EmFormulario = meta.story({
  name: "Em formulário",
  args: { name: "nota", defaultValue: 4 },
  parameters: {
    docs: {
      description: {
        story: "Com `name`, a nota vai num campo oculto e segue no envio do formulário nativo.",
      },
    },
  },
  render: (args) => (
    <form data-testid="form">
      <Rating {...args} />
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const form = canvas.getByTestId<HTMLFormElement>("form");
    await expect(new FormData(form).get("nota")).toBe("4");
    await userEvent.click(canvas.getByRole("radio", { name: "2 estrelas" }));
    await expect(new FormData(form).get("nota")).toBe("2");
  },
});

export const Customizado = meta.story({
  args: {
    defaultValue: 3,
    size: "lg",
    classNames: {
      item: "rounded-full p-1.5 hover:bg-muted",
      fill: "text-primary",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`ratingParts`): cada estrela com área de toque redonda e fundo no hover, e o preenchimento no tom primário.",
      },
    },
  },
});
