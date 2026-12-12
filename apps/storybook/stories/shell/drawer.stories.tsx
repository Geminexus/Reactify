import { useState, type ReactNode } from "react";
import {
  ClipboardListIcon,
  FileTextIcon,
  PackageIcon,
  ShoppingCartIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Drawer, type DrawerRenderState } from "@geminexus/reactify/components/shell/drawer/drawer";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import preview from "../../.storybook/preview";

const nav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "#pedidos", badge: 3 },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "#clientes" },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas" },
    ],
  },
  {
    id: "operations",
    label: "Operação",
    items: [
      {
        id: "catalog",
        label: "Cadastros",
        icon: <PackageIcon />,
        children: [
          { id: "products", label: "Produtos", href: "#produtos" },
          { id: "stock", label: "Estoque", href: "#estoque" },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "prices",
            label: "Preços",
            children: [
              { id: "price-lists", label: "Tabelas de preço", href: "#tabelas-de-preco" },
              { id: "promotions", label: "Promoções", href: "#promocoes" },
            ],
          },
        ],
      },
      {
        id: "deliveries",
        label: "Entregas",
        icon: <TruckIcon />,
        badge: 2,
        children: [
          { id: "on-route", label: "Em rota", href: "#em-rota" },
          { id: "late", label: "Atrasadas", href: "#atrasadas", badge: 2 },
          {
            id: "carriers",
            label: "Transportadoras",
            children: [
              { id: "contracts", label: "Contratos", href: "#contratos" },
              { id: "freight", label: "Tabela de frete", href: "#frete" },
            ],
          },
        ],
      },
      { id: "tasks", label: "Tarefas", icon: <ClipboardListIcon />, href: "#tarefas" },
    ],
  },
];

function Logo() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold">
      <StoreIcon aria-hidden className="size-5 shrink-0" />
      Loja Centro
    </span>
  );
}

function User() {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-meta font-semibold"
      >
        AS
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-ui">Ana Souza</span>
        <span className="truncate text-meta text-muted-foreground">ana@lojacentro.com</span>
      </span>
    </span>
  );
}

// Recolhido, só o ícone da marca; expandido, o nome da loja.
function railHeader({ collapsed }: DrawerRenderState) {
  return collapsed ? (
    <StoreIcon data-testid="brand" aria-hidden className="size-5 shrink-0" />
  ) : (
    <Logo />
  );
}

// Recolhido, só o avatar de 32px; expandido, o nome e o cargo.
function railFooter({ collapsed }: DrawerRenderState) {
  const avatar = (
    <span
      data-testid="avatar"
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-meta font-semibold text-primary-outline"
    >
      AS
    </span>
  );
  if (collapsed) return avatar;
  return (
    <span className="flex min-w-0 items-center gap-2">
      {avatar}
      <span className="truncate text-ui">Ana Souza · Gerente</span>
    </span>
  );
}

// Conteúdo ao lado da drawer, para ver o que ela empurra e o que ela cobre.
function PageBeside({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[560px] border border-border">
      {children}
      <div data-testid="conteudo" className="flex min-w-0 flex-1 flex-col gap-3 p-6">
        <h2 className="text-title">Pedidos</h2>
        <p className="text-body text-muted-foreground">
          32 pedidos abertos, 3 aguardando aprovação.
        </p>
        <div>
          <Button>Novo pedido</Button>
        </div>
      </div>
    </div>
  );
}

