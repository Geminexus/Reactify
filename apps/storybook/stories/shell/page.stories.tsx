import { expect, fn, waitFor, within } from "storybook/test";
import { CopyIcon, DownloadIcon, PlusIcon, StoreIcon, Trash2Icon } from "lucide-react";

import { Page, type PageProps } from "@geminexus/reactify/components/shell/page/page";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Breadcrumbs } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import preview from "../../.storybook/preview";

/**
 * Contêiner que rola com a página dentro, para o `stickyHeader`. No meio, uma
 * faixa que sangra até as calhas da `Page` (`-mx-4 md:-mx-8`), como uma
 * tabela de borda a borda.
 */
function StickyScroller(args: PageProps) {
  return (
    <div data-testid="scroller" className="h-[28rem] overflow-y-auto">
      <Page {...args}>
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index}>
            <p className="max-w-[70ch] py-3 text-body">
              Pedido {1040 + index}: separação concluída e aguardando a coleta da transportadora no
              depósito de Goiânia.
            </p>
            {index === 3 && (
              <div data-testid="band" aria-hidden className="-mx-4 h-24 bg-muted md:-mx-8" />
            )}
          </div>
        ))}
      </Page>
    </div>
  );
}

const meta = preview.meta({
  title: "Cascas/Page",
  component: Page,
  args: {
    title: "Mercado Central",
    description: "Cliente desde 2019 · rede de quatro lojas em Goiânia e Anápolis.",
    icon: <StoreIcon />,
    primaryAction: { id: "new-order", label: "Novo pedido", icon: <PlusIcon />, onSelect: fn() },
    actions: [
      { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
      { id: "export", label: "Exportar", icon: <DownloadIcon />, onSelect: fn() },
      {
        id: "delete",
        label: "Excluir cliente",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
      },
    ],
    children: (
      <Card
        variant="plain"
        headingLevel={2}
        title="Contato principal"
        subtitle="Quem recebe as faturas e os avisos."
      >
        <p className="max-w-[70ch] text-body">
          Ana Ribeiro, gerente de compras · ana.ribeiro@example.com · (62) 3200-1234
        </p>
      </Card>
    ),
  },
  argTypes: {
    breadcrumbs: {
      control: false,
      description: "Trilha até a página (`Breadcrumbs`), acima do cabeçalho.",
    },
    title: { control: "text", description: "Nome da página ou do recurso; título longo quebra." },
    meta: {
      control: false,
      description:
        "Linha de identificação: o código curto (“PED-1042”, mono) e o carimbo de estado.",
    },
    description: { control: "text", description: "Uma ou duas frases sobre a página." },
    icon: {
      control: false,
      description: "Ícone (elemento de qualquer biblioteca) ao lado do título.",
    },
    actions: {
      control: "object",
      description: "Ações na `ActionBar` do cabeçalho; a destrutiva vai para “Mais ações”.",
    },
    primaryAction: { control: "object", description: "A ação principal, sempre à vista." },
    tabs: { control: "object", description: "Abas abaixo do cabeçalho (config do `Tabs` do kit)." },
    alerts: {
      control: "object",
      description: "Avisos fixos no topo (`Alert` do kit), cada um com `id`.",
    },
    fill: {
      control: "boolean",
      description: "Ocupa a altura toda e dá ao conteúdo o espaço restante.",
      table: { defaultValue: { summary: "false" } },
    },
    saveBar: {
      control: "object",
      description:
        "Barra de salvar (props da `SaveBar`): aparece só com `dirty`; “Descartar” chama `onDiscard`; `onSave` com `Promise` mostra salvando até ela terminar; `placement` põe no pé ou no topo.",
    },
    children: { control: false, description: "Conteúdo da página." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Estrutura de uma página: cabeçalho com ícone, título, descrição e ações; avisos; abas; conteúdo; e a barra de salvar quando há pendência.",
      },
    },
  },
});

export const Playground = meta.story();

export const ComAbasEAvisos = meta.story({
  name: "Com abas e avisos",
  args: {
    tabs: {
      label: "Seções do cliente",
      tabs: [
        { value: "data", label: "Dados" },
        { value: "orders", label: "Pedidos", count: 1284 },
        { value: "invoices", label: "Faturas", count: 36 },
      ],
    },
    alerts: [
      {
        id: "certificate",
        tone: "warning",
        title: "O certificado de emissão de notas fiscais vence em 3 dias.",
        children: "Renove em Configurações para seguir faturando os pedidos deste cliente.",
      },
    ],
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

const longTitle =
  "Relatório de conciliação bancária das filiais da região Centro-Oeste com integração ao ERP_financeiro_consolidado_2026";

export const TextosLongosCelular = meta.story({
  name: "Textos longos no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { title: longTitle, saveBar: { dirty: true, onSave: fn(), onDiscard: fn() } },
});

const desktop = { viewport: { value: "desktop", isRotated: false } } as const;

const orderCrumbs = (
  <Breadcrumbs items={[{ label: "Pedidos", href: "#/pedidos" }, { label: "PED-1042" }]} />
);

export const CabecalhoEmSuperficie = meta.story({
  name: "Cabeçalho em superfície",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          '`headerVariant="surface"` põe o cabeçalho num cartão; com `breadcrumbsPlacement="bottom"`, a trilha vai para dentro dele, depois de um separador.',
      },
    },
  },
  args: { headerVariant: "surface", breadcrumbsPlacement: "bottom", breadcrumbs: orderCrumbs },
  play: async ({ canvasElement }) => {
    const header = canvasElement.querySelector("header");
    if (!header) throw new Error("cabeçalho não encontrado");
    await expect(getComputedStyle(header).borderTopLeftRadius).not.toBe("0px");
    await expect(header).toContainElement(within(canvasElement).getByRole("navigation"));
  },
});

