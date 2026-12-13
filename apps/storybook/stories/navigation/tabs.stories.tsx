import { useState } from "react";
import {
  BellIcon,
  CreditCardIcon,
  FileTextIcon,
  HistoryIcon,
  MessageSquareIcon,
  PackageIcon,
  ReceiptIcon,
  RotateCcwIcon,
  StoreIcon,
  TruckIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";

import { expect, userEvent, waitFor, within } from "storybook/test";

import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Tabs, type TabConfig } from "@geminexus/reactify/components/navigation/tabs/tabs";
import preview from "../../.storybook/preview";

/** Painel simples de exemplo: um parágrafo. */
function Panel({ children }: { children: string }) {
  return <p className="py-4 text-body">{children}</p>;
}

/** As seções de um pedido, com ícone e contagem. */
const orderTabs: TabConfig[] = [
  {
    value: "summary",
    label: "Resumo",
    icon: <FileTextIcon />,
    content: <Panel>Pedido feito em 12/03, pago no cartão, entrega prevista para 18/03.</Panel>,
  },
  {
    value: "items",
    label: "Itens",
    icon: <PackageIcon />,
    count: 12,
    content: <Panel>12 itens em 3 volumes.</Panel>,
  },
  {
    value: "payment",
    label: "Pagamento",
    icon: <CreditCardIcon />,
    content: <Panel>Cartão final 4021, em 3 parcelas sem juros.</Panel>,
  },
  {
    value: "shipping",
    label: "Entrega",
    icon: <TruckIcon />,
    content: <Panel>Saiu do centro de distribuição; chega em 2 dias úteis.</Panel>,
  },
  {
    value: "history",
    label: "Histórico",
    icon: <HistoryIcon />,
    count: 1284,
    content: <Panel>1.284 eventos desde a criação do pedido.</Panel>,
  },
];

/** Muitas seções de um cliente: a lista não cabe e rola, com os botões nas pontas. */
const customerTabs: TabConfig[] = [
  { value: "profile", label: "Perfil", icon: <UserIcon /> },
  { value: "orders", label: "Pedidos", icon: <PackageIcon />, count: 48 },
  { value: "invoices", label: "Faturas", icon: <ReceiptIcon />, count: 7 },
  { value: "returns", label: "Devoluções", icon: <RotateCcwIcon />, count: 2 },
  { value: "messages", label: "Mensagens", icon: <MessageSquareIcon />, count: 135 },
  { value: "addresses", label: "Endereços de entrega" },
  { value: "payment", label: "Formas de pagamento" },
  { value: "notes", label: "Anotações internas" },
  { value: "history", label: "Histórico de alterações", icon: <HistoryIcon /> },
].map((tab) => ({ ...tab, content: <Panel>{`Seção ${tab.label} do cliente.`}</Panel> }));

/** Seção de configuração: título e texto de apoio. */
function Section({ title, children }: { title: string; children: string }) {
  return (
    <div className="flex flex-col gap-1 py-1">
      <h3 className="text-title">{title}</h3>
      <p className="max-w-prose text-body text-muted-foreground">{children}</p>
    </div>
  );
}

/** Configurações de uma loja: seções longas, que pedem a lista ao lado. */
const storeSettingsTabs: TabConfig[] = [
  {
    value: "store",
    label: "Dados da loja",
    icon: <StoreIcon />,
    text: "Nome fantasia, CNPJ e endereço que aparecem nas faturas e nos e-mails enviados aos clientes.",
  },
  {
    value: "shipping",
    label: "Entregas",
    icon: <TruckIcon />,
    count: 3,
    text: "Três transportadoras ativas. O prazo mostrado no carrinho soma o tempo de separação do estoque.",
  },
  {
    value: "payments",
    label: "Pagamentos",
    icon: <CreditCardIcon />,
    text: "Cartão em até 6 parcelas sem juros, boleto com vencimento em 3 dias e Pix com baixa automática.",
  },
  {
    value: "notifications",
    label: "Notificações",
    icon: <BellIcon />,
    text: "Avisos de pedido novo, estoque baixo e fatura vencida, por e-mail ou no painel.",
  },
  {
    value: "team",
    label: "Equipe",
    icon: <UsersIcon />,
    count: 8,
    disabled: true,
    text: "Oito pessoas com acesso ao painel da loja.",
  },
].map(({ text, ...tab }) => ({ ...tab, content: <Section title={tab.label}>{text}</Section> }));

