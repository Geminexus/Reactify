import { PackageOpenIcon, TruckIcon } from "lucide-react";
import { expect, waitFor } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Card, type CardVariant } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";

const variants: CardVariant[] = ["outlined", "flat", "tonal", "plain"];

const summary = (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
    <dt className="text-muted-foreground">Depósito</dt>
    <dd>Centro de distribuição Sul</dd>
    <dt className="text-muted-foreground">Em estoque</dt>
    <dd className="tabular-nums">1.248 unidades</dd>
    <dt className="text-muted-foreground">Valor</dt>
    <dd className="tabular-nums">R$ 86.420,00</dd>
  </dl>
);

const stockActions = (
  <>
    <Button variant="text">Ver movimentações</Button>
    <Button variant="flat" color="primary">
      Repor estoque
    </Button>
  </>
);

// As ilustrações dos produtos são da própria bancada (`public/products/`), sem rede.
const notebook = {
  name: "Caderno pautado A5",
  alt: "Caderno de capa verde e lápis",
  file: "caderno",
};
const lamp = {
  name: "Luminária de mesa articulada",
  alt: "Luminária de mesa com cúpula amarela",
  file: "luminaria",
};

const media = (product: { alt: string; file: string }) => (
  <img
    src={`products/${product.file}.svg`}
    alt={product.alt}
    className="aspect-video object-cover"
  />
);

