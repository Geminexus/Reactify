import { expect, fn, spyOn, waitFor } from "storybook/test";

import { CopyButton } from "@geminexus/reactify/components/actions/copy-button/copy-button";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Ações/CopyButton",
  component: CopyButton,
  args: {
    value: "BR482715930PT",
    "aria-label": "Copiar código de rastreio",
    size: "sm",
    variant: "text",
    color: "neutral",
    disabled: false,
    onCopy: fn(),
    onError: fn(),
  },
  argTypes: {
    value: {
      control: "text",
      description:
        "O texto que vai para a área de transferência; em função, lido na hora do clique.",
    },
    children: {
      control: "text",
      description: "O rótulo visível (“Copiar link”). Sem ele, o botão é só o ícone.",
    },
    "aria-label": {
      control: "text",
      description: "O nome acessível do botão só ícone. Sem ele, vale `messages.copy`.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O tamanho do botão com rótulo.",
      table: { defaultValue: { summary: "sm" } },
    },
    variant: {
      control: "inline-radio",
      options: ["flat", "tonal", "outlined", "text", "plain"],
      description: "O estilo, como no `Button`.",
      table: { defaultValue: { summary: "text" } },
    },
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "success", "destructive"],
      description: "O tom, como no `Button`.",
    },
    timeout: {
      control: "number",
      description: "Quanto o “copiado” fica à vista, em ms. Sem ele, vale `Timing.success`.",
    },
    disabled: {
      control: "text",
      description: "Desabilita; com um texto, o botão diz o motivo.",
    },
    onCopy: { description: "Chamado depois de copiar, com o texto." },
    onError: { description: "Chamado quando a área de transferência recusa." },
    classNames: { control: false, description: "Classes por parte, as do `Button`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ e o leitor de tela ouve a confirmação.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    // O navegador de teste não dá a permissão da área de transferência.
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const button = canvas.getByRole("button", { name: "Copiar código de rastreio" });
    await userEvent.click(button);
    await expect(writeText).toHaveBeenCalledWith("BR482715930PT");
    await waitFor(() => expect(args.onCopy).toHaveBeenCalledWith("BR482715930PT"));
    await waitFor(() => expect(button).toHaveAttribute("data-success"));
    writeText.mockRestore();
  },
});

const variants = ["text", "outlined", "tonal", "flat"] as const;

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Só ícone (o padrão) e com rótulo, em cada `variant`. Com rótulo, `size` vale como no `Button`.",
      },
    },
  },
  render: (args) => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-x-8 gap-y-6">
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col items-start gap-3">
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
          <CopyButton {...args} variant={variant} />
          <CopyButton {...args} variant={variant} aria-label={undefined}>
            Copiar código
          </CopyButton>
          <CopyButton {...args} variant={variant} aria-label={undefined} size="md">
            Copiar código
          </CopyButton>
        </section>
      ))}
    </div>
  ),
});

export const ComRotulo = meta.story({
  name: "Com rótulo",
  args: {
    children: "Copiar link de pagamento",
    "aria-label": undefined,
    value: "https://pagar.example.com/f/2291",
    variant: "outlined",
    size: "md",
  },
  parameters: {
    docs: {
      description: {
        story: "Com `children`, o botão ganha rótulo e o nome acessível sai dele.",
      },
    },
  },
});

export const ValorNaHora = meta.story({
  name: "Valor lido na hora",
  parameters: {
    docs: {
      description: {
        story:
          "`value` em função é lido no clique: serve ao texto que muda (um campo, um link com filtros).",
      },
    },
  },
  render: (args) => (
    <div className="flex items-center gap-2 text-ui">
      <label className="flex items-center gap-2">
        Cupom
        <input
          id="coupon-field"
          defaultValue="FRETE10"
          className="h-9 w-36 rounded-sm border border-border bg-background px-3 font-mono text-ui"
        />
      </label>
      <CopyButton
        {...args}
        aria-label="Copiar cupom"
        value={() =>
          (document.getElementById("coupon-field") as HTMLInputElement | null)?.value ?? ""
        }
      />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const field = canvas.getByRole("textbox", { name: "Cupom" });
    await userEvent.clear(field);
    await userEvent.type(field, "NATAL15");
    await userEvent.click(canvas.getByRole("button", { name: "Copiar cupom" }));
    await waitFor(() => expect(args.onCopy).toHaveBeenCalledWith("NATAL15"));
    writeText.mockRestore();
  },
});

export const Recusado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Quando a área de transferência recusa (sem permissão, contexto inseguro), o botão não mostra o ✓ e chama o `onError`.",
      },
    },
  },
  play: async ({ args, canvas, userEvent }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("NotAllowedError"),
    );
    const button = canvas.getByRole("button", { name: "Copiar código de rastreio" });
    await userEvent.click(button);
    await waitFor(() => expect(args.onError).toHaveBeenCalled());
    await expect(args.onCopy).not.toHaveBeenCalled();
    await expect(button).not.toHaveAttribute("data-success");
    writeText.mockRestore();
  },
});

export const DesabilitadoComMotivo = meta.story({
  name: "Desabilitado com o motivo",
  args: { disabled: "O código sai quando a transportadora coletar o pedido." },
  parameters: {
    docs: {
      description: {
        story: "`disabled` com texto é o do `Button`: o botão segue focável e diz o motivo.",
      },
    },
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "As `classNames` são as do `Button` (`buttonParts`): aqui, o código em mono, o ícone de copiar e o ✓ no tom primário.",
      },
    },
  },
  args: {
    children: "BR482715930PT",
    "aria-label": "Copiar código de rastreio BR482715930PT",
    variant: "tonal",
    className: "font-mono tabular-nums",
    classNames: {
      prependIcon: "text-primary",
      success: "text-primary",
    },
  },
});
