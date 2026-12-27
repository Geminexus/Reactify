import { BellIcon, MailIcon, ShoppingCartIcon } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Avatar } from "@geminexus/reactify/components/content/avatar/avatar";
import { Badge } from "@geminexus/reactify/components/content/badge/badge";
import preview from "../../.storybook/preview";

const bell = (
  <Button size="icon" variant="outlined" color="neutral" aria-label="Notificações">
    <BellIcon aria-hidden />
  </Button>
);

const meta = preview.meta({
  title: "Conteúdo/Badge",
  component: Badge,
  args: {
    content: 3,
    max: 99,
    dot: false,
    showZero: false,
    invisible: false,
    color: "primary",
    variant: "flat",
    size: "md",
    placement: "top-end",
    overlap: "rectangular",
    pulse: false,
    children: bell,
  },
  argTypes: {
    children: { control: false, description: "O conteúdo que recebe o selo no canto." },
    content: { control: "number", description: "O que o selo mostra: contagem, texto ou nó." },
    max: {
      control: "number",
      description: "O teto da contagem visível.",
      table: { defaultValue: { summary: "99" } },
    },
    dot: {
      control: "boolean",
      description: "Só um ponto, sem texto.",
      table: { defaultValue: { summary: "false" } },
    },
    showZero: {
      control: "boolean",
      description: "Mostra o selo com a contagem em zero.",
      table: { defaultValue: { summary: "false" } },
    },
    invisible: {
      control: "boolean",
      description: "Esconde o selo, animado.",
      table: { defaultValue: { summary: "false" } },
    },
    color: {
      control: "inline-radio",
      options: ["primary", "neutral", "success", "warning", "danger", "info", "progress"],
      description: "Um tom do kit ou uma cor CSS.",
      table: { defaultValue: { summary: "primary" } },
    },
    variant: {
      control: "inline-radio",
      options: ["flat", "tonal", "outlined"],
      description: "O estilo do selo.",
      table: { defaultValue: { summary: "flat" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "O tamanho do selo.",
      table: { defaultValue: { summary: "md" } },
    },
    placement: {
      control: "inline-radio",
      options: ["top-end", "top-start", "bottom-end", "bottom-start"],
      description: "O canto do conteúdo em que o selo fica.",
      table: { defaultValue: { summary: "top-end" } },
    },
    overlap: {
      control: "inline-radio",
      options: ["rectangular", "circular"],
      description: "A forma do conteúdo: no círculo, o selo vai para cima da borda.",
      table: { defaultValue: { summary: "rectangular" } },
    },
    offset: { control: "number", description: "Ajuste fino da posição, em px." },
    pulse: {
      control: "boolean",
      description: "Uma onda sai do selo, em laço.",
      table: { defaultValue: { summary: "false" } },
    },
    label: {
      control: "object",
      description: "O que o leitor de tela lê: texto ou as formas do plural da contagem.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Selo sobre o canto de um ícone, botão ou avatar: contagem ou ponto de novidade.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3")).toBeVisible();
  },
});

export const Variantes = meta.story({
  parameters: { docs: { description: { story: "Tons, estilos, tamanhos e o ponto." } } },
  render: () => (
    <div className="flex flex-col gap-8">
      {(["flat", "tonal", "outlined"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-8">
          {(["primary", "neutral", "success", "warning", "danger", "info"] as const).map(
            (color) => (
              <Badge key={color} content={12} color={color} variant={variant}>
                <Button
                  size="icon"
                  variant="outlined"
                  color="neutral"
                  aria-label={`Caixa ${color}`}
                >
                  <MailIcon aria-hidden />
                </Button>
              </Badge>
            ),
          )}
        </div>
      ))}
      <div className="flex items-center gap-8">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Badge key={size} content={7} size={size}>
            <Button size="icon" variant="outlined" color="neutral" aria-label={`Sino ${size}`}>
              <BellIcon aria-hidden />
            </Button>
          </Badge>
        ))}
        {(["sm", "md", "lg"] as const).map((size) => (
          <Badge key={size} dot size={size} label="Há novidades">
            <Button size="icon" variant="outlined" color="neutral" aria-label={`Ponto ${size}`}>
              <BellIcon aria-hidden />
            </Button>
          </Badge>
        ))}
      </div>
    </div>
  ),
});