const meta = preview.meta({
  title: "Navegação/Tabs",
  component: Tabs,
  args: {
    label: "Seções do pedido",
    variant: "line",
    grow: false,
    keepMounted: "visited",
    direction: "horizontal",
    align: "start",
    tabs: orderTabs,
  },
  argTypes: {
    label: { control: "text", description: "Nome acessível da lista de abas." },
    variant: {
      control: "inline-radio",
      options: ["line", "pill"],
      table: { defaultValue: { summary: "line" } },
      description:
        "`line`: fio sob a aba ativa (o padrão). `pill`: abas em pílula, a ativa preenchida; para filtros de uma lista ou um conjunto curto de visões.",
    },
    grow: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "As abas dividem a largura toda da lista.",
    },
    tabs: {
      control: "object",
      description:
        'Abas: `value`, `label`, `icon?`, `count?` (entra no nome acessível: "Itens, 12"), `disabled?`, `content?`, `href?` (a aba vira link) e `exact?`.',
    },
    value: {
      control: false,
      description:
        "Controlado; vence a rota. Sem ele vale a aba de `href` que casa o `currentPath` e, senão, a escolhida.",
    },
    defaultValue: {
      control: "text",
      description:
        "Aba inicial sem controlar. Desabilitada ou inexistente avisa e cai na primeira habilitada.",
    },
    onValueChange: { action: "onValueChange" },
    keepMounted: {
      control: "inline-radio",
      options: ["visited", true, false],
      table: { defaultValue: { summary: '"visited"' } },
      description:
        "Painéis montados fora da aba ativa: `visited` (os já abertos; o que foi digitado sobrevive), `true` (todos) ou `false` (só o ativo).",
    },
    direction: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      table: { defaultValue: { summary: "horizontal" } },
      description:
        '`vertical`: lista à esquerda do painel, com as setas de cima e de baixo. Com o contêiner abaixo de `md` (768px) volta à horizontal. Aceita valor por breakpoint (`{ base: "horizontal", lg: "vertical" }`), trocado na hidratação.',
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      table: { defaultValue: { summary: "start" } },
      description:
        "Posição das abas na lista horizontal. Sem efeito com `grow`; na vertical, só vale quando a lista cai para a horizontal num contêiner estreito. Com estouro, a lista rola a partir do início.",
    },
    slots: {
      control: false,
      description:
        "`tab`: conteúdo de cada aba; recebe `{ tab, active }` e o padrão, para embrulhá-lo (um selo, por exemplo). Ver a story Variantes.",
    },
    className: { control: false, description: "Classes da raiz (lista e painéis)." },
    classNames: {
      control: false,
      description:
        "Classes por parte: `list`, `tab`, `count`, `panel` e `scrollButton` (`tabsParts`). Ver a story Customizado.",
    },
  },
  parameters: {
    // Largura da tela inteira: com `centered`, a raiz toma a largura do
    // conteúdo e a lista nunca estoura.
    layout: "padded",
    docs: {
      description: {
        component:
          "Abas a partir de uma lista de configuração; a lista rola quando não cabe, e o painel aberto fica montado.",
      },
    },
  },
});

export const Playground = meta.story({
  // Integração no navegador, só pelo teclado: a seta leva o foco à aba
  // vizinha, Enter a ativa e o painel dela aparece.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("tab", { name: "Resumo" }).focus();

    await userEvent.keyboard("{ArrowRight}");
    const items = canvas.getByRole("tab", { name: "Itens, 12" });
    await expect(items).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(items).toHaveAttribute("aria-selected", "true");
    // Com movimento, o painel anterior ainda sai (inerte) por um instante.
    await waitFor(() =>
      expect(canvas.getByRole("tabpanel")).toHaveTextContent("12 itens em 3 volumes."),
    );
  },
});

const invoiceViews: TabConfig[] = [
  { value: "open", label: "Em aberto", count: 23 },
  { value: "overdue", label: "Vencidas", count: 4 },
  { value: "paid", label: "Pagas", count: 312 },
];

