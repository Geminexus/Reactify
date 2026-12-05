import {
  ArchiveIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  HistoryIcon,
  LogOutIcon,
  MapPinIcon,
  PencilIcon,
  PrinterIcon,
  SettingsIcon,
  SheetIcon,
  SquareIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  ActionMenu,
  type ActionConfig,
} from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Avatar, AvatarFallback } from "@geminexus/reactify/primitives/avatar";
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
        component: `Reúne as ações de uma entidade atrás do botão de reticências. As ações vêm por configuração; \`show: false\` tira a ação, e \`disabled\` com texto explica por que ela não está disponível.

**Responsividade**
- Abaixo de 640px de tela (\`sm\`), cada item tem 44px de altura, alvo para o polegar; a partir de 640px, 36px.
- O motivo de uma ação desabilitada fica sempre abaixo do rótulo, em qualquer tela, porque tooltip não abre no toque.

**Quando usar**
- Na linha de uma tabela ou no cartão de uma entidade, com três ou mais ações.
- Para as ações que não cabem na \`ActionBar\` (ela usa este menu no "Mais ações").

**Quando não usar**
- Para a ação principal da tela: ela fica à vista, num \`Button\` \`primary\`.
- Para uma ou duas ações: mostre os botões.
- Para escolher um valor (filtro, ordenação): use um select.`,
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
          "`classNames` põe classes nas partes do menu (`popup`, `item`, `icon`, `reason` e `separator`, listadas em `actionMenuParts`), somadas às do kit: aqui a caixa fica mais larga, o ícone do item ganha a cor da marca e o motivo da ação desabilitada vira itálico. A raiz, o botão de reticências, segue no `className`. As mesmas chaves valem nos padrões (chave `ActionMenu`).",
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

export const NaLinhaDaEntrega = meta.story({
  name: "Na linha de uma entrega",
  render: (args) => (
    <div className="flex w-full max-w-[34rem] items-center justify-between gap-4 rounded-md border bg-card px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="text-ui text-foreground">Entrega ENT-2291 · Papelaria Aurora</span>
        <span className="text-meta text-muted-foreground">
          Em rota · 3 volumes · previsão 14h30
        </span>
      </div>
      <ActionMenu {...args} />
    </div>
  ),
  args: {
    actions: [
      { id: "open", label: "Abrir entrega", icon: <HistoryIcon />, onSelect: fn() },
      { id: "track", label: "Ver no mapa", icon: <MapPinIcon />, onSelect: fn() },
      { id: "label", label: "Baixar etiqueta", icon: <DownloadIcon />, onSelect: fn() },
    ],
  },
});

export const EmUmaListaDeContatos = meta.story({
  name: "Em uma lista de contatos",
  parameters: {
    docs: {
      description: {
        story:
          "Cada linha leva o próprio menu; o rótulo acessível diz de quem são as ações, para o leitor de tela distinguir os botões.",
      },
    },
  },
  render: (args) => (
    <ul className="flex w-full max-w-[30rem] flex-col divide-y divide-border rounded-md border bg-card">
      {[
        { name: "Ana Ribeiro", role: "Compras · Mercado Central" },
        { name: "Bruno Tavares", role: "Financeiro · Café do Porto" },
        { name: "Carla Nunes", role: "Diretoria · Papelaria Aurora" },
      ].map((contact) => (
        <li key={contact.name} className="flex items-center justify-between gap-4 px-4 py-2">
          <div className="flex min-w-0 flex-col">
            <span className="text-ui text-foreground">{contact.name}</span>
            <span className="text-meta text-muted-foreground">{contact.role}</span>
          </div>
          <ActionMenu {...args} label={`Ações de ${contact.name}`} />
        </li>
      ))}
    </ul>
  ),
  args: {
    actions: [
      { id: "edit", label: "Editar contato", icon: <PencilIcon />, onSelect: fn() },
      { id: "copy", label: "Copiar e-mail", icon: <CopyIcon />, onSelect: fn() },
      {
        id: "remove",
        label: "Remover contato",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
      },
    ],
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

export const NoAvatar = meta.story({
  name: "No avatar da conta",
  parameters: {
    docs: {
      description: {
        story:
          "O avatar e o nome da pessoa, na barra do topo, como ativador: qualquer elemento clicável serve de `trigger`, e o nome visível é o nome acessível.",
      },
    },
  },
  render: (args) => (
    <div className="flex w-full max-w-[34rem] items-center justify-between gap-4 rounded-lg border bg-card px-4 py-2">
      <span className="text-ui font-semibold">Painel de vendas</span>
      <ActionMenu
        {...args}
        trigger={
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 rounded-full py-1 pr-3 pl-1 text-ui outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent"
          >
            {/* As iniciais repetem o nome ao lado: ficam fora do nome acessível. */}
            <Avatar aria-hidden>
              <AvatarFallback>AR</AvatarFallback>
            </Avatar>
            Ana Ribeiro
            <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground" />
          </button>
        }
      />
    </div>
  ),
  args: {
    actions: [
      { id: "profile", label: "Meu perfil", icon: <UserIcon />, onSelect: fn() },
      { id: "settings", label: "Preferências", icon: <SettingsIcon />, onSelect: fn() },
      { id: "logout", label: "Sair", icon: <LogOutIcon />, destructive: true, onSelect: fn() },
    ],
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
