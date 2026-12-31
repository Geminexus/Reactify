import {
  ArchiveIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  HistoryIcon,
  PencilIcon,
  PlusIcon,
  PrinterIcon,
  SendIcon,
  Share2Icon,
  Trash2Icon,
  UploadIcon,
  XCircleIcon,
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ActionBar } from "@geminexus/reactify/components/actions/action-bar/action-bar";
import type { ActionConfig } from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { KitDefaults } from "@geminexus/reactify/lib/kit-defaults";
// A caixa de confirmação carrega sob demanda. Estático aqui, o módulo já está
// na memória quando a story abre a caixa: o `findByRole("alertdialog")` não
// espera a primeira transformação dele, que com a máquina carregada passava
// do tempo da busca.
import "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog-view";
import preview from "../../.storybook/preview";

const sendInvoice: ActionConfig = {
  id: "send",
  label: "Enviar fatura",
  icon: <SendIcon />,
  onSelect: fn(),
};

const invoiceActions: ActionConfig[] = [
  { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  { id: "history", label: "Ver histórico", icon: <HistoryIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
  { id: "share", label: "Compartilhar", icon: <Share2Icon />, show: false, onSelect: fn() },
  {
    id: "delete",
    label: "Excluir fatura",
    icon: <Trash2Icon />,
    destructive: true,
    onSelect: fn(),
  },
];

const meta = preview.meta({
  title: "Ações/ActionBar",
  component: ActionBar,
  args: {
    variant: "plain",
    primaryAction: sendInvoice,
    actions: invoiceActions,
    overflowBelow: 640,
  },
  argTypes: {
    children: {
      control: "text",
      description:
        'Conteúdo do início, à esquerda ("3 selecionados", um filtro). Encolhe antes das ações; texto corta com o texto inteiro em tooltip.',
    },
    classNames: {
      control: false,
      description: "Classes por parte (`actionBarParts`): `start`, `action` e `primary`.",
    },
    variant: {
      control: "inline-radio",
      options: ["plain", "bar"],
      description:
        "`plain` (padrão): solta, sem fundo, para cabeçalho e rodapé. `bar`: barra de ferramentas com fundo de folha, fio e raio `lg`.",
    },
    primaryAction: {
      control: "object",
      description:
        "A ação principal; fica sempre à vista, no fim da barra. Aceita `loading` e `confirm`, como toda `ActionConfig`.",
    },
    actions: {
      control: "object",
      description: "As demais ações, como `ActionConfig`. Destrutivas vão sempre para o menu.",
      table: { defaultValue: { summary: "[]" } },
    },
    overflowBelow: {
      control: { type: "number", step: 8 },
      description:
        'Largura que sobra para as ações (a barra menos o início, em px) abaixo da qual só a primária fica à vista e o resto vai para "Mais ações". `false` nunca recolhe.',
      table: { defaultValue: { summary: "360" } },
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Barra com as ações de uma página, painel ou seleção: o `children` no início e, no fim, as secundárias, "Mais ações" e a primária.',
      },
    },
  },
});

export const Playground = meta.story();

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`actionBarParts`): início em destaque, botões comuns em tabular e a principal com largura mínima.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "12 pedidos",
    classNames: {
      start: "font-medium text-foreground",
      action: "tabular-nums",
      primary: "min-w-40",
    },
    primaryAction: { id: "new", label: "Novo pedido", icon: <PlusIcon />, onSelect: fn() },
    actions: [
      { id: "import", label: "Importar planilha", icon: <UploadIcon />, onSelect: fn() },
      { id: "print", label: "Imprimir", icon: <PrinterIcon />, onSelect: fn() },
    ],
  },
});

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`plain` (padrão), solta, e `bar`, a barra de ferramentas com folha, fio e raio.",
      },
    },
  },
  args: { overflowBelow: false, actions: invoiceActions.slice(0, 2) },
  render: (args) => (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <ActionBar {...args} variant="plain">
        Fatura FAT-2026-0318
      </ActionBar>
      <ActionBar {...args} variant="bar">
        Fatura FAT-2026-0318
      </ActionBar>
    </div>
  ),
});

