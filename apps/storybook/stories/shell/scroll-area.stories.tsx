import { expect, waitFor } from "storybook/test";

import { ScrollArea } from "@geminexus/reactify/components/shell/scroll-area/scroll-area";
import preview from "../../.storybook/preview";

const notices = [
  "Pedido 1042 saiu para entrega.",
  "Pagamento da fatura FAT-0318 aprovado.",
  "Estoque de café abaixo do mínimo.",
  "Pedido 1039 aguarda separação.",
  "Nova avaliação do cliente Mercado Bom Preço.",
  "Coleta da Rápida Cargas marcada para as 16h.",
  "Pedido 1043 criado pela Padaria Trigo Fino.",
  "Fatura FAT-0320 vence em 3 dias.",
];

const list = (
  <ul className="m-0 flex list-none flex-col p-0">
    {notices.map((notice) => (
      <li key={notice} className="border-b border-border px-4 py-3 text-ui last:border-b-0">
        {notice}
      </li>
    ))}
  </ul>
);

const meta = preview.meta({
  title: "Casca/ScrollArea",
  component: ScrollArea,
  args: {
    label: "Avisos",
    className: "h-44 w-72 max-w-full rounded-lg border border-border",
    children: list,
  },
  argTypes: {
    direction: {
      control: "inline-radio",
      options: ["vertical", "horizontal", "both"],
      description: "O sentido em que a área rola.",
      table: { defaultValue: { summary: "vertical" } },
    },
    maxHeight: { control: "text", description: "Altura máxima antes de rolar (token ou CSS)." },
    fade: {
      control: "boolean",
      description: "Esmaece a ponta com conteúdo escondido.",
      table: { defaultValue: { summary: "true" } },
    },
    scrollbar: {
      control: "inline-radio",
      options: ["auto", "always"],
      description: "Quando a barra aparece.",
      table: { defaultValue: { summary: "auto" } },
    },
    label: { control: "text", description: "O nome da região quando ela rola." },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Uma região que rola por dentro, com a barra do kit e o esmaecimento nas pontas.",
      },
    },
  },
});

export const Playground = meta.story({
  // Integração no navegador: a medida real do estouro dá o nome e a parada de Tab.
  play: async ({ canvas }) => {
    const region = await canvas.findByRole("region", { name: "Avisos" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region).toHaveAttribute("data-scroll-end");
    region.scrollTop = region.scrollHeight;
    await waitFor(() => expect(region).toHaveAttribute("data-scroll-start"));
    await waitFor(() => expect(region).not.toHaveAttribute("data-scroll-end"));
  },
});

export const BarraSempre = meta.story({
  name: "Barra sempre à vista",
  args: { scrollbar: "always" },
});

export const DeLado = meta.story({
  name: "De lado",
  args: {
    direction: "horizontal",
    scrollbar: "always",
    label: "Faixas de frete",
    className: "w-72 max-w-full rounded-lg border border-border",
    children: (
      <p className="m-0 w-max p-4 text-ui whitespace-nowrap">
        80000-000 a 82999-999 · Curitiba · 1 dia útil · R$ 12,90 · Rápida Cargas
      </p>
    ),
  },
});

export const SemEstouro = meta.story({
  name: "Sem estouro",
  args: { children: <p className="m-0 p-4 text-ui">Nenhum aviso novo.</p> },
  parameters: {
    docs: { description: { story: "Sem o que rolar, não é região nem parada de Tab." } },
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument();
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  args: {
    scrollbar: "always",
    classNames: { viewport: "bg-muted", scrollbar: "bg-muted" },
  },
});
