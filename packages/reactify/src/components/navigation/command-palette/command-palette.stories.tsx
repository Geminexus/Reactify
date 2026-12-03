import { useState } from "react";
import { FilePlusIcon, SendIcon, SettingsIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "../../actions/button/button";
import { CommandPalette } from "./command-palette";
import preview from "../../../../../../apps/docs/.storybook/preview";

const meta = preview.meta({
  title: "Navegação/CommandPalette",
  component: CommandPalette,
  args: {
    open: false,
    onOpenChange: fn(),
    recent: ["settings", "send"],
    groups: [
      {
        id: "orders",
        label: "Pedidos",
        items: [
          {
            id: "send",
            label: "Enviar pedido",
            icon: <SendIcon />,
            shortcut: ["Ctrl", "Enter"],
            onSelect: fn(),
          },
          {
            id: "new",
            label: "Criar pedido",
            icon: <ShoppingCartIcon />,
            shortcut: ["Ctrl", "Shift", "N"],
            onSelect: fn(),
          },
        ],
      },
      {
        id: "files",
        label: "Arquivos",
        items: [{ id: "upload", label: "Enviar arquivo", icon: <FilePlusIcon />, onSelect: fn() }],
      },
      {
        id: "account",
        label: "Conta",
        items: [
          {
            id: "settings",
            label: "Abrir configurações",
            icon: <SettingsIcon />,
            shortcut: ["Ctrl", ","],
            onSelect: fn(),
          },
          { id: "members", label: "Gerenciar membros", icon: <UsersIcon />, onSelect: fn() },
        ],
      },
    ],
  },
  argTypes: {
    open: { control: "boolean", description: "Estado controlado." },
    onOpenChange: { action: "onOpenChange" },
    groups: {
      control: "object",
      description:
        "Grupos (`id`, `label`, `items`). Cada item é uma `ActionConfig` com `shortcut` opcional; `show: false` oculta.",
    },
    recent: {
      control: "object",
      description:
        "Ids dos comandos recentes, do mais novo ao mais antigo; vão ao grupo Recentes, no topo, sem repetir no grupo de origem.",
    },
    placeholder: {
      control: "text",
      table: { defaultValue: { summary: "Buscar ação…" } },
      description: "Texto do campo de busca.",
    },
    shortcut: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description: "Liga o atalho Ctrl+K / ⌘K.",
    },
    className: { control: false, description: "Classes do popup (o quadro do diálogo)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `input`, `close`, `list`, `group`, `item`, `empty` e `shortcut` (`commandPaletteParts`). Ver a story Customizado.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Busca e executa ações de qualquer ponto. Ctrl+K / ⌘K abre e fecha (também com o foco num campo); o botão Fechar, Esc ou clique fora fecham, e o foco volta para onde estava. Enter executa o comando ativo e fecha.

Os comandos usados por último (\`recent\`) sobem para o grupo Recentes, sem repetir no grupo de origem. O atalho de cada comando (\`shortcut\`) só aparece: quem o liga é o app.

**Responsividade**
- Abaixo de 768px de tela (\`md\`), a caixa fica a 16px do topo, longe do teclado virtual; a partir de 768px, desce para um terço da altura.
- A partir de 640px (\`sm\`), a caixa tem no máximo 576px de largura; abaixo disso, ocupa a largura da tela menos a margem.
- Os itens têm 44px de altura abaixo de 768px e 36px a partir de 768px.

**Quando usar**
- Muitas ações espalhadas pelo app que a pessoa conhece pelo nome.

**Quando não usar**
- Para poucas ações de um item: use \`ActionMenu\`.`,
      },
    },
  },
});

/** Paleta com estado de verdade: o atalho, o Esc e o clique fora funcionam na vitrine. */
function StatefulRender({
  initialOpen,
  ...args
}: React.ComponentProps<typeof CommandPalette> & { initialOpen: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <>
      <Button variant="outlined" color="neutral" onClick={() => setOpen(true)}>
        Abrir paleta (Ctrl+K)
      </Button>
      <CommandPalette
        {...args}
        open={open}
        onOpenChange={(next) => {
          args.onOpenChange(next);
          setOpen(next);
        }}
      />
    </>
  );
}

/** Aberta, com grupos, recentes e atalhos. */
export const Padrao = meta.story({
  name: "Padrão",
  render: (args) => <StatefulRender {...args} initialOpen />,
});

/** Fechada: abre pelo botão ou por Ctrl+K / ⌘K. */
export const PorBotao = meta.story({
  name: "Por botão",
  render: (args) => <StatefulRender {...args} initialOpen={false} />,
  // Integração no navegador: Ctrl+K abre com o foco na busca, Esc fecha e o
  // foco volta ao botão onde estava.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A paleta vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Abrir paleta (Ctrl+K)" });
    button.focus();

    await userEvent.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(body.getByRole("combobox")).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("combobox")).not.toBeInTheDocument());
    await waitFor(() => expect(button).toHaveFocus());
  },
});

/** Uma busca que nada casa: o estado vazio vem das mensagens do kit. */
export const SemResultado = meta.story({
  name: "Sem resultado",
  render: (args) => <StatefulRender {...args} initialOpen />,
  // Sem resultado, a lista (`listbox` do cmdk) fica só com o aviso de vazio e
  // nenhuma opção: o axe cobra um filho `option`. Essa estrutura (aviso dentro
  // da lista) é do próprio cmdk, fora do kit; esta story mostra o vazio de
  // propósito.
  parameters: {
    a11y: { config: { rules: [{ id: "aria-required-children", enabled: false }] } },
  },
  // A paleta vai para um portal no body, fora do canvas da story.
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.type(await body.findByRole("combobox"), "relatório trimestral");
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`input`, `close`, `list`, `group`, `item`, `empty` e `shortcut`, em `commandPaletteParts`), somadas às do kit: aqui o popup ganha moldura, a lista fica mais alta, o campo de busca em negrito e as teclas do atalho em caixa alta. O popup fica no `className`. A posição e a largura mudam em 768px (`md`) e 640px (`sm`): para vencer, use a mesma variante (`md:top-1/4`). As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `CommandPalette`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.",
      },
    },
  },
  args: {
    className: "ring-2 ring-primary-outline md:top-1/4",
    classNames: {
      input: "font-semibold",
      list: "max-h-96",
      group: "pb-1",
      shortcut: "uppercase",
    },
  },
  render: (args) => <StatefulRender {...args} initialOpen />,
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => <StatefulRender {...args} initialOpen />,
});