const meta = preview.meta({
  title: "Cascas/Drawer",
  component: Drawer,
  args: { nav, activeId: "orders", header: <Logo />, footer: <User /> },
  argTypes: {
    location: {
      control: "inline-radio",
      options: ["start", "end"],
      description: "Lado da tela. Só a `start` segue o `AppShell` no celular.",
      table: { defaultValue: { summary: "start" } },
    },
    mode: {
      control: "inline-radio",
      options: ["permanent", "rail", "temporary"],
      description:
        "`permanent` fica na tela; `rail` recolhe para os ícones e expande no hover, no foco e no botão; `temporary` abre por cima. Aceita um valor por breakpoint, como `{ base: 'rail', xl: 'permanent' }`.",
      table: { defaultValue: { summary: "permanent" } },
    },
    background: {
      control: false,
      description:
        "Fundo atrás do painel inteiro (permanente e temporária), parado enquanto o conteúdo rola (parte `background`).",
    },
    backdrop: {
      control: "inline-radio",
      options: ["screen", "content", "none"],
      description:
        "Temporária: o fundo. `screen` cobre a tela toda; `content`, só o conteúdo (a `start` permanente do `AppShell` fica nítida e clicável por cima); `none`, nenhum (e a drawer não é modal).",
      table: { defaultValue: { summary: "screen" } },
    },
    submenu: {
      control: "inline-radio",
      options: ["accordion", "flyout"],
      description: "Como o grupo abre os filhos: painel embaixo ou menu ao lado.",
      table: { defaultValue: { summary: "accordion" } },
    },
    open: {
      control: "boolean",
      description: "Temporária: aberta. Rail: expansão fixa (empurra o conteúdo).",
    },
    label: {
      control: "text",
      description: "Nome da navegação e título da temporária.",
      table: { defaultValue: { summary: "Navegação principal" } },
    },
    nav: { control: false, description: "A config da navegação (`NavConfig`)." },
    expandOnHover: {
      control: "boolean",
      description: "Rail: se o hover expande o painel. Com `false`, só o foco e o botão expandem.",
      table: { defaultValue: { summary: "true" } },
    },
    header: {
      control: false,
      description:
        "Topo (a logo), num `div`. Função: recebe `{ collapsed }` para trocar o conteúdo no rail recolhido.",
    },
    footer: {
      control: false,
      description: "Rodapé (o usuário). Função: recebe `{ collapsed }`, como o `header`.",
    },
    className: { control: false, description: "Classes extras da raiz." },
    classNames: {
      control: false,
      description:
        "Classes das partes: `header`, `content`, `footer`, `railToggle` e as da lista (`nav`, `sectionLabel`, `item`, `submenu`).",
    },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Painel lateral do shell (`permanent`, `rail` ou `temporary`), com `header`, a `nav` ou `children`, e `footer`.",
      },
    },
  },
});

const beside = [
  (Story: () => ReactNode) => (
    <PageBeside>
      <Story />
    </PageBeside>
  ),
];

const rect = (element: Element) => element.getBoundingClientRect();
const remToPx = (rem: number) =>
  rem * parseFloat(getComputedStyle(document.documentElement).fontSize);

export const PermanenteComLogoEUsuario = meta.story({
  name: "Permanente com logo e usuário",
  decorators: beside,
  // A drawer mede 16rem e o conteúdo começa depois dela.
  play: async ({ canvas }) => {
    const drawer = canvas.getByRole("complementary");
    await expect(rect(drawer).width).toBeCloseTo(remToPx(16), 0);
    await expect(rect(canvas.getByTestId("conteudo")).left).toBeGreaterThanOrEqual(
      rect(drawer).right,
    );
  },
});