export const BarraNumPainelEstreito = meta.story({
  name: "Barra num painel estreito",
  parameters: {
    docs: {
      description: {
        story:
          "A barra recolhe pela própria largura, não pela tela: num painel de 320px, mesmo na mesa, só a primária fica à vista. Rótulos longos não cortam; a ação destrutiva vai para o fim do menu.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  args: {
    variant: "bar",
    overflowBelow: 480,
    primaryAction: {
      id: "approve",
      label: "Aprovar orçamento do cliente",
      onSelect: fn(),
    },
    actions: [
      { id: "comment", label: "Pedir revisão ao vendedor responsável", onSelect: fn() },
      { id: "download", label: "Baixar PDF", icon: <DownloadIcon />, onSelect: fn() },
      {
        id: "cancel",
        label: "Cancelar orçamento",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
      },
    ],
  },
});

export const PrimariaComMotivo = meta.story({
  name: "Primária desabilitada com motivo",
  parameters: {
    docs: {
      description: {
        story:
          "Com `disabled` em texto, o botão segue focável e o motivo abre num tooltip no foco e no mouse.",
      },
    },
  },
  args: {
    primaryAction: { ...sendInvoice, disabled: "Cadastre o e-mail do cliente antes de enviar." },
    actions: [
      { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
      {
        id: "download",
        label: "Baixar recibo",
        icon: <DownloadIcon />,
        disabled: "A fatura ainda não foi paga.",
        onSelect: fn(),
      },
    ],
    overflowBelow: false,
  },
});

export const BarraNoCelular = meta.story({
  name: "Barra no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  // A largura do celular também no modo Docs, onde o viewport não vale.
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'Com a barra mais estreita que `overflowBelow`, a primária ocupa a largura (abaixo de 640px de tela) e as demais vão para "Mais ações". Os alvos têm 44px.',
      },
    },
  },
});

export const PrimariaCarregando = meta.story({
  name: "Primária carregando",
  parameters: {
    docs: {
      description: {
        story:
          "Com `loading`, a ação fica desabilitada com o indicador no lugar do ícone e o rótulo à vista; segue focável, e o leitor de tela ouve que está ocupada.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "3 selecionados",
    overflowBelow: 480,
    primaryAction: {
      id: "invoice",
      label: "Faturar pedidos",
      icon: <CheckIcon />,
      loading: true,
      onSelect: fn(),
    },
    actions: [
      { id: "export", label: "Exportar CSV", icon: <FileSpreadsheetIcon />, onSelect: fn() },
      { id: "print", label: "Imprimir etiquetas", icon: <PrinterIcon />, onSelect: fn() },
    ],
  },
});

const deleteInvoice = fn();

export const ExcluirComConfirmacao = meta.story({
  name: "Excluir com confirmação",
  parameters: {
    docs: {
      description: {
        story:
          "Com `confirm`, a ação abre a confirmação do kit antes do `onSelect`; o tom destrutivo vem do `destructive` da ação. Cancelar não roda nada.",
      },
    },
  },
  args: {
    overflowBelow: false,
    primaryAction: {
      id: "delete",
      label: "Excluir fatura",
      icon: <Trash2Icon />,
      destructive: true,
      confirm: {
        title: "Excluir a fatura FAT-2026-0318?",
        description: "A fatura sai do histórico do cliente. Não dá para desfazer.",
        confirmLabel: "Excluir fatura",
      },
      onSelect: deleteInvoice,
    },
    actions: [{ id: "download", label: "Baixar PDF", icon: <DownloadIcon />, onSelect: fn() }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A confirmação vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("button", { name: "Excluir fatura" }));
    const dialog = await body.findByRole("alertdialog", {
      name: "Excluir a fatura FAT-2026-0318?",
    });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(body.queryByRole("alertdialog")).not.toBeInTheDocument());
    await expect(deleteInvoice).not.toHaveBeenCalled();
  },
});

const manyActions: ActionConfig[] = [
  { id: "export", label: "Exportar CSV", icon: <FileSpreadsheetIcon />, onSelect: fn() },
  { id: "print", label: "Imprimir etiquetas", icon: <PrinterIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar pedidos", icon: <CopyIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar pedidos", icon: <ArchiveIcon />, onSelect: fn() },
  { id: "history", label: "Ver histórico de entregas", icon: <HistoryIcon />, onSelect: fn() },
];

const invoiceOrders: ActionConfig = {
  id: "invoice",
  label: "Faturar pedidos",
  icon: <CheckIcon />,
  onSelect: fn(),
};

/** Padrões estáveis (constante de módulo), como o `KitDefaults` pede. */
const smallButtons: KitDefaults = { Button: { size: "sm" } };

/** O início continua à vista (largura útil) e nenhum botão passa por cima dele. */
async function expectStartVisible(canvasElement: HTMLElement) {
  const start = canvasElement.querySelector('[data-slot="action-bar-start"]');
  await expect(start).not.toBeNull();
  const box = (start as HTMLElement).getBoundingClientRect();
  await expect(box.width).toBeGreaterThanOrEqual(64);
  for (const button of within(canvasElement).getAllByRole("button")) {
    const other = button.getBoundingClientRect();
    const apart =
      other.left >= box.right ||
      other.right <= box.left ||
      other.top >= box.bottom ||
      other.bottom <= box.top;
    await expect(apart).toBe(true);
  }
}

export const MuitasAcoesNoCelular = meta.story({
  name: "Muitas ações no celular, sem recolher",
  globals: { viewport: { value: "celular", isRotated: false } },
  // A largura do celular também no modo Docs, onde o viewport não vale.
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "Com `overflowBelow={false}`, as ações que não cabem descem para a linha de baixo; o início fica na primeira linha, inteiro ou cortado com o texto em tooltip, nunca some.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "3 selecionados",
    overflowBelow: false,
    primaryAction: invoiceOrders,
    actions: manyActions,
  },
  play: async ({ canvasElement }) => expectStartVisible(canvasElement),
});

