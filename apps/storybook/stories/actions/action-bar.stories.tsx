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
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ActionBar } from "@geminexus/reactify/components/actions/action-bar/action-bar";
import type { ActionConfig } from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { Card } from "@geminexus/reactify/components/content/card/card";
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
        component: `Barra com as ações de uma página, painel ou seleção: o \`children\` no início (como "3 selecionados") e, no fim, as secundárias à vista, "Mais ações" e a primária. A ação destrutiva nunca fica ao lado da primária: vai para o fim do menu. Se ela precisa ficar à vista, passe-a como \`primaryAction\`, com \`destructive: true\`. Ação com \`confirm\` pergunta antes de rodar; com \`loading\`, fica desabilitada com o indicador. Com \`aria-label\`, a barra é um grupo com esse nome.

**Superfície (\`variant\`)**
- \`plain\` (padrão): solta, sem fundo, no cabeçalho da página ou no rodapé de um painel.
- \`bar\`: barra de ferramentas, com fundo de folha (\`card\`), fio de 1px, raio \`lg\` e 4px de respiro, sobre a lista ou o editor que ela comanda. Define \`--surface\`, como o \`Card\`.

**Responsividade**
- O recolher não segue a tela, e sim a largura da própria barra menos o início: abaixo de \`overflowBelow\` (360px por padrão), só a primária fica à vista e as demais vão para "Mais ações". Vale igual nas duas superfícies, num painel estreito, num diálogo ou no celular.
- Recolhida, abaixo de 640px de tela (\`sm\`) a primária ocupa a linha inteira, alvo grande para o polegar.
- Abaixo de 640px de tela, os botões têm 44px de altura; a partir de 640px, 36px.

**Quando usar**
- No cabeçalho da página de um registro (pedido, fatura, cliente).
- Como barra de ferramentas sobre uma lista ou um editor (\`variant="bar"\`).
- No rodapé de um painel com uma ação principal e algumas secundárias.

**Quando não usar**
- No envio de um formulário: use os \`Button\` do próprio formulário.
- Na linha de uma tabela: use só o \`ActionMenu\`, que ocupa menos.`,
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
          "`classNames` põe classes nas partes da barra (`start` no início, `action` nos botões comuns e `primary` na principal, listadas em `actionBarParts`), somadas às do kit: aqui o início fica em destaque, os botões comuns em tabular e a principal ganha largura mínima. A raiz segue no `className`. As mesmas chaves valem nos padrões (chave `ActionBar`).",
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

export const BarraDeFerramentas = meta.story({
  name: "Barra de ferramentas",
  parameters: {
    docs: {
      description: {
        story:
          '`variant="bar"` desenha a barra sobre a área que ela comanda. Com `className`, a barra se alinha como o consumidor quiser (aqui, à esquerda). Abaixo de 560px de barra, recolhe: só "Novo pedido" fica à vista.',
      },
    },
  },
  args: {
    variant: "bar",
    className: "justify-start",
    "aria-label": "Ferramentas dos pedidos",
    overflowBelow: 560,
    primaryAction: { id: "new", label: "Novo pedido", icon: <PlusIcon />, onSelect: fn() },
    actions: [
      { id: "import", label: "Importar planilha", icon: <UploadIcon />, onSelect: fn() },
      { id: "export", label: "Exportar CSV", icon: <FileSpreadsheetIcon />, onSelect: fn() },
      { id: "print", label: "Imprimir", icon: <PrinterIcon />, onSelect: fn() },
    ],
  },
  render: (args) => (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <ActionBar {...args} />
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {[
          "PED-1042 · Mercado Central",
          "PED-1041 · Papelaria Aurora",
          "PED-1040 · Café do Porto",
        ].map((order) => (
          <li key={order} className="px-3 py-3 text-ui text-foreground">
            {order}
          </li>
        ))}
      </ul>
    </div>
  ),
});

