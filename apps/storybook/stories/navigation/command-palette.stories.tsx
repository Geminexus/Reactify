import { useEffect, useRef, useState } from "react";
import {
  FilePlusIcon,
  FileTextIcon,
  PackageIcon,
  SendIcon,
  SettingsIcon,
  ShoppingCartIcon,
  Trash2Icon,
  TruckIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  CommandPalette,
  type CommandGroupConfig,
} from "@geminexus/reactify/components/navigation/command-palette/command-palette";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navegação/CommandPalette",
  component: CommandPalette,
  args: {
    defaultOpen: true,
    onOpenChange: fn(),
    onSearchChange: fn(),
    trigger: (
      <Button variant="outlined" color="neutral">
        Abrir paleta (Ctrl+K)
      </Button>
    ),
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
            keywords: ["novo", "adicionar"],
            onSelect: fn(),
          },
        ],
      },
      {
        id: "files",
        label: "Arquivos",
        items: [
          {
            id: "upload",
            label: "Enviar arquivo",
            icon: <FilePlusIcon />,
            keywords: ["anexar", "upload"],
            onSelect: fn(),
          },
        ],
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
            keywords: ["preferências", "ajustes"],
            onSelect: fn(),
          },
          { id: "members", label: "Gerenciar membros", icon: <UsersIcon />, onSelect: fn() },
        ],
      },
    ],
  },
  argTypes: {
    open: { control: "boolean", description: "Paleta aberta (controlado)." },
    defaultOpen: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Começa aberta (não controlado). Vale só na montagem.",
    },
    onOpenChange: { action: "onOpenChange" },
    trigger: {
      control: false,
      description:
        "Elemento que abre a paleta (um `Button`). O `onClick` dele roda antes; com `preventDefault`, não abre.",
    },
    groups: {
      control: "object",
      description:
        "Grupos (`id`, `label`, `items`). Cada item é uma `ActionConfig` com `shortcut`, `keywords` (sinônimos da busca, nunca mostrados) e `description` (segunda linha) opcionais; `show: false` oculta.",
    },
    recent: {
      control: "object",
      description:
        "Ids dos comandos recentes, do mais novo ao mais antigo; vão ao grupo Recentes, no topo, sem repetir no grupo de origem.",
    },
    search: { control: "text", description: "Texto da busca (controlado)." },
    defaultSearch: {
      control: "text",
      table: { defaultValue: { summary: '""' } },
      description: "Texto inicial da busca (não controlado).",
    },
    onSearchChange: { action: "onSearchChange" },
    loading: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Busca em andamento: esqueleto de lista no lugar dos comandos.",
    },
    filter: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description:
        "`true` filtra pelo rótulo, `keywords` e `description`, sem caixa nem acento; `false` mostra os grupos como vieram (busca no servidor); uma função decide por item.",
    },
    closeOnSelect: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description: "Fecha a paleta depois de executar um comando.",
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
        component: `Busca e executa ações de qualquer ponto. Ctrl+K / ⌘K abre e fecha (também com o foco num campo), e o \`trigger\` abre por um botão, sem estado no app; o botão Fechar, Esc ou clique fora fecham, e o foco volta para onde estava. Enter executa o comando ativo e fecha (\`closeOnSelect={false}\` mantém aberta).

A busca acha pelo rótulo, pelos sinônimos (\`keywords\`) e pela segunda linha (\`description\`), sem caixa nem acento. Para buscar no servidor, use \`filter={false}\`, \`onSearchChange\` e \`loading\`. Os comandos usados por último (\`recent\`) sobem para o grupo Recentes. O atalho de cada comando (\`shortcut\`) só aparece: quem o liga é o app.

**Responsividade**
- Abaixo de 768px de tela (\`md\`), a caixa fica a 16px do topo, longe do teclado virtual; a partir de 768px, desce para um terço da altura.
- A partir de 640px (\`sm\`), a caixa tem no máximo 576px de largura; abaixo disso, ocupa a largura da tela menos a margem.
- Os itens têm 44px de altura abaixo de 768px e 36px a partir de 768px.

**Quando usar**
- Muitas ações espalhadas pelo app que a pessoa conhece pelo nome.
- Ir direto a um registro (cliente, pedido) buscado no servidor.

**Quando não usar**
- Para poucas ações de um item: use \`ActionMenu\`.`,
      },
    },
  },
});

/** Aberta, com grupos, recentes e atalhos; todos os controles. */
export const Playground = meta.story({});

/** Fechada: abre pelo botão (`trigger`) ou por Ctrl+K / ⌘K, sem estado no app. */
export const PorBotao = meta.story({
  name: "Por botão",
  args: { defaultOpen: false },
  // Integração no navegador: Ctrl+K abre com o foco na busca, Ctrl+K de novo
  // fecha e o foco volta ao botão; o botão abre e Esc fecha.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A paleta vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Abrir paleta (Ctrl+K)" });
    button.focus();

    await userEvent.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(body.getByRole("combobox")).toHaveFocus());
    await userEvent.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(body.queryByRole("combobox")).not.toBeInTheDocument());
    await waitFor(() => expect(button).toHaveFocus());

    await userEvent.click(button);
    await waitFor(() => expect(body.getByRole("combobox")).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("combobox")).not.toBeInTheDocument());
    await waitFor(() => expect(button).toHaveFocus());
  },
});