export const Rail = meta.story({
  name: "Rail",
  decorators: beside,
  args: { mode: "rail", submenu: "flyout", header: railHeader, footer: railFooter },
  parameters: {
    docs: {
      description: {
        story:
          "Recolhido, só os ícones; hover ou foco dentro expandem por cima do conteúdo, e sair recolhe.",
      },
    },
  },
  // Recolhido, a marca e o avatar ficam no centro da faixa. O foco num item
  // expande o painel por cima (a faixa e o conteúdo não se movem); o Tab para
  // fora recolhe.
  play: async ({ canvas }) => {
    const drawer = canvas.getByRole("complementary");
    const panel = drawer.firstElementChild as HTMLElement;
    const content = canvas.getByTestId("conteudo");
    const contentLeft = rect(content).left;
    await expect(rect(drawer).width).toBeCloseTo(remToPx(3.5), 0);

    const railCenter = rect(drawer).left + rect(drawer).width / 2;
    for (const id of ["brand", "avatar"]) {
      const box = rect(canvas.getByTestId(id));
      await expect(Math.abs(box.left + box.width / 2 - railCenter)).toBeLessThanOrEqual(1);
    }
    const headerRow = canvas.getByTestId("brand").parentElement as HTMLElement;
    await expect(headerRow.scrollWidth).toBeLessThanOrEqual(headerRow.clientWidth);

    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: /^Pedidos/ })).toHaveFocus();
    await waitFor(() => expect(rect(panel).width).toBeCloseTo(remToPx(16), 0));
    await expect(canvas.getByText("Clientes")).toBeVisible();
    await expect(rect(drawer).width).toBeCloseTo(remToPx(3.5), 0);
    await expect(rect(content).left).toBe(contentLeft);

    await userEvent.tab({ shift: true });
    await waitFor(() => expect(rect(panel).width).toBeCloseTo(remToPx(3.5), 0));
    await expect(canvas.queryByText("Clientes")).not.toBeInTheDocument();
  },
});

