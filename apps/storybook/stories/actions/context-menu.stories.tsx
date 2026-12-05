import {
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  PencilIcon,
  PrinterIcon,
  Share2Icon,
  Trash2Icon,
} from "lucide-react";
import type { ComponentProps } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ContextMenu } from "@geminexus/reactify/components/actions/context-menu/context-menu";
import {
  ActionMenu,
  type ActionConfig,
} from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { TruncatedText } from "@geminexus/reactify/components/content/truncated-text/truncated-text";
import preview from "../../.storybook/preview";

const orderActions: ActionConfig[] = [
  { id: "open", label: "Abrir pedido", icon: <ExternalLinkIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  { id: "label", label: "Imprimir etiqueta", icon: <PrinterIcon />, onSelect: fn() },
  {
    id: "delete",
    label: "Excluir pedido",
    icon: <Trash2Icon />,
    destructive: true,
    confirm: {
      title: "Excluir o pedido #1042?",
      description: "O pedido sai da lista e o estoque reservado volta a ficar disponível.",
      confirmLabel: "Excluir pedido",
    },
    onSelect: fn(),
  },
];

// Elemento direto, não componente: o ativador recebe as props e o ref do menu.
const orderRow = (
  <div
    tabIndex={0}
    className="grid w-full max-w-[34rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-md border bg-card px-4 py-3 text-ui outline-none select-none focus-visible:ring-2 focus-visible:ring-ring data-popup-open:ring-2 data-popup-open:ring-ring"
  >
    <TruncatedText text="Pedido #1042 · Marina Costa" />
    <span className="font-semibold tabular-nums">R$ 489,70</span>
  </div>
);

const orders = [
  { id: "1042", customer: "Marina Costa", total: "R$ 489,70", status: "Pago" },
  { id: "1043", customer: "Café do Porto", total: "R$ 1.230,00", status: "Em separação" },
  { id: "1044", customer: "Papelaria Aurora", total: "R$ 86,40", status: "Enviado" },
];

/**
 * A lista de pedidos: cada linha abre o menu de contexto e leva um
 * `ActionMenu` à vista com as mesmas ações, o caminho do teclado, do macOS e
 * do leitor de tela. Por isso a linha não é focável: uma parada de Tab por
 * linha, a das reticências.
 */
function OrderList(props: ComponentProps<typeof ContextMenu>) {
  return (
    <ul className="flex w-full max-w-[36rem] flex-col divide-y divide-border rounded-md border bg-card">
      {orders.map((order) => (
        <li key={order.id}>
          <ContextMenu {...props}>
            <div
              // A coluna do total tem largura fixa: os valores alinham à direita entre as linhas.
              className="grid grid-cols-[minmax(0,1fr)_7rem_auto] items-center gap-3 px-4 py-2 select-none data-popup-open:bg-accent"
            >
              <span className="flex min-w-0 flex-col">
                <span className="text-ui">Pedido #{order.id}</span>
                <TruncatedText
                  className="text-meta text-muted-foreground"
                  text={`${order.customer} · ${order.status}`}
                />
              </span>
              <span className="text-right text-ui font-semibold tabular-nums">{order.total}</span>
              <ActionMenu actions={props.actions} label={`Ações do pedido #${order.id}`} />
            </div>
          </ContextMenu>
        </li>
      ))}
    </ul>
  );
}

const meta = preview.meta({
  title: "Ações/ContextMenu",
  component: ContextMenu,
  args: {
    actions: orderActions,
    disabled: false,
    children: orderRow,
  },
  argTypes: {
    actions: {
      control: "object",
      description:
        "Lista de `ActionConfig`, a mesma do `ActionMenu`: `id`, `label`, `icon?`, `onSelect` (ou `href`), `show?`, `disabled?` (texto vira o motivo), `destructive?` (no fim, separada), `loading?` e `confirm?`.",
    },
    children: {
      control: false,
      description:
        "A área que abre o menu pelo clique direito ou pelo toque longo: um elemento DOM, ou componente que repasse props e ref. Focável (`tabIndex={0}`), abre também com Shift+F10 e a tecla de menu.",
    },
    disabled: {
      control: "boolean",
      description: "Desliga o menu: o clique direito volta a abrir o menu do navegador.",
      table: { defaultValue: { summary: "false" } },
    },
    className: { control: "text", description: "Classes da área que abre o menu (a raiz)." },
    classNames: {
      control: false,
      description:
        "Classes por parte (`contextMenuParts`): `popup`, `item`, `icon`, `reason` e `separator`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Abre as ações de um registro no clique direito (mouse) ou no toque longo de meio segundo (toque). No Windows e no Linux, Shift+F10 e a tecla de menu abrem o menu quando a área tem foco; no macOS e no leitor de tela, o caminho é um \`ActionMenu\` à vista com as mesmas ações. Usa as mesmas \`ActionConfig\` do \`ActionMenu\`: a destrutiva vai para o fim, separada, e \`confirm\` pergunta antes de rodar.

**Quando usar**
- Como atalho nas linhas de uma lista ou nos cartões de uma grade, onde a pessoa já espera o clique direito.
- Junto de um \`ActionMenu\` à vista, com as mesmas ações.

**Quando não usar**
- Como único caminho para uma ação: o clique direito não se descobre. Deixe as ações também num \`ActionMenu\` ou botão.
- Sobre texto que a pessoa precisa copiar: o menu toma o lugar do menu do navegador.`,
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const row = canvas.getByText("Pedido #1042 · Marina Costa");

    await userEvent.pointer({ keys: "[MouseRight]", target: row });
    const menu = await body.findByRole("menu");
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Duplicar" }));
    await expect(args.actions[1].onSelect).toHaveBeenCalled();
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument());
  },
});

export const LinhaDePedido = meta.story({
  name: "Linha de pedido",
  parameters: {
    docs: {
      description: {
        story:
          'O clique direito na linha abre as mesmas ações do botão de reticências, que é o caminho do teclado e do leitor de tela (a linha não é focável: uma parada de Tab por linha). "Excluir pedido" fica no fim, separada, e pede confirmação antes de rodar.',
      },
    },
  },
  render: (args) => <OrderList {...args} />,
});

const files = [
  { name: "Contrato Café do Porto.pdf", size: "248 KB", updated: "hoje, 09:12" },
  { name: "Nota fiscal 0042.xml", size: "12 KB", updated: "ontem" },
  { name: "Tabela de preços dezembro.xlsx", size: "1,4 MB", updated: "2 de dez." },
];

export const CartaoDeArquivo = meta.story({
  name: "Cartão de arquivo",
  parameters: {
    docs: {
      description: {
        story:
          'Numa grade de arquivos, o clique direito no cartão abre o menu, e no toque é segurar o cartão por meio segundo. As reticências levam as mesmas ações, para o teclado e o leitor de tela. "Compartilhar" segue desabilitado com o motivo à vista.',
      },
    },
  },
  render: (args) => (
    <div className="grid w-full max-w-[40rem] grid-cols-1 gap-3 sm:grid-cols-3">
      {files.map((file) => (
        <ContextMenu key={file.name} {...args}>
          <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 select-none data-popup-open:ring-2 data-popup-open:ring-ring">
            <span className="flex items-start justify-between gap-2">
              <span className="grid size-10 place-items-center rounded-md bg-muted text-muted-foreground">
                <FileTextIcon aria-hidden className="size-5" />
              </span>
              <ActionMenu actions={args.actions} label={`Ações de ${file.name}`} />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <TruncatedText className="text-ui font-semibold" text={file.name} />
              <span className="text-meta text-muted-foreground">
                <span className="tabular-nums">{file.size}</span> · {file.updated}
              </span>
            </span>
          </div>
        </ContextMenu>
      ))}
    </div>
  ),
  args: {
    actions: [
      { id: "download", label: "Baixar", icon: <DownloadIcon />, onSelect: fn() },
      { id: "rename", label: "Renomear", icon: <PencilIcon />, onSelect: fn() },
      {
        id: "share",
        label: "Compartilhar",
        icon: <Share2Icon />,
        disabled: "Arquivo de contrato só sai pelo setor jurídico.",
        onSelect: fn(),
      },
      {
        id: "delete",
        label: "Excluir arquivo",
        icon: <Trash2Icon />,
        destructive: true,
        confirm: { title: "Excluir o arquivo?", confirmLabel: "Excluir arquivo" },
        onSelect: fn(),
      },
    ],
  },
});

export const Desabilitado = meta.story({
  name: "Desabilitado",
  parameters: {
    docs: {
      description: {
        story:
          "Com `disabled`, o clique direito abre o menu do navegador: use quando a área está em edição ou bloqueada.",
      },
    },
  },
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.pointer({
      keys: "[MouseRight]",
      target: canvas.getByText("Pedido #1042 · Marina Costa"),
    });
    await expect(body.queryByRole("menu")).not.toBeInTheDocument();
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` põe classes nas partes (`popup`, `item`, `icon`, `reason` e `separator`, as mesmas do `ActionMenu`, listadas em `contextMenuParts`), somadas às do kit: aqui o menu fica mais largo, os itens mais altos e o ícone ganha a cor da marca. A raiz, a área que abre o menu, segue no `className`. As mesmas chaves valem nos padrões (chave `ContextMenu`).",
      },
    },
  },
  args: {
    className: "shadow-sm",
    classNames: { popup: "min-w-72", item: "sm:min-h-10", icon: "text-brand" },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Na largura do celular (390px), segurar a linha por meio segundo abre o menu, com itens de 44px de altura; as reticências de cada linha levam as mesmas ações. Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  render: (args) => <OrderList {...args} />,
});