export const TetoEZero = meta.story({
  name: "Teto e zero",
  parameters: {
    docs: {
      description: {
        story:
          "Acima do `max`, o selo mostra o teto com `+`; no zero, some (salvo `showZero`). O `label` lê a contagem exata.",
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-8">
      <Badge content={1200} label={{ one: "# notificação", other: "# notificações" }}>
        {bell}
      </Badge>
      <Badge content={1200} max={999}>
        {bell}
      </Badge>
      <Badge content={0}>{bell}</Badge>
      <Badge content={0} showZero color="neutral">
        {bell}
      </Badge>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("99+")).toBeVisible();
    // O leitor de tela ouve a contagem exata, com a unidade.
    await expect(canvas.getByText("1.200 notificações")).toBeInTheDocument();
    // O zero escondido segue no DOM (encolhido, fora da leitura); o do `showZero` aparece.
    const zeros = canvas.getAllByText("0");
    await expect(zeros).toHaveLength(2);
    await expect(zeros[0]?.closest('[data-slot="badge-indicator"]')).toHaveAttribute(
      "data-invisible",
    );
    await expect(zeros[1]).toBeVisible();
  },
});

export const NoAvatar = meta.story({
  name: "No avatar",
  parameters: {
    docs: {
      description: {
        story: '`overlap="circular"` leva o selo para cima da borda do círculo, nos quatro cantos.',
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-8">
      <Badge dot color="success" size="lg" placement="bottom-end" overlap="circular" label="Online">
        <Avatar name="Marina Duarte" size="lg" />
      </Badge>
      <Badge content={4} overlap="circular">
        <Avatar name="Rafael Lima" size="lg" />
      </Badge>
      <Badge content={4} placement="top-start" overlap="circular" color="neutral">
        <Avatar name="Ana Paula Ferreira" size="lg" />
      </Badge>
      <Badge content={4}>
        <Avatar name="Loja Centro" size="lg" rounded="md" />
      </Badge>
    </div>
  ),
});

export const Pulso = meta.story({
  parameters: {
    docs: { description: { story: "`pulse` chama atenção; parado no movimento reduzido." } },
  },
  render: () => (
    <div className="flex items-center gap-8">
      <Badge dot pulse color="danger" label="Pedido urgente na fila">
        {bell}
      </Badge>
      <Badge content={2} pulse>
        <Button variant="outlined" color="neutral" prependIcon={<ShoppingCartIcon aria-hidden />}>
          Carrinho
        </Button>
      </Badge>
    </div>
  ),
});

export const EmLinha = meta.story({
  name: "Em linha",
  parameters: {
    docs: { description: { story: "Sem `children`, o selo entra no fluxo do texto." } },
  },
  render: () => (
    <div className="flex flex-col gap-3 text-body">
      <span className="flex items-center gap-2">
        Pedidos a separar <Badge content={12} color="neutral" />
      </span>
      <span className="flex items-center gap-2">
        Relatório de estoque <Badge content="novo" color="success" variant="tonal" />
      </span>
      <span className="flex items-center gap-2">
        Devoluções <Badge content={0} />
      </span>
    </div>
  ),
});

export const Celular = meta.story({
  parameters: {
    docs: { description: { story: "Na largura do celular, o selo não estoura a barra." } },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card p-2">
      <span className="text-title">Loja Centro</span>
      <div className="flex items-center gap-2">
        <Badge content={128} label={{ one: "# mensagem", other: "# mensagens" }}>
          <Button size="icon" variant="text" color="neutral" aria-label="Mensagens">
            <MailIcon aria-hidden />
          </Button>
        </Badge>
        <Badge content={3} label={{ one: "# notificação", other: "# notificações" }}>
          <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
            <BellIcon aria-hidden />
          </Button>
        </Badge>
      </div>
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: { story: "`classNames` na casa do selo (o anel) e no selo (a forma)." },
    },
  },
  render: () => (
    <Badge
      content="novo"
      color="success"
      classNames={{ indicator: "ring-4", content: "rounded-md px-2 uppercase" }}
    >
      <Button variant="outlined" color="neutral">
        Relatórios
      </Button>
    </Badge>
  ),
});