const meta = preview.meta({
  title: "Conteúdo/Card",
  component: Card,
  args: {
    variant: "outlined",
    density: "default",
    loading: false,
    title: "Estoque de canecas",
    subtitle: "Atualizado há 2 horas",
    children: summary,
    actions: stockActions,
  },
  argTypes: {
    breakpointsOf: {
      control: "inline-radio",
      options: ["screen", "container"],
      description:
        "De onde vêm os breakpoints do conteúdo. `container` faz o cartão ser contêiner (`@kit-md:`); use só quando a largura dele vem do pai.",
      table: { defaultValue: { summary: "screen" } },
    },
    hide: {
      control: "object",
      description: 'Esconde o cartão por breakpoint, só por CSS (`"mobile"`, `"md"`).',
    },
    variant: {
      control: "inline-radio",
      options: variants,
      description: "Superfície: `outlined`, `flat`, `tonal` ou `plain` (sem superfície).",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Espaçamento interno (escala de bloco).",
      table: { defaultValue: { summary: "default" } },
    },
    title: { control: "text", description: "Título do cartão." },
    subtitle: { control: "text", description: "Linha de apoio sob o título." },
    actions: { control: false, description: "Ações no rodapé, alinhadas ao fim." },
    children: { control: false, description: "Conteúdo." },
    headingLevel: {
      control: "inline-radio",
      options: [undefined, 2, 3, 4],
      description: "Nível do heading do título; com ele, a raiz vira `<section>` nomeada.",
    },
    headerActions: { control: false, description: "Ações alinhadas ao título, no cabeçalho." },
    media: { control: false, description: "Mídia de ponta a ponta acima do cabeçalho." },
    href: {
      control: "text",
      description: "Destino do cartão inteiro: o link fica no título e se estica. Exige `title`.",
    },
    loading: {
      control: "boolean",
      description: "Barra indeterminada no topo e `aria-busy` na raiz.",
      table: { defaultValue: { summary: "false" } },
    },
    prependIcon: { control: false, description: "Ícone à frente do título (`ReactNode`)." },
    className: { control: false, description: "Classes da raiz." },
    classNames: {
      control: "object",
      description: "Classes por parte (`cardParts`).",
    },
  },
  parameters: {
    docs: {
      description: {
        component: "Superfície de quadro, com áreas de mídia, título, conteúdo e ações.",
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});

export const Variantes = meta.story({
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
        {variants.map((variant) => (
          <Card key={variant} {...args} variant={variant} title={variant} />
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
        {(["compact", "default", "comfortable"] as const).map((density) => (
          <Card key={density} {...args} density={density} title={density} />
        ))}
      </div>
    </div>
  ),
});

export const TextoLongo = meta.story({
  name: "Texto longo",
  args: {
    title:
      "Inventário trimestral do centro de distribuição Sul com conferência de lotes vencidos e avariados",
    subtitle:
      "Responsável: equipe de logística reversa · código INV-2026-Q4-SUL-CONFERENCIA-COMPLETA",
    children: (
      <p className="max-w-[70ch] text-ui text-pretty">
        A contagem cobre os 14 corredores do depósito, incluindo a área de quarentena. Os lotes com
        validade abaixo de 30 dias saem para a lista de promoção; os avariados seguem para a
        devolução ao fornecedor.
      </p>
    ),
    actions: (
      <>
        <Button variant="text">Baixar planilha de contagem</Button>
        <Button variant="outlined" color="neutral">
          Atribuir corredores
        </Button>
        <Button variant="flat" color="primary">
          Iniciar inventário
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-md">
      <Card {...args} />
    </div>
  ),
});

export const Vazio = meta.story({
  args: {
    title: "Entregas de hoje",
    subtitle: undefined,
    children: (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <PackageOpenIcon aria-hidden className="size-8 text-muted-foreground" />
        <span className="text-ui text-foreground">Nenhuma entrega agendada para hoje.</span>
      </div>
    ),
    actions: (
      <Button variant="outlined" color="neutral">
        Agendar entrega
      </Button>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
});

export const Carregando = meta.story({
  args: {
    loading: true,
    title: "Entregas de hoje",
    subtitle: "Atualizado às 14:20",
    prependIcon: <TruckIcon aria-hidden />,
    children: (
      <div className="flex flex-col gap-1">
        <span className="text-display tabular-nums">42</span>
        <span className="text-meta text-muted-foreground">12 em rota, 3 com atraso</span>
      </div>
    ),
    actions: undefined,
  },
  render: (args) => (
    <div className="w-80 max-w-full">
      <Card {...args} />
    </div>
  ),
});

export const MidiaCompacta = meta.story({
  name: "Mídia compacta",
  parameters: {
    docs: {
      description: {
        story: "Com `compact`, a mídia segue o padding menor e continua de ponta a ponta.",
      },
    },
  },
  args: {
    density: "compact",
    title: notebook.name,
    subtitle: "87 em estoque",
    children: undefined,
  },
  render: (args) => (
    <div className="w-full max-w-72">
      <Card {...args} media={media(notebook)} />
    </div>
  ),
  play: async ({ canvas }) => {
    const image = await canvas.findByRole("img", { name: notebook.alt });
    const card = image.closest<HTMLElement>("[data-slot=card]");
    if (!card) throw new Error("A imagem não está dentro de um cartão.");
    // A mídia encosta na borda interna (dentro do fio de 1px), dos dois lados e no topo.
    const frame = card.getBoundingClientRect();
    const border = parseFloat(getComputedStyle(card).borderLeftWidth);
    const box = image.getBoundingClientRect();
    await expect(Math.round(box.left - frame.left)).toBe(border);
    await expect(Math.round(frame.right - box.right)).toBe(border);
    await expect(Math.round(box.top - frame.top)).toBe(border);
  },
});

export const Clicavel = meta.story({
  name: "Clicável",
  parameters: {
    docs: {
      description: {
        story: "O link do título cobre o cartão; os chips e o botão ficam acima dele.",
      },
    },
  },
  args: {
    title: lamp.name,
    subtitle: "12 em estoque",
    href: "#produto-luminaria",
    children: undefined,
    headerActions: <Chip href="#categoria-iluminacao">Iluminação</Chip>,
    actions: (
      <>
        <span className="mr-auto text-title tabular-nums">R$ 189,00</span>
        <Chip href="#comparar-luminaria">Comparar</Chip>
        <Button variant="flat" color="primary">
          Adicionar
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} media={media(lamp)} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: lamp.name });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    // O anel de foco fica no cartão inteiro, não só no título.
    const card = link.closest<HTMLElement>("[data-slot=card]");
    await waitFor(() => expect(card && getComputedStyle(card).outlineStyle).toBe("solid"));
    // Os chips do cabeçalho e do rodapé (sem posição própria) e o botão do
    // rodapé seguem clicáveis por cima do link esticado.
    const controls = [
      canvas.getByRole("link", { name: "Iluminação" }),
      canvas.getByRole("link", { name: "Comparar" }),
      canvas.getByRole("button", { name: "Adicionar" }),
    ];
    for (const control of controls) {
      const box = control.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      await expect(control.contains(hit), `${control.textContent} acima do link`).toBe(true);
    }
    // O resto do cartão é o link: o clique no centro da mídia e no do
    // subtítulo cai nele.
    const areas = [canvas.getByRole("img", { name: lamp.alt }), canvas.getByText("12 em estoque")];
    for (const area of areas) {
      const box = area.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      await expect(link.contains(hit), `${area.tagName} cai no link`).toBe(true);
    }
  },
});

export const PlainClicavel = meta.story({
  name: "Plano clicável",
  parameters: {
    docs: {
      description: { story: "Sem superfície, o foco desenha o anel com o raio do quadro." },
    },
  },
  args: {
    variant: "plain",
    href: "#entregas-de-hoje",
    title: "Entregas de hoje",
    subtitle: "12 em rota, 3 com atraso · atualizado às 14:20",
    children: undefined,
    actions: undefined,
  },
  render: (args) => (
    <div className="w-full max-w-96">
      <Card {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Entregas de hoje" });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    const card = link.closest<HTMLElement>("[data-slot=card]");
    if (!card) throw new Error("O link não está dentro de um cartão.");
    // O anel é o do `focus-outline` (sólido, afastado 2px) e segue o raio do
    // kit. O `waitFor` espera o estilo do `:has(:focus-visible)` assentar.
    const style = getComputedStyle(card);
    await waitFor(() => expect(style.outlineOffset).toBe("2px"));
    await expect(style.outlineStyle).toBe("solid");
    await expect(style.outlineWidth).toBe("2px");
    await expect(style.borderTopLeftRadius).not.toBe("0px");
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: { layout: "padded" },
  args: { headerActions: <Button variant="text">Exportar</Button> },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em `title`, `headerActions` e `actions`, somadas às do kit.",
      },
    },
  },
  args: {
    title: "Fatura 2026-11-0457 · Distribuidora Horizonte de Materiais de Construção Ltda.",
    subtitle: "Vence em 15 de dezembro · 3 parcelas",
    headerActions: (
      <Button variant="outlined" color="neutral">
        Imprimir
      </Button>
    ),
    classNames: {
      title: "line-clamp-2 tabular-nums",
      headerActions: "rounded-md bg-secondary p-1",
      actions: "border-t border-border pt-4",
    },
  },
  render: (args) => (
    <div className="w-full max-w-md">
      <Card {...args} />
    </div>
  ),
});
