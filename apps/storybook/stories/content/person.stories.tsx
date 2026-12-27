import { expect } from "storybook/test";

import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Person } from "@geminexus/reactify/components/content/person/person";
import { StatusDot } from "@geminexus/reactify/components/content/status-dot/status-dot";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/Person",
  component: Person,
  args: {
    name: "Renata Souza",
    description: "renata@lojaaurora.com.br",
    size: "md",
    layout: "horizontal",
    reverse: false,
    loading: false,
  },
  argTypes: {
    name: { control: "text", description: "Nome: o texto principal e a fonte das iniciais." },
    description: { control: "text", description: "A linha de apoio sob o nome." },
    src: { control: "text", description: "URL da foto; sem ela, as iniciais." },
    avatar: { control: false, description: "O avatar no lugar do padrão; `false` tira." },
    badge: { control: false, description: "Marca no canto do avatar (presença, contagem)." },
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "success", "warning", "danger"],
      description: "Tom do fundo das iniciais.",
      table: { defaultValue: { summary: '"neutral"' } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O avatar e o texto mudam juntos.",
      table: { defaultValue: { summary: '"md"' } },
    },
    layout: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "Em linha, ou empilhada e centrada.",
      table: { defaultValue: { summary: '"horizontal"' } },
    },
    reverse: { control: "boolean", description: "O avatar no fim da linha." },
    meta: { control: false, description: "Conteúdo no fim da linha." },
    href: { control: "text", description: "A pessoa inteira vira um link." },
    loading: { control: "boolean", description: "O esqueleto na mesma caixa." },
    classNames: { control: false, description: "Classes por parte." },
    slotProps: { control: false, description: "Props do `Avatar`." },
  },
  parameters: {
    docs: {
      description: {
        component: "Uma pessoa em linha: avatar, nome e uma linha de apoio.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Renata Souza")).toBeVisible();
    // O avatar é decorativo: o nome já está escrito.
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
});

export const Estados = meta.story({
  parameters: {
    docs: {
      description: {
        story: "Presença e papel, link, nome longo cortado, cartão vertical e carregando.",
      },
    },
  },
  render: () => (
    <div className="flex w-72 flex-col gap-5">
      <Person
        name="Diego Martins"
        description="Entregas"
        badge={<StatusDot color="success" label="Online" hideLabel />}
        meta={<Chip variant="tonal">Admin</Chip>}
      />
      <Person size="sm" name="Paulo Nogueira" description="Estoque" href="#paulo" />
      <Person
        name="Lúcia Andrade de Albuquerque Figueiredo"
        description="lucia.andrade.figueiredo@lojaaurora.com.br"
      />
      <Person layout="vertical" size="lg" name="Renata Souza" description="Gerente" />
      <Person name="Renata Souza" description="Gerente" loading />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Paulo Nogueira/ })).toBeVisible();
    await expect(canvas.getByText("Online")).toBeInTheDocument();
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` no nome e na linha de apoio, e o logo quadrado." },
    },
  },
  args: {
    name: "Mercado Bom Preço",
    description: "Cliente desde 2021",
    color: "primary",
    classNames: { name: "text-primary", description: "italic" },
    slotProps: { avatar: { rounded: "md", variant: "flat" } },
  },
});