/** Um selo "Novo" na aba de devoluções, pelo `slots.tab`. */
const newBadgeSlots: React.ComponentProps<typeof Tabs>["slots"] = {
  tab: ({ tab }, renderDefault) => (
    <>
      {renderDefault()}
      {tab.value === "returns" && (
        <>
          {" "}
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        </>
      )}
    </>
  ),
};

const variants = [
  { name: "underline", props: { tabs: orderTabs.slice(0, 4) } },
  { name: "pill", props: { tabs: invoiceViews, variant: "pill" } },
  { name: "grow", props: { tabs: invoiceViews, grow: true } },
  { name: "pill + grow", props: { tabs: invoiceViews, variant: "pill", grow: true } },
  { name: 'align="center"', props: { tabs: invoiceViews, align: "center" } },
  {
    name: "slots.tab",
    props: {
      tabs: [
        ...orderTabs.slice(0, 2),
        { value: "returns", label: "Devoluções", icon: <RotateCcwIcon /> },
      ],
      slots: newBadgeSlots,
    },
  },
  { name: "vertical", props: { tabs: storeSettingsTabs, direction: "vertical" } },
] satisfies { name: string; props: Partial<React.ComponentProps<typeof Tabs>> }[];

export const Variantes = meta.story({
  render: () => (
    <div className="flex flex-col gap-8">
      {variants.map(({ name, props }) => (
        <div key={name} className="flex flex-col gap-2">
          <span className="font-mono text-meta text-muted-foreground">{name}</span>
          <Tabs {...props} label={`Abas ${name}`} />
        </div>
      ))}
    </div>
  ),
});

export const CorDaAbaAtiva = meta.story({
  name: "Cor da aba ativa",
  render: () => (
    <div className="flex flex-col gap-6">
      <Tabs label="Faturas em pílula" tabs={invoiceViews} variant="pill" />
      <Tabs label="Faturas no fio" tabs={invoiceViews} />
      <Tabs label="Faturas sem cor" tabs={invoiceViews} variant="pill" color="neutral" />
      <Tabs label="Faturas em verde" tabs={invoiceViews} variant="pill" color="#0f766e" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "color pinta a aba ativa (padrão primary): a pílula cheia com o texto em contraste, ou o fio e o texto no tom; neutral é o desenho sem cor.",
      },
    },
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("tablist", { name: "Faturas em pílula" });
    const indicator = list.querySelector("[data-slot=tabs-indicator]") as HTMLElement;
    const probe = document.createElement("span");
    probe.style.color = "var(--primary)";
    list.append(probe);
    const primary = getComputedStyle(probe).color;
    probe.remove();
    // A pílula ativa é a cor primária.
    await expect(getComputedStyle(indicator).backgroundColor).toBe(primary);
    const free = canvas.getByRole("tablist", { name: "Faturas em verde" });
    const freeIndicator = free.querySelector("[data-slot=tabs-indicator]") as HTMLElement;
    await expect(getComputedStyle(freeIndicator).backgroundColor).toBe("rgb(15, 118, 110)");
  },
});

/** A ordenação da lista na ponta final da faixa de abas. */
function SortAtEnd() {
  const [order, setOrder] = useState("Mais recentes");
  return (
    <Tabs
      label="Pedidos do cliente"
      tabs={invoiceViews}
      classNames={{ listFrame: "sticky top-0 z-10 bg-background" }}
      slots={{
        end: () => (
          <button
            type="button"
            className="text-ui whitespace-nowrap text-muted-foreground underline"
            onClick={() =>
              setOrder((v) => (v === "Mais recentes" ? "Maior valor" : "Mais recentes"))
            }
          >
            {order}
          </button>
        ),
      }}
    />
  );
}

export const ConteudoNoFim = meta.story({
  name: "Conteúdo no fim da faixa",
  render: () => <SortAtEnd />,
  parameters: {
    docs: {
      description: {
        story:
          "slots.end põe um controle na ponta final da faixa, na mesma linha das abas, e ele fica preso junto com a faixa.",
      },
    },
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("tablist", { name: "Pedidos do cliente" });
    const end = canvas.getByRole("button", { name: "Mais recentes" });
    const frame = list.parentElement as HTMLElement;
    const listBox = list.getBoundingClientRect();
    const endBox = end.getBoundingClientRect();
    // Na mesma linha, depois das abas, encostado no fim da faixa.
    await expect(endBox.left).toBeGreaterThanOrEqual(listBox.right - 1);
    await expect(Math.abs(endBox.right - frame.getBoundingClientRect().right)).toBeLessThanOrEqual(
      1,
    );
    await expect(endBox.top).toBeLessThan(listBox.bottom);
  },
});