export const AcoesMaioresQueABarra = meta.story({
  name: "Ações maiores que a barra",
  decorators: [
    (Story) => (
      <div className="w-[820px] max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "Sobra espaço para não recolher tudo (padrão 360), mas as ações não cabem ao lado do início: as de trás vão para “Mais ações” uma a uma, as primeiras ficam e o início segue inteiro na mesma linha.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "12 pedidos selecionados",
    // O padrão do kit, no lugar do 640 dos `args` da peça.
    overflowBelow: 360,
    primaryAction: invoiceOrders,
    actions: manyActions,
  },
  play: async ({ canvasElement }) => {
    // Sobra bem mais que 360px: a primeira ação fica à vista; as de trás recolhem.
    await expect(
      within(canvasElement).getByRole("button", { name: "Exportar CSV" }),
    ).toBeInTheDocument();
    await expectStartVisible(canvasElement);
  },
});

export const BotoesPequenosPelosPadroes = meta.story({
  name: "Botões pequenos pelos padrões",
  decorators: [
    (Story) => (
      <KitDefaults value={smallButtons}>
        <Story />
      </KitDefaults>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'Com `Button: { size: "sm" }` no `KitDefaults`, o início acompanha a altura dos botões e a barra não cresce. O espaço entre as peças do início vem de `classNames.start` (aqui, `gap-4`).',
      },
    },
  },
  args: {
    variant: "bar",
    classNames: { start: "gap-4" },
    children: (
      <>
        <span>3 selecionados</span>
        <span className="text-muted-foreground">de 12 pedidos</span>
      </>
    ),
    primaryAction: invoiceOrders,
    actions: manyActions.slice(0, 2),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const start = canvasElement.querySelector('[data-slot="action-bar-start"]') as HTMLElement;
    const button = canvas.getByRole("button", { name: "Faturar pedidos" });
    // O `gap` da parte `start` chega às peças de dentro.
    const first = canvas.getByText("3 selecionados").getBoundingClientRect();
    const second = canvas.getByText("de 12 pedidos").getBoundingClientRect();
    await expect(Math.round(second.left - first.right)).toBe(16);
    // O início nunca é mais alto que os botões.
    await expect(start.getBoundingClientRect().height).toBeLessThanOrEqual(
      button.getBoundingClientRect().height,
    );
  },
});