export const RailComFlyout = meta.story({
  name: "Rail com flyout",
  decorators: beside,
  args: { mode: "rail", submenu: "flyout" },
  parameters: {
    docs: {
      description: {
        story:
          "O submenu abre ao lado no hover, também no terceiro nível; com o ponteiro nele o rail segue aberto, e sair de tudo recolhe.",
      },
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const panel = canvas.getByRole("complementary").firstElementChild as HTMLElement;
    const group = canvas.getByRole("button", { name: /^Entregas/ });
    await userEvent.hover(group);
    await waitFor(() => expect(rect(panel).width).toBeCloseTo(remToPx(16), 0));

    const menu = await page.findByRole("menu");
    const late = await within(menu).findByRole("menuitem", { name: /Atrasadas/ });
    await userEvent.hover(late);
    await expect(rect(panel).width).toBeCloseTo(remToPx(16), 0);

    // Sai do flyout para o conteúdo: o submenu fecha e o rail recolhe.
    await userEvent.unhover(late);
    await userEvent.hover(canvas.getByTestId("conteudo"));
    await waitFor(() => expect(page.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(rect(panel).width).toBeCloseTo(remToPx(3.5), 0));

    // Com o terceiro nível aberto, sair dos dois menus fecha a árvore inteira
    // e o rail recolhe do mesmo jeito.
    await userEvent.hover(canvas.getByRole("button", { name: /^Entregas/ }));
    const carriers = await within(await page.findByRole("menu")).findByRole("menuitem", {
      name: "Transportadoras",
    });
    await userEvent.hover(carriers);
    await waitFor(() => expect(page.getAllByRole("menu")).toHaveLength(2));
    const contracts = within(page.getAllByRole("menu")[1]).getByRole("menuitem", {
      name: "Contratos",
    });
    await userEvent.hover(contracts);
    await userEvent.unhover(contracts);
    await userEvent.hover(canvas.getByTestId("conteudo"));
    await waitFor(() => expect(page.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(rect(panel).width).toBeCloseTo(remToPx(3.5), 0));
  },
});

export const RailComAPaginaNumGrupo = meta.story({
  name: "Rail com a página num grupo",
  decorators: beside,
  args: { mode: "rail", submenu: "flyout", activeId: "contracts" },
  parameters: {
    docs: {
      description: {
        story:
          "A página aberta está no terceiro nível (Entregas › Transportadoras › Contratos): recolhido, o ícone do grupo ganha o fundo do item ativo, e o flyout marca o caminho.",
      },
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const transparent = "rgba(0, 0, 0, 0)";
    const background = (element: Element) => getComputedStyle(element).backgroundColor;
    const group = canvas.getByRole("button", { name: /^Entregas/ });
    const other = canvas.getByRole("button", { name: /^Cadastros/ });
    // Recolhido, sem rótulo: o grupo do caminho se distingue pelo fundo.
    await expect(background(group)).not.toBe(transparent);
    await expect(background(other)).toBe(transparent);

    // No flyout, o subgrupo do caminho e a página aberta também têm fundo.
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(group);
    const menu = await page.findByRole("menu");
    const carriers = within(menu).getByRole("menuitem", { name: "Transportadoras" });
    await expect(background(carriers)).not.toBe(transparent);
    await userEvent.keyboard("{Escape}");
  },
});

export const RailFixado = meta.story({
  name: "Rail fixado",
  decorators: beside,
  args: { mode: "rail" },
  parameters: {
    docs: {
      description: {
        story:
          'O botão "Fixar menu" (vira "Soltar menu" depois de fixado) fixa a expansão: a drawer cresce e empurra o conteúdo.',
      },
    },
  },
  play: async ({ canvas }) => {
    const drawer = canvas.getByRole("complementary");
    const content = canvas.getByTestId("conteudo");
    await userEvent.click(canvas.getByRole("button", { name: "Fixar menu" }));

    await expect(canvas.getByRole("button", { name: "Soltar menu" })).toHaveAttribute(
      "data-pinned",
    );
    await waitFor(() => expect(rect(drawer).width).toBeCloseTo(remToPx(16), 0));
    await expect(rect(content).left).toBeGreaterThanOrEqual(rect(drawer).right);
  },
});

export const RailComAcordeao = meta.story({
  name: "Rail com acordeão",
  decorators: beside,
  args: { mode: "rail", activeId: "stock" },
  parameters: {
    docs: {
      description: {
        story:
          "O foco que chega num grupo continua nele quando o rail expande, mesmo com o grupo ativo já aberto.",
      },
    },
  },
  // Com "Cadastros" (ativo) aberto acima, o foco em "Entregas" não pula para
  // um filho de "Cadastros" ao expandir.
  play: async ({ canvas }) => {
    const panel = canvas.getByRole("complementary").firstElementChild as HTMLElement;
    canvas.getByRole("button", { name: /^Entregas/ }).focus();

    await waitFor(() => expect(rect(panel).width).toBeCloseTo(remToPx(16), 0));
    await expect(canvas.getByRole("link", { name: "Estoque" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: /^Entregas/ })).toHaveFocus();
  },
});

export const Rolagem = meta.story({
  name: "Rolagem",
  args: { mode: "permanent", activeId: "orders" },
  render: (args) => (
    <div className="flex h-[460px] border border-border">
      <Drawer {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Abrir grupos passa a lista da altura: a barra fina aparece no espaço já reservado, sem mover os itens.",
      },
    },
  },
  // A largura dos itens é a mesma antes e depois de a lista passar da altura.
  // O Chromium sem janela dos testes esconde as barras (largura 0): a calha
  // reservada (`scrollbar-gutter: stable`) é o que garante o mesmo no
  // navegador com barra clássica.
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: /^Pedidos/ });
    const content = link.closest("nav")?.parentElement as HTMLElement;
    await expect(getComputedStyle(content).scrollbarGutter).toBe("stable");
    const before = rect(link).width;
    await expect(content.scrollHeight).toBeLessThanOrEqual(content.clientHeight);

    await userEvent.click(canvas.getByRole("button", { name: /^Cadastros/ }));
    await userEvent.click(canvas.getByRole("button", { name: /^Entregas/ }));
    await userEvent.click(canvas.getByRole("button", { name: /^Transportadoras/ }));
    await waitFor(() => expect(content.scrollHeight).toBeGreaterThan(content.clientHeight));
    await expect(rect(link).width).toBe(before);
  },
});

const longLabel = "Conciliação de faturas de fornecedores internacionais";
const longNav: NavConfig = [
  {
    id: "finance",
    label: "Financeiro",
    items: [
      { id: "reconcile", label: longLabel, icon: <FileTextIcon />, href: "#conciliar", badge: 4 },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas" },
    ],
  },
];

