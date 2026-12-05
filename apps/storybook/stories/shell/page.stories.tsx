import { useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import {
  CopyIcon,
  DownloadIcon,
  LoaderCircleIcon,
  PlusIcon,
  StoreIcon,
  Trash2Icon,
  TruckIcon,
  UserIcon,
  XIcon,
} from "lucide-react";

import { Page, type PageProps } from "@geminexus/reactify/components/shell/page/page";
import { orderPage } from "./order-page.fixtures";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { Breadcrumbs } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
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
        component: `Estrutura de uma página: cabeçalho com ícone, título, descrição e ações; avisos; abas; conteúdo; e a barra de salvar quando há pendência.

**Responsividade**
- Abaixo de 640px de tela (\`sm\`), o cabeçalho empilha: título em cima, ações embaixo. A partir de 640px, as ações ficam ao lado do título e ocupam no máximo metade da largura.
- Abaixo de 768px (\`md\`), a página tem 16px de margem lateral; a partir de 768px, 32px.
- A barra de salvar é a \`SaveBar\`: uma pílula presa ao pé (ou ao topo, com \`placement: "top"\`) do contêiner que rola; no celular, com a \`BottomNav\`, fica acima dela.

**Quando usar**
- Em toda página dentro do \`AppShell\`.
- \`saveBar\` em página de edição sem diálogo (cadastro, ajustes).
- \`fill\` quando o conteúdo ocupa a altura (mapa, editor, quadro de tarefas).

**Quando não usar**
- Dentro de diálogo ou painel lateral: use o título do próprio \`Dialog\`.
- Para formulário curto: use o \`FormDialog\`, que já tem salvar e cancelar.`,
      },
    },
  },
});

export const Playground = meta.story();

export const Registro = meta.story({
  name: "Registro",
  parameters: {
    docs: {
      description: {
        story:
          "Página de um registro: a trilha no topo e, ao lado do título, o código curto (como o número de um pedido) e o carimbo de estado.",
      },
    },
  },
  args: {
    breadcrumbs: (
      <Breadcrumbs items={[{ label: "Pedidos", href: "#/pedidos" }, { label: "PED-1042" }]} />
    ),
    title: "Reposição de dezembro · Mercado Central",
    meta: (
      <>
        <span className="font-mono text-foreground">PED-1042</span>
        <Chip
          variant="stamp"
          density="compact"
          color="progress"
          prependIcon={<LoaderCircleIcon />}
          loading
        >
          Em andamento
        </Chip>
        <span>Separação iniciada às 18:40</span>
      </>
    ),
    description: undefined,
    icon: undefined,
    primaryAction: {
      id: "cancel",
      label: "Cancelar pedido",
      icon: <XIcon />,
      destructive: true,
      onSelect: fn(),
    },
    actions: [
      { id: "customer", label: "Abrir cliente", icon: <UserIcon />, href: "#/clientes/42" },
    ],
    children: (
      <Card
        variant="plain"
        headingLevel={2}
        title="Itens"
        subtitle="O que já foi separado no depósito."
      >
        <p className="text-body text-muted-foreground">A lista de itens do pedido entra aqui.</p>
      </Card>
    ),
  },
});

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

export const Completa = meta.story({
  name: "Página completa",
  parameters: {
    docs: {
      description: {
        story:
          "Tudo junto: trilha, código e carimbo, ações, abas, aviso e várias seções (uma em quadro). Veja no celular como o cabeçalho empilha.",
      },
    },
  },
  args: { ...orderPage, icon: undefined },
});

/** Edição com estado: alterar marca pendência; salvar e descartar a resolvem. */
function EditingPage() {
  const saved = "Frete grátis acima de R$ 299,90 para as regiões Sul e Sudeste.";
  const [value, setValue] = useState(saved);
  const [stored, setStored] = useState(saved);
  const [saving, setSaving] = useState(false);
  return (
    <Page
      title="Política de frete"
      icon={<TruckIcon />}
      description="Altere as regras para ver a barra de salvar."
      saveBar={{
        dirty: value !== stored,
        saving,
        onDiscard: () => setValue(stored),
        onSave: () => {
          setSaving(true);
          setTimeout(() => {
            setStored(value);
            setSaving(false);
          }, 900);
        },
      }}
    >
      <label className="flex max-w-xl flex-col gap-2 text-ui">
        Regras
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          rows={5}
          className="rounded-md border border-input bg-card p-3 text-body outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush"
        />
      </label>
    </Page>
  );
}

export const BarraDeSalvar = meta.story({
  name: "Barra de salvar",
  parameters: {
    docs: {
      description: {
        story: "Aparece só com alteração pendente; “Descartar” volta ao que estava salvo.",
      },
    },
  },
  render: () => <EditingPage />,
});

export const Preenchendo = meta.story({
  name: "Preenchendo a altura",
  parameters: {
    docs: {
      description: {
        story: "`fill`: o conteúdo ocupa o espaço restante, como um mapa ou um quadro de tarefas.",
      },
    },
  },
  args: {
    fill: true,
    actions: [],
    children: (
      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border text-meta text-muted-foreground">
        Mapa das entregas do dia
      </div>
    ),
  },
  render: (args) => (
    <div className="h-[32rem]">
      <Page {...args} />
    </div>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

const longTitle =
  "Relatório de conciliação bancária das filiais da região Centro-Oeste com integração ao ERP_financeiro_consolidado_2026";

export const TextosLongos = meta.story({
  name: "Textos longos",
  parameters: {
    docs: {
      description: {
        story:
          "Título longo quebra linha inteiro, inclusive palavra sem espaço; as ações não são empurradas para fora.",
      },
    },
  },
  args: {
    title: longTitle,
    description:
      "Concilia os extratos de todas as contas das filiais, cruza com os lançamentos do ERP e aponta as divergências acima do limite configurado para a controladoria revisar.",
  },
});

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
        story:
          '`actionsPlacement="below"`: as ações saem do lado do título e ficam abaixo da descrição, à direita. Serve a títulos e descrições longos.',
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
        story:
          '`width="narrow"` limita a página a `max-w-3xl` (768px) e a centra: boa para configurações e formulários. `contained` limita a `max-w-6xl`.',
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
          '`stickyHeader` com a `SaveBar` em `placement="top"`: as duas grudam no topo, e a barra fica por cima do cabeçalho (a pessoa vê que há alteração pendente em qualquer ponto da rolagem).',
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
