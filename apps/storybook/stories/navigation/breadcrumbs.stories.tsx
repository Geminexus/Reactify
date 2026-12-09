import { FileTextIcon, HomeIcon, PackageIcon, TruckIcon } from "lucide-react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

import { Breadcrumbs } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import preview from "../../.storybook/preview";

const catalogTrail = [
  { label: "Catálogo", href: "#catalogo" },
  { label: "Eletrônicos", href: "#catalogo/eletronicos" },
  { label: "Áudio", href: "#catalogo/eletronicos/audio" },
  { label: "Fones de ouvido", href: "#catalogo/eletronicos/audio/fones" },
  { label: "Sem fio", href: "#catalogo/eletronicos/audio/fones/sem-fio" },
  { label: "Intra-auriculares", href: "#catalogo/eletronicos/audio/fones/sem-fio/intra" },
  { label: "Fone X200 preto" },
];

const longTrail = [
  { label: "Início", href: "#inicio" },
  { label: "Projetos", href: "#projetos" },
  { label: "Reforma e ampliação da loja do centro histórico", href: "#projetos/12" },
  { label: "Documentos", href: "#projetos/12/documentos" },
  { label: "Contratos com fornecedores", href: "#projetos/12/documentos/contratos" },
  { label: "Contrato de fornecimento de mobiliário sob medida com cláusula de reajuste anual" },
];

const meta = preview.meta({
  title: "Navegação/Breadcrumbs",
  component: Breadcrumbs,
  args: {
    items: [
      { label: "Clientes", href: "#clientes" },
      { label: "Mercado Central", href: "#clientes/1" },
      { label: "Pedido PED-1042" },
    ],
  },
  argTypes: {
    items: {
      control: "object",
      description: "Itens com `label`, `href` pronto e `icon` opcional; o último é a página atual.",
    },
    maxItems: {
      control: { type: "number", min: 2 },
      description:
        "Máximo de níveis à vista (mínimo 2). Passando disso, o meio vira o botão `…` com um menu de links.",
    },
    className: { control: false, description: "Classes da raiz (o `nav`)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `list`, `item`, `link`, `current`, `separator`, `icon` e `ellipsis` (`breadcrumbsParts`). Ver a story Customizado.",
    },
    slots: {
      control: false,
      description:
        "`separator`: nó ou função `({ index }, renderDefault)`. Ver a story Separador próprio.",
    },
  },
  parameters: {
    // A trilha fica no topo da página, na largura do conteúdo: o quadro
    // centralizado encolheria até o texto inteiro da página atual.
    layout: "padded",
    docs: {
      description: {
        component:
          "Trilha até a página atual, a partir de links prontos; o meio recolhe num menu com `maxItems`.",
      },
    },
  },
});

export const Playground = meta.story();

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    items: [
      { label: "Fornecedores", href: "#fornecedores" },
      {
        label: "Distribuidora de notas fiscais eletrônicas de fornecedores internacionais",
        href: "#a",
      },
      { label: "Fatura de segunda-feira com revisão manual das divergências encontradas" },
    ],
  },
});

export const TrilhaComNivelSemLink = meta.story({
  name: "Trilha com nível sem link",
  parameters: {
    docs: {
      description: {
        story: "Nível do meio sem `href` vira texto; só o último leva `aria-current`.",
      },
    },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    items: [
      { label: "Estoque", href: "#estoque" },
      { label: "Depósito Norte" },
      { label: "Prateleira B-12", href: "#prateleira" },
      { label: "Caixa 0458" },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: "Depósito Norte" })).toBeNull();
    await expect(canvas.getByText("Caixa 0458")).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("Depósito Norte")).not.toHaveAttribute("aria-current");
    // O último nível, curto, cabe inteiro na linha: nada cortado.
    const current = canvas.getByText("Caixa 0458");
    await expect(current.scrollWidth).toBeLessThanOrEqual(current.clientWidth);
  },
});

export const TrilhaLongaRecolhida = meta.story({
  name: "Trilha longa recolhida",
  parameters: {
    docs: {
      description: {
        story: "Sete níveis com `maxItems={4}`: o `…` abre os do meio, e o Esc devolve o foco.",
      },
    },
  },
  args: { maxItems: 4, items: catalogTrail },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Eletrônicos")).not.toBeInTheDocument();
    // O botão `…` tem ao menos 24px de lado (alvo mínimo).
    const box = canvas
      .getByRole("button", { name: "Mostrar 3 níveis ocultos" })
      .getBoundingClientRect();
    await expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar 3 níveis ocultos" }));
    const menu = within(await screen.findByRole("menu"));
    await expect(menu.getAllByRole("menuitem")).toHaveLength(3);
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Mostrar 3 níveis ocultos" })).toHaveFocus(),
    );
  },
});

export const Variantes = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        {...args}
        aria-label="Trilha com ícones"
        items={[
          { label: "Início", href: "#inicio", icon: <HomeIcon /> },
          { label: "Estoque", href: "#estoque", icon: <PackageIcon /> },
          { label: "Entregas", href: "#estoque/entregas", icon: <TruckIcon /> },
          { label: "Entrega ENT-3107", icon: <FileTextIcon /> },
        ]}
      />
      <Breadcrumbs
        {...args}
        aria-label="Trilha com separador próprio"
        slots={{ separator: <span aria-hidden>/</span> }}
      />
    </div>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em seis partes e `className` na raiz.",
      },
    },
  },
  args: {
    maxItems: 4,
    items: catalogTrail.map((item, index) =>
      index === 0 ? { ...item, icon: <HomeIcon /> } : item,
    ),
    className: "rounded-md border border-border px-3 py-2",
    classNames: {
      list: "tracking-wide",
      link: "underline underline-offset-4",
      current: "font-semibold",
      separator: "opacity-50",
      icon: "text-primary",
      ellipsis: "rounded-full bg-muted px-1",
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: longTrail },
  // A trilha quebra em linhas, e nenhuma linha começa com o separador, em
  // qualquer largura (de 120 a 390px, de 2 em 2).
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector("ol");
    if (!list) throw new Error("Lista da trilha não encontrada.");
    const separators = [...canvasElement.querySelectorAll("[data-slot=breadcrumbs-separator]")];
    await expect(separators.length).toBeGreaterThan(0);
    const startsLine = [];
    for (let width = 120; width <= 390; width += 2) {
      list.style.width = `${width}px`;
      const lineStart = list.getBoundingClientRect().left + 1;
      if (separators.some((item) => item.getBoundingClientRect().left < lineStart)) {
        startsLine.push(width);
      }
    }
    list.style.width = "";
    await expect(startsLine).toEqual([]);
  },
});