export const RotuloLongo = meta.story({
  name: "Rótulo longo",
  args: { nav: longNav, activeId: "invoices" },
  render: (args) => (
    <div className="flex h-[420px] gap-6 border border-border">
      <Drawer {...args} label="Menu permanente" mode="permanent" />
      <Drawer {...args} label="Menu rail" mode="rail" open />
    </div>
  ),
  // Permanente: o rótulo quebra em linhas e aparece inteiro. Rail expandido
  // (o painel herda `nowrap`): uma linha com reticência. Nos dois, nada vaza
  // do item por cima da contagem.
  play: async ({ canvas }) => {
    for (const name of ["Menu permanente", "Menu rail"]) {
      const nav = within(canvas.getByRole("navigation", { name }));
      const item = nav.getByRole("link", { name: new RegExp(`^${longLabel}`) });
      await waitFor(() => expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth));
      const label = within(item).getByText(longLabel);
      if (name === "Menu permanente") {
        await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
      } else {
        await expect(getComputedStyle(label).textOverflow).toBe("ellipsis");
      }
    }
  },
});

// Seções sem título (uma por área do app) seguidas de uma com título.
const untitledSectionsNav: NavConfig = [
  {
    id: "start",
    items: [
      { id: "home", label: "Início", icon: <StoreIcon />, href: "#inicio" },
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "#pedidos" },
    ],
  },
  {
    id: "customers",
    items: [{ id: "customers", label: "Clientes", icon: <UsersIcon />, href: "#clientes" }],
  },
  {
    id: "invoices",
    items: [{ id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas" }],
  },
  {
    id: "operation",
    label: "Operação",
    items: [{ id: "stock", label: "Estoque", icon: <PackageIcon />, href: "#estoque" }],
  },
];

export const SecoesSemTitulo = meta.story({
  name: "Seções sem título",
  args: { nav: untitledSectionsNav, activeId: "orders", mode: "permanent" },
  // Sem título, a seção não marca a divisa com espaço: os itens seguem o
  // mesmo ritmo, dentro da seção e de uma seção para a outra. Só a seção com
  // título abre espaço antes dele.
  play: async ({ canvas }) => {
    const top = (name: string) => rect(canvas.getByRole("link", { name })).top;
    const inside = top("Pedidos") - top("Início");
    // O vão entre dois itens da mesma seção.
    const itemGap = top("Pedidos") - rect(canvas.getByRole("link", { name: "Início" })).bottom;
    await expect(top("Clientes") - top("Pedidos")).toBeCloseTo(inside, 0);
    await expect(top("Faturas") - top("Clientes")).toBeCloseTo(inside, 0);
    await expect(
      rect(canvas.getByText("Operação")).top -
        rect(canvas.getByRole("link", { name: "Faturas" })).bottom,
    ).toBeGreaterThan(itemGap * 2);
  },
});

function OrderDetails() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="p-6">
        <Button onClick={() => setOpen(true)}>Ver detalhes do pedido</Button>
      </div>
      <Drawer
        location="end"
        mode="temporary"
        open={open}
        onOpenChange={setOpen}
        label="Detalhes do pedido #1093"
        header={<span className="text-title">Pedido #1093</span>}
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-2 text-body">
          <dt className="text-muted-foreground">Cliente</dt>
          <dd className="text-right">Mercado Boa Vista</dd>
          <dt className="text-muted-foreground">Itens</dt>
          <dd className="text-right tabular-nums">12</dd>
          <dt className="text-muted-foreground">Entrega</dt>
          <dd className="text-right">Em rota</dd>
        </dl>
      </Drawer>
    </>
  );
}