export const BarraSoComPrimaria = meta.story({
  name: "Barra só com a primária",
  parameters: {
    docs: {
      description: {
        story: "Sem secundárias, a barra leva só a primária, no fim, e nenhum menu.",
      },
    },
  },
  args: {
    variant: "bar",
    primaryAction: { id: "add", label: "Adicionar produto", icon: <PlusIcon />, onSelect: fn() },
    actions: [],
    overflowBelow: false,
  },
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

export const BarraDentroDeUmCartao = meta.story({
  name: "Barra dentro de um cartão",
  parameters: {
    docs: {
      description: {
        story:
          "Dentro de um `Card` tonal, a barra mantém a folha e o fio e se destaca do papel batido. Ações de navegação (`href`) viram links com a cara do botão.",
      },
    },
  },
  render: (args) => (
    <Card variant="tonal" title="Tarefas da semana" className="w-full max-w-3xl">
      <ActionBar {...args} />
    </Card>
  ),
  args: {
    variant: "bar",
    overflowBelow: 520,
    primaryAction: { id: "new-task", label: "Nova tarefa", icon: <PlusIcon />, onSelect: fn() },
    actions: [
      { id: "calendar", label: "Abrir calendário", href: "#calendario" },
      {
        id: "export",
        label: "Exportar",
        icon: <DownloadIcon />,
        disabled: "Nenhuma tarefa concluída nesta semana.",
        onSelect: fn(),
      },
    ],
  },
});

export const CabecalhoDaFatura = meta.story({
  name: "Cabeçalho da fatura",
  // Quatro secundárias e a primária pedem cerca de 780px; abaixo disso, recolhe.
  args: { overflowBelow: 780 },
  render: (args) => (
    <header className="flex w-full max-w-5xl flex-wrap items-end justify-between gap-4 border-b pb-4">
      <div className="flex flex-col gap-1">
        <span className="font-mono text-meta text-muted-foreground">FAT-2026-0318</span>
        <h1 className="text-heading text-foreground">Fatura de novembro · Mercado Central</h1>
      </div>
      {/* A barra ocupa o espaço que sobra; a largura dela não depende do
          conteúdo, então o recolher não oscila. O mínimo cabe a barra
          recolhida; abaixo dele, ela desce para a linha de baixo. */}
      <div className="min-w-60 flex-1">
        <ActionBar {...args} />
      </div>
    </header>
  ),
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

export const ComSelecao = meta.story({
  name: "Com seleção",
  parameters: {
    docs: {
      description: {
        story:
          'O `children` vai para o início: aqui, a contagem da seleção. As ações ficam no fim, e o recolher mede só o que sobra para elas. Com `aria-label`, a barra é um grupo com esse nome. No celular, o texto do início encolhe antes das ações e "Mais ações" leva o resto.',
      },
    },
  },
  args: {
    variant: "bar",
    "aria-label": "Ações dos pedidos selecionados",
    children: "3 selecionados",
    overflowBelow: 480,
    primaryAction: {
      id: "invoice",
      label: "Faturar pedidos",
      icon: <CheckIcon />,
      onSelect: fn(),
    },
    actions: [
      { id: "export", label: "Exportar CSV", icon: <FileSpreadsheetIcon />, onSelect: fn() },
      { id: "print", label: "Imprimir etiquetas", icon: <PrinterIcon />, onSelect: fn() },
      {
        id: "cancel",
        label: "Cancelar pedidos",
        icon: <Trash2Icon />,
        destructive: true,
        confirm: {
          title: "Cancelar 3 pedidos?",
          description: "Os clientes recebem o aviso de cancelamento. Não dá para desfazer.",
          confirmLabel: "Cancelar pedidos",
          cancelLabel: "Manter pedidos",
        },
        onSelect: fn(),
      },
    ],
  },
  render: (args) => (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <ActionBar {...args} />
      {/* `overflow-hidden`: o fundo da linha selecionada acompanha o raio da lista. */}
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          ["PED-1042 · Mercado Central", true],
          ["PED-1041 · Papelaria Aurora", true],
          ["PED-1040 · Café do Porto", true],
          ["PED-1039 · Livraria Estação", false],
        ].map(([order, selected]) => (
          <li
            key={String(order)}
            data-selected={selected || undefined}
            className="px-3 py-3 text-ui text-foreground data-selected:bg-accent"
          >
            {order}
          </li>
        ))}
      </ul>
    </div>
  ),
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
