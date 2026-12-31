import {
  ArchiveIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  HistoryIcon,
  PencilIcon,
  PrinterIcon,
  SheetIcon,
  SquareIcon,
  Trash2Icon,
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  ActionMenu,
  type ActionConfig,
} from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import preview from "../../.storybook/preview";

const customerActions: ActionConfig[] = [
  { id: "edit", label: "Editar cadastro", icon: <PencilIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  { id: "history", label: "Ver pedidos", icon: <HistoryIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
  {
    id: "delete",
    label: "Excluir cliente",
    icon: <Trash2Icon />,
    destructive: true,
    onSelect: fn(),
  },
];

const meta = preview.meta({
  title: "Ações/ActionMenu",
  component: ActionMenu,
  args: {
    // Sem `label`: as reticências usam o `moreActions` das mensagens ("Mais
    // ações"), e o `trigger` com texto usa o próprio texto.
    actions: customerActions,
  },
  argTypes: {
    actions: {
      control: "object",
      description:
        "Lista de `ActionConfig`: `id`, `label`, `icon?`, `onSelect`, `show?`, `disabled?` (texto vira o motivo) e `destructive?`.",
    },
    label: {
      control: "text",
      description:
        "Nome acessível do ativador: o do botão de reticências, ou o `aria-label` de um `trigger` sem nome próprio (só ícone). Num `trigger` com texto, o texto é o nome.",
      table: { defaultValue: { summary: "messages.moreActions" } },
    },
    trigger: {
      control: false,
      description:
        "Elemento que abre o menu no lugar do botão de reticências (`Exportar ▾`, o avatar da conta). Deve renderizar um `<button>`; recebe as props nativas, e os handlers dele e do `ActionMenu` rodam os dois.",
    },
    className: { control: "text", description: "Classes do botão de reticências (a raiz)." },
    classNames: {
      control: false,
      description:
        "Classes por parte (`actionMenuParts`): `popup`, `item`, `icon`, `reason` e `separator`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Reúne as ações de uma entidade atrás do botão de reticências (ou de um `trigger`), com o motivo da ação desabilitada abaixo do rótulo.",
      },
    },
  },
});

export const Playground = meta.story({
  // Integração no navegador, só pelo teclado: Enter abre com o foco no
  // primeiro item, a seta desce, Enter escolhe, o menu fecha e o foco volta
  // ao botão.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // O menu vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Mais ações" });

    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await body.findByRole("menu");
    await waitFor(() =>
      expect(within(menu).getByRole("menuitem", { name: "Editar cadastro" })).toHaveFocus(),
    );

    await userEvent.keyboard("{ArrowDown}");
    await expect(within(menu).getByRole("menuitem", { name: "Duplicar" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(args.actions[1].onSelect).toHaveBeenCalled();
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`actionMenuParts`): caixa mais larga, ícone na cor da marca e motivo em itálico; o botão de reticências segue no `className`.",
      },
    },
  },
  args: {
    className: "tabular-nums",
    classNames: {
      popup: "min-w-72",
      icon: "text-brand",
      reason: "italic",
      separator: "my-2",
    },
  },
});

export const ComMotivo = meta.story({
  name: "Desabilitada com motivo",
  parameters: {
    docs: {
      description: {
        story:
          "No menu o motivo aparece abaixo do rótulo, legível também no celular, onde tooltip não abre.",
      },
    },
  },
  args: {
    actions: [
      { id: "edit", label: "Editar endereço", icon: <PencilIcon />, onSelect: fn() },
      {
        id: "stop",
        label: "Cancelar entrega",
        icon: <SquareIcon />,
        destructive: true,
        disabled: "A entrega já foi concluída.",
        onSelect: fn(),
      },
      {
        id: "download",
        label: "Baixar comprovante",
        icon: <DownloadIcon />,
        disabled: "O comprovante sai depois da assinatura do destinatário.",
        onSelect: fn(),
      },
    ],
  },
});

export const ComAcaoOculta = meta.story({
  name: "Ação oculta por permissão",
  parameters: {
    docs: {
      description: {
        story: "`show: false` tira a ação: quem não pode excluir nem vê a opção.",
      },
    },
  },
  args: {
    actions: customerActions.map((action) =>
      action.id === "delete" ? { ...action, show: false } : action,
    ),
  },
});