const describedGroups: CommandGroupConfig[] = [
  {
    id: "orders",
    label: "Pedidos",
    items: [
      {
        id: "new-order",
        label: "Criar pedido",
        description: "Rascunho com o cliente e os produtos",
        icon: <ShoppingCartIcon />,
        shortcut: ["Ctrl", "Shift", "N"],
        keywords: ["novo", "venda"],
        onSelect: fn(),
      },
      {
        id: "track",
        label: "Rastrear entrega",
        description: "Pelo código do pedido ou da transportadora",
        icon: <TruckIcon />,
        keywords: ["frete", "envio"],
        onSelect: fn(),
      },
      {
        id: "delete-order",
        label: "Excluir pedido",
        description: "Só pedidos em rascunho",
        icon: <Trash2Icon />,
        destructive: true,
        keywords: ["remover", "apagar"],
        onSelect: fn(),
      },
    ],
  },
  {
    id: "finance",
    label: "Financeiro",
    items: [
      {
        id: "open-invoices",
        label: "Abrir financeiro",
        description: "Faturas em aberto e vencidas",
        icon: <FileTextIcon />,
        onSelect: fn(),
      },
      {
        id: "issue-invoice",
        label: "Emitir fatura",
        description: "Rascunho a partir de um pedido entregue",
        disabled: "Sem permissão para emitir faturas.",
        icon: <FileTextIcon />,
        onSelect: fn(),
      },
      {
        id: "stock",
        label: "Ajustar estoque",
        description:
          "Entrada, saída ou correção de saldo de um produto em qualquer um dos depósitos cadastrados",
        icon: <PackageIcon />,
        keywords: ["inventário", "saldo"],
        onSelect: fn(),
      },
    ],
  },
];

/** Segunda linha em cada comando; no desabilitado, o motivo vence a descrição. */
export const ComDescricao = meta.story({
  name: "Com descrição",
  args: { recent: [], groups: describedGroups },
  parameters: {
    docs: {
      description: {
        story:
          'A `description` aparece sob o rótulo e entra na busca; `keywords` são sinônimos que não aparecem: "remover" acha "Excluir pedido" e "faturas" acha "Abrir financeiro".',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const input = await body.findByRole("combobox");
    await userEvent.type(input, "remover");
    await waitFor(() => expect(body.getAllByRole("option")).toHaveLength(1));
    await expect(body.getByRole("option", { name: /Excluir pedido/ })).toBeInTheDocument();
    await userEvent.clear(input);
  },
});

const clients = [
  { id: "c-ana", name: "Ana Beatriz Costa", place: "Campinas, SP" },
  { id: "c-bruno", name: "Bruno Almeida", place: "Belo Horizonte, MG" },
  { id: "c-carla", name: "Carla Mendes Ribeiro", place: "Recife, PE" },
  { id: "c-diego", name: "Diego Fernandes", place: "Porto Alegre, RS" },
  { id: "c-elisa", name: "Elisa Nogueira", place: "Curitiba, PR" },
  { id: "c-fabio", name: "Fábio Souza", place: "Salvador, BA" },
  { id: "c-joao", name: "João Pedro Lima", place: "Florianópolis, SC" },
  { id: "c-mariana", name: "Mariana Araújo", place: "São Paulo, SP" },
];

/** O "servidor" de mentira: sem caixa nem acento, como um banco de verdade faria. */
function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function clientGroups(search: string): CommandGroupConfig[] {
  const found = clients.filter((client) =>
    plain(`${client.name} ${client.place}`).includes(plain(search.trim())),
  );
  return [
    {
      id: "clients",
      label: "Clientes",
      items: found.map((client) => ({
        id: client.id,
        label: client.name,
        description: client.place,
        icon: <UserIcon />,
        href: `/clientes/${client.id}`,
      })),
    },
  ];
}

/** O app guarda só o resultado da busca: abrir e fechar seguem na paleta. */
function ServerSearch(args: React.ComponentProps<typeof CommandPalette>) {
  const [groups, setGroups] = useState(() => clientGroups(""));
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <CommandPalette
      {...args}
      groups={groups}
      filter={false}
      loading={loading}
      onSearchChange={(search) => {
        args.onSearchChange?.(search);
        setLoading(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setGroups(clientGroups(search));
          setLoading(false);
        }, 600);
      }}
    />
  );
}

/** Clientes buscados no servidor: a lista vem filtrada, e o esqueleto cobre a espera. */
export const BuscaNoServidor = meta.story({
  name: "Busca no servidor",
  args: { recent: [], placeholder: "Buscar cliente…" },
  parameters: {
    docs: {
      description: {
        story:
          "Com `filter={false}`, a paleta mostra os grupos como vieram; o app busca no `onSearchChange` e liga `loading` enquanto espera (aqui, 600 ms de um servidor de mentira).",
      },
    },
  },
  render: (args) => <ServerSearch {...args} />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.type(await body.findByRole("combobox"), "sao paulo");
    await expect(await body.findByRole("status", { name: "Carregando" })).toBeInTheDocument();
    await waitFor(() => expect(body.getAllByRole("option")).toHaveLength(1), { timeout: 3000 });
    await expect(body.getByRole("option", { name: /Mariana Araújo/ })).toBeInTheDocument();
  },
});

/** A espera parada: o esqueleto de lista anuncia "Carregando". */
export const Carregando = meta.story({
  args: { loading: true, recent: [], filter: false, defaultSearch: "pedido" },
});

/** Uma busca que nada casa: o estado vazio vem das mensagens do kit. */
export const SemResultado = meta.story({
  name: "Sem resultado",
  // Sem resultado, a lista (`listbox` do cmdk) fica só com o aviso de vazio e
  // nenhuma opção: o axe cobra um filho `option`. Essa estrutura (aviso dentro
  // da lista) é do próprio cmdk, fora do kit; esta story mostra o vazio de
  // propósito.
  parameters: {
    a11y: { config: { rules: [{ id: "aria-required-children", enabled: false }] } },
  },
  args: { defaultSearch: "relatório trimestral" },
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
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { recent: [], groups: describedGroups },
});