const sendOrderInvoice: ActionConfig = {
  id: "send",
  label: "Enviar fatura",
  icon: <SendIcon />,
  onSelect: fn(),
};

const cancelOrder: ActionConfig = {
  id: "cancel",
  label: "Cancelar pedido",
  icon: <XCircleIcon />,
  destructive: true,
  onSelect: fn(),
};

/** Duplicar sem `priority` (sai primeiro), Imprimir `never` e Exportar com `priority: 1`. */
const prioritizedOrderActions: ActionConfig[] = [
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  { id: "print", label: "Imprimir", icon: <PrinterIcon />, overflow: "never", onSelect: fn() },
  { id: "export", label: "Exportar", icon: <DownloadIcon />, priority: 1, onSelect: fn() },
  cancelOrder,
];

const panelWidths = [
  { name: "Painel de 720px", className: "w-[720px]" },
  { name: "Painel de 480px", className: "w-[480px]" },
  { name: "Painel de 400px", className: "w-[400px]" },
  { name: "Painel de 320px", className: "w-[320px]" },
];

/** A barra de cada painel e o que ela mostra: os nomes à vista e o `data-overflow`. */
async function expectPanel(
  canvasElement: HTMLElement,
  name: string,
  visibleNames: string[],
  state: "none" | "partial" | "collapsed",
) {
  const panel = within(canvasElement).getByRole("region", { name });
  const bar = panel.querySelector('[data-slot="action-bar"]');
  await waitFor(() => expect(bar).toHaveAttribute("data-overflow", state));
  const shown = within(panel)
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label") ?? button.textContent);
  await expect(shown).toEqual(visibleNames);
}

export const RecolherPorPrioridade = meta.story({
  name: "Recolher por prioridade",
  parameters: {
    docs: {
      description: {
        story:
          'A mesma barra em quatro larguras. Sem espaço, sai primeiro a ação sem `priority` (Duplicar), depois a de `priority: 1` (Exportar); Imprimir, `overflow: "never"`, fica sempre. Abaixo de `overflowBelow` (padrão 360), só a primária e as `never`.',
      },
    },
  },
  args: { overflowBelow: 360 },
  render: (args) => (
    <div className="flex flex-col gap-4">
      {panelWidths.map(({ name, className }) => (
        <section key={name} aria-label={name} className={className}>
          <ActionBar
            {...args}
            variant="bar"
            primaryAction={sendOrderInvoice}
            actions={prioritizedOrderActions}
          />
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectPanel(
      canvasElement,
      "Painel de 720px",
      ["Duplicar", "Imprimir", "Exportar", "Mais ações", "Enviar fatura"],
      "none",
    );
    await expectPanel(
      canvasElement,
      "Painel de 480px",
      ["Imprimir", "Exportar", "Mais ações", "Enviar fatura"],
      "partial",
    );
    await expectPanel(
      canvasElement,
      "Painel de 400px",
      ["Imprimir", "Mais ações", "Enviar fatura"],
      "partial",
    );
    await expectPanel(
      canvasElement,
      "Painel de 320px",
      ["Imprimir", "Mais ações", "Enviar fatura"],
      "collapsed",
    );
    // O menu guarda a ordem de `actions`, com a destrutiva no fim.
    const narrow = within(canvasElement).getByRole("region", { name: "Painel de 400px" });
    await userEvent.click(within(narrow).getByRole("button", { name: "Mais ações" }));
    const menu = await within(canvasElement.ownerDocument.body).findByRole("menu");
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Duplicar", "Exportar", "Cancelar pedido"]);
    await userEvent.keyboard("{Escape}");
  },
});

export const RecolhidaComAcaoAVista = meta.story({
  name: "Recolhida com ação à vista",
  globals: { viewport: { value: "celular", isRotated: false } },
  // A largura do celular também no modo Docs, onde o viewport não vale.
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'No celular, com uma ação `overflow: "never"` à vista, o grupo desce inteiro para a própria linha: a ação, "Mais ações" e a primária ficam lado a lado, e a primária cresce.',
      },
    },
  },
  args: {
    variant: "bar",
    children: "PED-1044",
    overflowBelow: 480,
    primaryAction: sendOrderInvoice,
    actions: prioritizedOrderActions,
  },
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector<HTMLElement>('[data-slot="action-bar"]');
    await waitFor(() => expect(bar).toHaveAttribute("data-overflow", "collapsed"));
    const canvas = within(canvasElement);
    const tops = ["Imprimir", "Mais ações", "Enviar fatura"].map(
      (name) => canvas.getByRole("button", { name }).getBoundingClientRect().top,
    );
    // As três ações dividem a mesma linha, abaixo do início.
    await expect(new Set(tops.map(Math.round)).size).toBe(1);
    const start = bar?.querySelector('[data-slot="action-bar-start"]');
    await expect(tops[0]).toBeGreaterThanOrEqual(start?.getBoundingClientRect().bottom ?? 0);
  },
});