export const MuitasAbas = meta.story({
  name: "Muitas abas (rola com botões)",
  args: { label: "Seções do cliente", tabs: customerTabs },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

export const ComDesabilitada = meta.story({
  name: "Com aba desabilitada",
  args: {
    label: "Seções da tarefa",
    tabs: [
      {
        value: "details",
        label: "Detalhes",
        content: <Panel>Revisar o contrato do fornecedor.</Panel>,
      },
      { value: "comments", label: "Comentários", count: 3 },
      { value: "attachments", label: "Anexos", disabled: true },
    ],
  },
});

export const VerticalColunaEstreita = meta.story({
  name: "Vertical numa coluna estreita",
  args: { label: "Configurações da loja", direction: "vertical", tabs: storeSettingsTabs },
  decorators: [
    (Story) => (
      <div className="max-w-sm rounded-lg border border-border p-3">
        <Story />
      </div>
    ),
  ],
  // Numa coluna de 384px, mesmo em tela larga, a vertical volta à horizontal.
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("tablist")).not.toHaveAttribute("aria-orientation", "vertical"),
    );
  },
});

const orderLinkTabs: TabConfig[] = [
  {
    value: "summary",
    label: "Resumo",
    href: "/pedidos/42",
    exact: true,
    content: <Panel>Pedido 42, pago no cartão, entrega prevista para 18/03.</Panel>,
  },
  {
    value: "items",
    label: "Itens",
    href: "/pedidos/42/itens",
    count: 12,
    content: <Panel>12 itens em 3 volumes.</Panel>,
  },
  {
    value: "payment",
    label: "Pagamento",
    href: "/pedidos/42/pagamento",
    content: <Panel>Cartão final 4021, em 3 parcelas sem juros.</Panel>,
  },
];

/** Vitrine sem router: o clique no link só troca o `currentPath` do provider. */
function LinkedTabs() {
  const [path, setPath] = useState("/pedidos/42/itens");
  return (
    <KitProvider
      currentPath={path}
      linkRenderer={(href, children, props) => (
        <a
          href={href}
          {...props}
          onClick={(event) => {
            event.preventDefault();
            props.onClick?.(event);
            setPath(href);
          }}
        >
          {children}
        </a>
      )}
    >
      <Tabs label="Seções do pedido" tabs={orderLinkTabs} />
    </KitProvider>
  );
}

export const ComLinks = meta.story({
  name: "Com links (ativa pela rota)",
  render: () => <LinkedTabs />,
  // A aba cujo `href` casa o `currentPath` fica ativa; o clique troca a rota.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Itens, 12" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(canvas.getByRole("tab", { name: "Resumo" }));
    await waitFor(() =>
      expect(canvas.getByRole("tab", { name: "Resumo" })).toHaveAttribute("aria-selected", "true"),
    );
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em `tab`, `count` e `panel`, e `className` na raiz.",
      },
    },
  },
  args: {
    label: "Seções do pedido",
    tabs: orderTabs,
    className: "rounded-lg border border-border p-3",
    classNames: {
      tab: "uppercase tracking-wide",
      count: "font-semibold text-foreground",
      panel: "mt-2 border-t border-border px-1",
    },
  },
});

export const Celular = meta.story({
  name: "Celular (lista rola)",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { label: "Seções do cliente", tabs: customerTabs },
});

export const NoPaiFlexEGrade = meta.story({
  name: "Num pai flex e numa grade",
  args: { label: "Seções do cliente", tabs: customerTabs },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-6">
      <div data-testid="pai-flex" className="flex gap-3 rounded-lg border border-border p-3">
        <Tabs {...args} className="flex-1" />
      </div>
      <div
        data-testid="pai-grade"
        className="grid place-items-center rounded-lg border border-border p-3"
      >
        <Tabs {...args} />
      </div>
    </div>
  ),
  // Sem `min-w-0` no app, a lista rola por dentro e as Tabs não empurram o pai.
  play: async ({ canvas }) => {
    for (const id of ["pai-flex", "pai-grade"]) {
      const frame = canvas.getByTestId(id);
      await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth);
    }
  },
});