export const DetalhesADireita = meta.story({
  name: "Detalhes à direita",
  render: () => <OrderDetails />,
  parameters: {
    docs: {
      description: {
        story:
          "Drawer `end` temporária sozinha, fora do shell: um botão abre; Esc, clique fora ou o X fecham.",
      },
    },
  },
  // Abre colada à borda direita, com foco preso dentro; Esc fecha.
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Ver detalhes do pedido" }));

    const dialog = await page.findByRole("dialog", { name: "Detalhes do pedido #1093" });
    await waitFor(() =>
      expect(Math.round(rect(dialog).right)).toBe(
        canvasElement.ownerDocument.documentElement.clientWidth,
      ),
    );
    await expect(dialog.contains(canvasElement.ownerDocument.activeElement)).toBe(true);
    // O X tem alvo de toque de 44px e fica na linha do header, no fim.
    const close = within(dialog).getByRole("button", { name: "Fechar" });
    await expect(rect(close).width).toBeGreaterThanOrEqual(44);
    await expect(rect(close).height).toBeGreaterThanOrEqual(44);
    const title = within(dialog).getByText("Pedido #1093");
    await expect(rect(close).left).toBeGreaterThan(rect(title).right);
    await expect(rect(close).top).toBeLessThan(rect(title).bottom);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

function OrderDetailsInShell() {
  const [open, setOpen] = useState(false);
  return (
    <AppShell
      nav={nav}
      start={<Drawer label="Menu da loja" />}
      end={
        <Drawer
          location="end"
          mode="temporary"
          backdrop="content"
          open={open}
          onOpenChange={setOpen}
          label="Detalhes do pedido #1093"
          header={<span className="text-title">Pedido #1093</span>}
        >
          <p className="p-2 text-body">Mercado Boa Vista · 12 itens · em rota</p>
        </Drawer>
      }
    >
      <div className="p-6">
        <Button onClick={() => setOpen(true)}>Ver detalhes do pedido</Button>
      </div>
    </AppShell>
  );
}

export const FundoSoNoConteudo = meta.story({
  name: "Fundo só no conteúdo",
  render: () => <OrderDetailsInShell />,
  parameters: {
    docs: {
      description: {
        story:
          '`backdrop="content"` dentro do `AppShell`: o fundo cobre só o conteúdo, e o menu da esquerda fica nítido e clicável por cima.',
      },
    },
  },
  // Aberta, a `start` sobe acima do fundo; Esc fecha e ela volta ao lugar.
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Ver detalhes do pedido" }));

    const dialog = await page.findByRole("dialog", { name: "Detalhes do pedido #1093" });
    await expect(dialog).toHaveAttribute("data-backdrop", "content");
    // Com o diálogo aberto, o resto da página fica fora da árvore acessível.
    const menu = canvas.getByRole("complementary", { name: "Menu da loja", hidden: true });
    await waitFor(() => expect(menu).toHaveAttribute("data-above-backdrop"));

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog")).not.toBeInTheDocument());
    await expect(menu).not.toHaveAttribute("data-above-backdrop");
  },
});

export const FundoDoPainel = meta.story({
  name: "Fundo do painel",
  parameters: {
    docs: {
      description: {
        story:
          "`background` desenha atrás do painel inteiro, do header ao fim, e fica parado enquanto o conteúdo rola: para a capa borrada de um item ou um degradê.",
      },
    },
  },
  render: () => (
    <div className="flex h-[480px] justify-end">
      <Drawer
        location="end"
        label="Detalhes do pedido #1093"
        header={<span className="text-title">Pedido #1093</span>}
        background={
          <div
            data-testid="fundo"
            className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent"
          />
        }
      >
        {/* Itens focáveis: o teclado alcança o que rola. */}
        <ul className="flex flex-col gap-1 p-2">
          {Array.from({ length: 30 }, (_, index) => (
            <li key={index}>
              <Button variant="text" block>
                Volume {index + 1} conferido na doca
              </Button>
            </li>
          ))}
        </ul>
      </Drawer>
    </div>
  ),
  // O fundo começa no topo do painel (atrás do header) e não rola com o conteúdo.
  play: async ({ canvas, canvasElement }) => {
    const panel = canvas.getByRole("complementary", { name: "Detalhes do pedido #1093" });
    const background = canvas.getByTestId("fundo");
    const content = canvasElement.querySelector<HTMLElement>('[data-slot="drawer-content"]');
    if (!content) throw new Error("A drawer não montou o conteúdo.");
    await expect(
      Math.abs(background.getBoundingClientRect().top - panel.getBoundingClientRect().top),
    ).toBeLessThanOrEqual(1.5);
    const before = background.getBoundingClientRect().top;
    content.scrollTop = content.scrollHeight;
    await waitFor(() => expect(content.scrollTop).toBeGreaterThan(0));
    await expect(background.getBoundingClientRect().top).toBe(before);
  },
});

export const Submenus = meta.story({
  name: "Submenus",
  render: (args) => (
    <div className="flex h-[560px] gap-8">
      <Drawer {...args} submenu="flyout" label="Menu com flyout" aria-label="Flyout (D1)" />
      <Drawer {...args} submenu="accordion" label="Menu com acordeão" aria-label="Acordeão (D2)" />
    </div>
  ),
  args: { activeId: "promotions" },
  parameters: {
    docs: {
      description: {
        story:
          "D1 (`flyout`): o grupo abre ao lado no hover, no clique e no Enter; o grupo de dentro (terceiro nível) abre outro submenu. D2 (`accordion`): abre embaixo, já aberto até o neto que é a página.",
      },
    },
  },
  // O hover no grupo do flyout abre o submenu ao lado.
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const flyout = within(canvas.getByRole("navigation", { name: "Menu com flyout" }));
    const group = flyout.getByRole("button", { name: /Entregas/ });
    await userEvent.hover(group);

    const menu = await page.findByRole("menu");
    await waitFor(() =>
      expect(within(menu).getByRole("menuitem", { name: /Atrasadas/ })).toBeVisible(),
    );
    await expect(rect(menu).left).toBeGreaterThanOrEqual(rect(group).right);
    // O menu aberto deixa no DOM os focus guards do Base UI (`span` com
    // `aria-hidden` e `tabindex="0"`), que o axe acusa como
    // `aria-hidden-focus`; o Esc fecha o menu antes da checagem de a11y.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).not.toBeInTheDocument());

    const accordion = within(canvas.getByRole("navigation", { name: "Menu com acordeão" }));
    await expect(accordion.getByRole("link", { name: "Estoque" })).toBeVisible();
    await expect(accordion.getByRole("link", { name: "Promoções" })).toBeVisible();
  },
});

/**
 * "Ajuda" é um link externo (`target: "_blank"`, com `rel` seguro), "Sair" é
 * uma ação (`type: "action"`, um botão) e "Relatórios" está desabilitado:
 * aparece com `aria-disabled`, sem navegar, porque o plano da loja não o
 * inclui. Nenhum dos três precisa de ícone.
 */
const navWithEnd: NavConfig = [
  ...nav,
  {
    id: "end",
    items: [
      { id: "reports", label: "Relatórios", href: "#relatorios", disabled: true },
      { id: "help", label: "Ajuda", href: "https://exemplo.com/ajuda", target: "_blank" },
      { type: "action", id: "logout", label: "Sair", onSelect: () => {} },
    ],
  },
];

export const AjudaESair = meta.story({
  name: "Ajuda, ação e item desabilitado",
  args: { nav: navWithEnd },
  parameters: {
    docs: {
      description: {
        story:
          "Link externo, ação (`type: 'action'`) e item desabilitado no fim da nav, sem ícone.",
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Ajuda" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    await expect(canvas.getByRole("button", { name: "Sair" })).toBeVisible();
    await expect(canvas.getByText("Relatórios").closest("[aria-disabled]")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  decorators: beside,
  args: {
    className: "bg-card",
    classNames: {
      header: "border-b border-border py-4",
      footer: "bg-muted/50",
      item: "rounded-full",
      sectionLabel: "tracking-widest",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` na raiz e `classNames` no `header`, no `footer`, no `item` e no `sectionLabel`.",
      },
    },
  },
});