export const RecolherSemPrioridade = meta.story({
  name: "Recolher sem prioridade",
  parameters: {
    docs: {
      description: {
        story:
          "Sem `priority`, a barra recolhe de trás para frente: num painel de 480px, as últimas ações vão para “Mais ações” e as primeiras ficam.",
      },
    },
  },
  decorators: [
    (Story) => (
      <section aria-label="Painel de 480px" className="w-[480px]">
        <Story />
      </section>
    ),
  ],
  args: {
    variant: "bar",
    overflowBelow: 360,
    primaryAction: sendOrderInvoice,
    actions: [
      { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
      { id: "print", label: "Imprimir", icon: <PrinterIcon />, onSelect: fn() },
      { id: "export", label: "Exportar", icon: <DownloadIcon />, onSelect: fn() },
      cancelOrder,
    ],
  },
  play: async ({ canvasElement }) =>
    expectPanel(
      canvasElement,
      "Painel de 480px",
      ["Duplicar", "Imprimir", "Mais ações", "Enviar fatura"],
      "partial",
    ),
});

/** Espera de uma chamada ao servidor, para a story mostrar o andamento. */
const serverDelay = (ms = 1200) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const AcaoAssincrona = meta.story({
  name: "Ação assíncrona",
  tags: ["new"],
  parameters: {
    docs: {
      description: {
        story:
          "O `onSelect` que devolve uma promessa deixa a ação em andamento sozinha (desabilitada, com o indicador), sem `useState` no app. No fim bom, o `successMessage` vira aviso; se a promessa rejeitar, o kit avisa o erro com o detalhe que ele traz (`detail`), nunca a `message` crua.",
      },
    },
  },
  args: {
    variant: "bar",
    children: "3 pedidos selecionados",
    overflowBelow: false,
    primaryAction: {
      id: "invoice",
      label: "Faturar pedidos",
      icon: <CheckIcon />,
      onSelect: async () => {
        await serverDelay();
        throw Object.assign(new Error("Request failed with status code 409"), {
          detail: "O pedido PED-1042 já foi faturado.",
        });
      },
    },
    actions: [
      {
        id: "export",
        label: "Exportar CSV",
        icon: <FileSpreadsheetIcon />,
        onSelect: () => serverDelay(),
        successMessage: "Exportação pronta",
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O aviso vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);

    const exportButton = canvas.getByRole("button", { name: "Exportar CSV" });
    await userEvent.click(exportButton);
    await waitFor(() => expect(exportButton).toHaveAttribute("aria-busy", "true"));
    // O aviso entra no DOM transparente e aparece no quadro seguinte: a espera
    // cobre esse quadro (o WebKit entrega o elemento antes de ele aparecer).
    const done = await body.findByText("Exportação pronta", {}, { timeout: 4000 });
    await waitFor(() => expect(done).toBeVisible());
    await waitFor(() => expect(exportButton).not.toHaveAttribute("aria-busy"));

    await userEvent.click(canvas.getByRole("button", { name: "Faturar pedidos" }));
    const refused = await body.findByText(
      "O pedido PED-1042 já foi faturado.",
      {},
      { timeout: 4000 },
    );
    await waitFor(() => expect(refused).toBeVisible());
    await expect(body.queryByText(/Request failed/)).not.toBeInTheDocument();
  },
});