export const Exportar = meta.story({
  name: "Ativador livre: Exportar",
  parameters: {
    docs: {
      description: {
        story:
          "`trigger` troca o botão de reticências por qualquer elemento, aqui um `Button` com rótulo e seta. As props nativas passadas ao `ActionMenu` vão para ele.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-full max-w-[34rem] items-center gap-3 rounded-lg border bg-card px-3 py-2">
      <span className="min-w-0 flex-1 text-ui font-semibold">
        <span className="tabular-nums">3</span> pedidos selecionados
      </span>
      <ActionMenu
        {...args}
        trigger={
          <Button variant="outlined" appendIcon={<ChevronDownIcon aria-hidden />}>
            Exportar
          </Button>
        }
      />
    </div>
  ),
  args: {
    actions: [
      { id: "xlsx", label: "Planilha (.xlsx)", icon: <SheetIcon />, onSelect: fn() },
      { id: "csv", label: "CSV", icon: <FileTextIcon />, onSelect: fn() },
      { id: "pdf", label: "PDF para impressão", icon: <PrinterIcon />, onSelect: fn() },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Exportar" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "CSV" }));
    await expect(args.actions[1].onSelect).toHaveBeenCalled();
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument());
  },
});

export const Celular = meta.story({
  tags: ["new"],
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abre na largura do celular (390px). Abra o menu: abaixo de 640px (`sm`) cada item tem 44px de altura, e o motivo da ação desabilitada continua abaixo do rótulo. Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-full items-center justify-between gap-4 rounded-md border bg-card px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="text-ui text-foreground">Fatura 0042 · Papelaria Modelo</span>
        <span className="text-meta text-muted-foreground">Vence em 10 de dezembro</span>
      </div>
      <ActionMenu {...args} label="Ações da fatura 0042" />
    </div>
  ),
  args: {
    actions: [
      { id: "open", label: "Abrir fatura", icon: <HistoryIcon />, onSelect: fn() },
      { id: "download", label: "Baixar boleto", icon: <DownloadIcon />, onSelect: fn() },
      {
        id: "cancel",
        label: "Cancelar fatura",
        disabled: "Fatura já paga não pode ser cancelada.",
        onSelect: fn(),
      },
    ],
  },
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
          'O `onSelect` que devolve uma promessa deixa o item em andamento sozinho: reabra o menu antes de terminar e a ação segue ocupada, com o indicador no lugar do ícone. "Arquivar" avisa o sucesso (`successMessage`); "Reenviar por e-mail" falha, e o aviso de erro usa o `errorMessage` da ação.',
      },
    },
  },
  render: (args) => (
    <div className="flex w-full max-w-[34rem] items-center justify-between gap-4 rounded-md border bg-card px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="text-ui text-foreground">Fatura 0042 · Papelaria Modelo</span>
        <span className="text-meta text-muted-foreground">Vence em 10 de dezembro</span>
      </div>
      <ActionMenu {...args} label="Ações da fatura 0042" />
    </div>
  ),
  args: {
    actions: [
      {
        id: "archive",
        label: "Arquivar fatura",
        icon: <ArchiveIcon />,
        onSelect: () => serverDelay(),
        successMessage: "Fatura 0042 arquivada",
      },
      {
        id: "resend",
        label: "Reenviar por e-mail",
        icon: <FileTextIcon />,
        onSelect: async () => {
          await serverDelay();
          throw new Error("SMTP 554");
        },
        errorMessage: "Não foi possível reenviar a fatura. Tente de novo em instantes.",
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Ações da fatura 0042" });

    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole("menuitem", { name: "Arquivar fatura" }));
    await waitFor(() => expect(body.queryByRole("menu")).not.toBeInTheDocument());
    // Reaberto antes de a promessa terminar, o item segue em andamento.
    await userEvent.click(trigger);
    await expect(await body.findByRole("menuitem", { name: "Arquivar fatura" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    // O aviso entra no DOM transparente e aparece no quadro seguinte: a espera
    // cobre esse quadro (o WebKit entrega o elemento antes de ele aparecer).
    const archived = await body.findByText("Fatura 0042 arquivada", {}, { timeout: 4000 });
    await waitFor(() => expect(archived).toBeVisible());
  },
});