export const AcoesAbaixo = meta.story({
  name: "Ações abaixo",
  parameters: {
    docs: {
      description: {
        story: '`actionsPlacement="below"`: as ações ficam abaixo da descrição, à direita.',
      },
    },
  },
  globals: desktop,
  args: { actionsPlacement: "below" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = canvasElement.querySelector("header");
    if (!header) throw new Error("cabeçalho não encontrado");
    const description = canvas.getByText(/Cliente desde 2019/).getBoundingClientRect();
    const button = canvas.getByRole("button", { name: "Novo pedido" }).getBoundingClientRect();
    const box = header.getBoundingClientRect();
    // Abaixo da descrição, não ao lado do título.
    await expect(button.top).toBeGreaterThanOrEqual(description.bottom);
    // Encostadas à direita do cabeçalho (o fim da barra de ações).
    await expect(box.right - button.right).toBeLessThan(24);
  },
});

export const Estreita = meta.story({
  name: "Estreita",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story: '`width="narrow"` limita a página a 768px (`max-w-3xl`) e a centra.',
      },
    },
  },
  args: {
    width: "narrow",
    title: "Configurações da conta",
    description: "Dados de contato e preferências de aviso.",
    icon: undefined,
    primaryAction: undefined,
    actions: [],
  },
  play: async ({ canvasElement }) => {
    const container = canvasElement.querySelector("[data-slot='page'] > [data-slot='container']");
    if (!container) throw new Error("contêiner da página não encontrado");
    // 768px: o `max-w-3xl`; a vitrine em desktop é mais larga que isso.
    await expect(container.getBoundingClientRect().width).toBe(768);
  },
});

export const CabecalhoFixo = meta.story({
  name: "Cabeçalho fixo",
  parameters: {
    docs: {
      description: {
        story:
          "`stickyHeader`: o cabeçalho gruda no topo do contêiner que rola (o `main` do `AppShell`) enquanto o conteúdo passa por baixo.",
      },
    },
  },
  args: { stickyHeader: true },
  render: (args) => <StickyScroller {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scroller = canvas.getByTestId("scroller");
    const title = canvas.getByRole("heading", { level: 1 });
    scroller.scrollTop = 400;
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
    const top = scroller.getBoundingClientRect().top;
    await expect(Math.round(title.getBoundingClientRect().top - top)).toBeLessThan(80);
    // Preso, o título tem respiro no topo do contêiner.
    await expect(title.getBoundingClientRect().top - top).toBeGreaterThanOrEqual(8);
    await expect(title).toBeVisible();
    // Uma faixa que sangra até as calhas passa por baixo do cabeçalho: na calha,
    // ao lado do título preso, quem aparece é o fundo do cabeçalho.
    const band = canvas.getByTestId("band");
    // Leva o topo da faixa para 8px acima do título preso.
    scroller.scrollTop += band.getBoundingClientRect().top - title.getBoundingClientRect().top + 8;
    const titleBox = title.getBoundingClientRect();
    await waitFor(() => expect(band.getBoundingClientRect().top).toBeLessThan(titleBox.top));
    const gutter = canvasElement.ownerDocument.elementFromPoint(
      scroller.getBoundingClientRect().left + 4,
      titleBox.top + titleBox.height / 2,
    );
    await expect(gutter?.closest("[data-slot='page-header']")).not.toBeNull();
  },
});

export const CabecalhoFixoComBarraNoTopo = meta.story({
  name: "Cabeçalho fixo com barra no topo",
  parameters: {
    docs: {
      description: {
        story:
          '`stickyHeader` com a `SaveBar` em `placement="top"`: as duas grudam no topo, com a barra por cima.',
      },
    },
  },
  args: {
    stickyHeader: true,
    saveBar: { dirty: true, placement: "top", onSave: fn(), onDiscard: fn() },
  },
  render: (args) => <StickyScroller {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scroller = canvas.getByTestId("scroller");
    scroller.scrollTop = 400;
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
    const save = await canvas.findByRole("button", { name: "Salvar" });
    const box = save.getBoundingClientRect();
    const hit = canvasElement.ownerDocument.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    await expect(save.contains(hit)).toBe(true);
  },
});

export const SemCabecalho = meta.story({
  name: "Sem cabeçalho",
  parameters: {
    docs: {
      description: {
        story:
          "Sem título, descrição, meta, ícone, ações e trilha embaixo, não há `<header>` nem fio: só o conteúdo.",
      },
    },
  },
  args: {
    title: undefined,
    description: undefined,
    icon: undefined,
    primaryAction: undefined,
    actions: [],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("header")).toBeNull();
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` por parte (`pageParts`) e `slots`: o título embrulhado com `renderDefault` e as ações trocadas por um botão próprio.",
      },
    },
  },
  args: {
    classNames: { title: "text-primary-outline", description: "italic" },
    slots: {
      title: ({ title }, renderDefault) => (
        <div className="flex items-center gap-2">
          {renderDefault()}
          <span className="text-meta text-muted-foreground">{String(title).length} letras</span>
        </div>
      ),
      actions: ({ renderActions }) => (
        <div className="flex items-center gap-2">
          <span className="text-meta text-muted-foreground">Atualizado hoje</span>
          {renderActions()}
        </div>
      ),
    },
  },
});
