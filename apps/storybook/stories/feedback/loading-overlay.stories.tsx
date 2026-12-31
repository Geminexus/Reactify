import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { LoadingOverlay } from "@geminexus/reactify/components/feedback/loading-overlay/loading-overlay";
import preview from "../../.storybook/preview";

function Pedido() {
  return (
    <div className="flex flex-col gap-1 p-4 text-body">
      <span className="text-ui">Pedido 1042</span>
      <span className="text-muted-foreground">3 itens, R$ 248,90</span>
      <span className="text-muted-foreground">Entrega prevista para sexta-feira</span>
    </div>
  );
}

// A espera ligada pelo botão de dentro do conteúdo.
function SaveWithWait() {
  const [saving, setSaving] = useState(false);
  return (
    <LoadingOverlay
      loading={saving}
      label="Salvando o pedido"
      className="w-72 rounded-lg border border-border"
    >
      <Pedido />
      <div className="flex gap-2 p-4 pt-0">
        <Button color="primary" onClick={() => setSaving(true)}>
          Salvar
        </Button>
      </div>
    </LoadingOverlay>
  );
}

const meta = preview.meta({
  title: "Feedback/LoadingOverlay",
  component: LoadingOverlay,
  args: {
    loading: true,
    delay: 0,
    label: "Salvando o pedido",
    backdrop: "scrim",
    fullscreen: false,
    className: "w-72 rounded-lg border border-border",
    children: <Pedido />,
  },
  argTypes: {
    loading: { control: "boolean", description: "Em andamento: o véu cobre o conteúdo." },
    label: { control: "text", description: "O que está em andamento." },
    delay: {
      control: "number",
      description: "Espera antes de o véu aparecer, em ms.",
      table: { defaultValue: { summary: "200" } },
    },
    backdrop: {
      control: "inline-radio",
      options: ["scrim", "blur", "opaque"],
      description: "O véu.",
      table: { defaultValue: { summary: "scrim" } },
    },
    fullscreen: { control: "boolean", description: "Cobre a tela inteira." },
    indicator: { control: false, description: "O indicador no lugar do Spinner." },
    children: { control: false, description: "O conteúdo coberto." },
  },
  parameters: {
    docs: {
      description: {
        component: "O véu de carregamento sobre um trecho da tela, com o conteúdo inerte.",
      },
    },
  },
});

export const Playground = meta.story({});

export const SalvarComEspera = meta.story({
  name: "Salvar com espera",
  parameters: {
    docs: {
      description: { story: "O conteúdo fica inerte na hora; o véu aparece depois do `delay`." },
    },
  },
  render: () => <SaveWithWait />,
  // O crítico: o clique liga a espera, o conteúdo sai do alcance e o véu aparece.
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }));
    const root = canvasElement.querySelector('[data-slot="loading-overlay"]');
    await expect(root).toHaveAttribute("aria-busy", "true");
    // O conteúdo fica inerte (a busca por papel da biblioteca de teste não lê `inert`).
    await expect(root?.querySelector('[data-slot="loading-overlay-content"]')).toHaveAttribute(
      "inert",
    );
    await waitFor(() => expect(root).toHaveAttribute("data-loading"));
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: { description: { story: "`classNames` no véu e no texto." } },
  },
  args: {
    classNames: {
      overlay: "bg-primary/10",
      label: "font-semibold text-primary-outline",
    },
  },
});
