import { useState } from "react";
import { PackageIcon, RotateCcwIcon, TruckIcon } from "lucide-react";

import { expect, userEvent, waitFor, within } from "storybook/test";

import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { Tabs, type TabConfig } from "@geminexus/reactify/components/navigation/tabs/tabs";
import { customerTabs, orderTabs, Panel, storeSettingsTabs } from "./tabs-examples";
import preview from "../../.storybook/preview";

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
        "`tab`: conteúdo de cada aba; recebe `{ tab, active }` e o padrão, para embrulhá-lo (um selo, por exemplo). Ver a story Com selo.",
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
        component: `Abas a partir de uma lista de configuração.

**Quando usar**
- Seções irmãs da mesma entidade, que a pessoa alterna sem perder o contexto.

**Quando não usar**
- Para etapas em sequência: use \`Stepper\`.
- Para destinos diferentes do app: use a navegação principal.

**Largura e tela**
- A rolagem não depende de breakpoint: sempre que as abas não cabem na
  largura (muitas abas ou tela estreita), a lista rola na horizontal, com o
  gesto de arrastar ou rolar e com os botões "Abas anteriores" e "Próximas
  abas" nas pontas. Cada botão aparece só enquanto há abas escondidas do seu
  lado: no início, só "Próximas"; no fim, só "Anteriores".
- Trocar de aba traz a ativa para a vista rolando só a lista, sem mover a
  página.
- Abaixo de \`md\` (768px), cada aba tem 44px de altura (alvo de toque); a
  partir de \`md\`, 36px.
- \`direction="vertical"\` põe a lista à esquerda do painel com o contêiner
  (a largura da raiz) a partir de \`md\`; num contêiner abaixo disso, ela
  volta para cima do painel, mesmo em tela larga.

**Painéis**
- O painel já aberto fica montado ao trocar de aba (\`keepMounted\`, padrão
  \`"visited"\`): o que a pessoa digitou nele não se perde, e o painel nunca
  aberto não monta.`,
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

export const Pilula = meta.story({
  name: "Pílula",
  args: {
    variant: "pill",
    label: "Visões das faturas",
    tabs: [
      { value: "open", label: "Em aberto", count: 23 },
      { value: "overdue", label: "Vencidas", count: 4 },
      { value: "paid", label: "Pagas", count: 312 },
      { value: "canceled", label: "Canceladas" },
    ],
  },
});

export const Grow = meta.story({
  name: "Largura toda (grow)",
  args: {
    grow: true,
    label: "Período do relatório",
    tabs: [
      { value: "day", label: "Dia", content: <Panel>Vendas de hoje.</Panel> },
      { value: "week", label: "Semana", content: <Panel>Vendas dos últimos 7 dias.</Panel> },
      { value: "month", label: "Mês", content: <Panel>Vendas dos últimos 30 dias.</Panel> },
    ],
  },
});

export const PilulaGrow = meta.story({
  name: "Pílula com largura toda",
  args: {
    variant: "pill",
    grow: true,
    label: "Modo de entrega",
    tabs: [
      { value: "delivery", label: "Entrega", icon: <TruckIcon /> },
      { value: "pickup", label: "Retirada na loja", icon: <PackageIcon /> },
    ],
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

export const MuitasAbasPilula = meta.story({
  name: "Muitas abas em pílula",
  args: { label: "Seções do cliente", variant: "pill", tabs: customerTabs },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

export const SoTexto = meta.story({
  name: "Só texto",
  args: {
    label: "Seções do produto",
    tabs: [
      {
        value: "description",
        label: "Descrição",
        content: <Panel>Caneca de cerâmica, 350 ml.</Panel>,
      },
      {
        value: "specs",
        label: "Especificações",
        content: <Panel>Vai ao micro-ondas e à lava-louças.</Panel>,
      },
      { value: "reviews", label: "Avaliações", count: 89, content: <Panel>Nota média 4,7.</Panel> },
    ],
  },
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

export const Vertical = meta.story({
  args: { label: "Configurações da loja", direction: "vertical", tabs: storeSettingsTabs },
  parameters: {
    docs: {
      description: {
        story:
          '`direction="vertical"`: a lista fica à esquerda do painel e as setas de cima e de baixo percorrem as abas. Com o contêiner (a largura da raiz das Tabs) abaixo de `md` (768px), a lista volta para cima do painel e rola na horizontal, mesmo em tela larga (stories Vertical numa coluna estreita e Vertical no celular).',
      },
    },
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
  parameters: {
    docs: {
      description: {
        story:
          "Numa coluna de 384px, mesmo em tela larga, a vertical mede o contêiner e volta à horizontal: a lista em coluna espremeria o painel.",
      },
    },
  },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("tablist")).not.toHaveAttribute("aria-orientation", "vertical"),
    );
  },
});

export const VerticalCelular = meta.story({
  name: "Vertical no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { label: "Configurações da loja", direction: "vertical", tabs: storeSettingsTabs },
});

export const Centralizadas = meta.story({
  args: {
    label: "Visões do estoque",
    align: "center",
    tabs: [
      { value: "all", label: "Todos", count: 1240, content: <Panel>1.240 produtos.</Panel> },
      {
        value: "low",
        label: "Estoque baixo",
        count: 18,
        content: <Panel>18 produtos abaixo do mínimo.</Panel>,
      },
      {
        value: "out",
        label: "Esgotados",
        count: 5,
        content: <Panel>5 produtos sem unidades.</Panel>,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          '`align="center"` centraliza as abas na lista (também há `end`). Se a lista estoura, ela rola a partir do início, sem cortar a primeira aba.',
      },
    },
  },
});

export const ComSelo = meta.story({
  name: "Com selo",
  args: {
    label: "Seções do pedido",
    tabs: [
      ...orderTabs.slice(0, 3),
      {
        value: "returns",
        label: "Devoluções",
        icon: <RotateCcwIcon />,
        content: <Panel>Peça a devolução de um ou mais itens em até 30 dias.</Panel>,
      },
    ],
    slots: {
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
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          '`slots.tab` embrulha o conteúdo padrão da aba (ícone, rótulo e contagem) e recebe `{ tab, active }`: aqui um selo "Novo" na aba de devoluções. O texto do selo entra no nome acessível ("Devoluções Novo").',
      },
    },
  },
});

/** Controlado: a tela guarda a aba e pode trocá-la de fora; a ativa entra na vista. */
function ControlledTabs() {
  const [value, setValue] = useState("profile");
  return (
    <div className="flex max-w-xl flex-col gap-3">
      <Button className="self-start" onClick={() => setValue("history")}>
        Ir para o histórico
      </Button>
      <Tabs label="Seções do cliente" tabs={customerTabs} value={value} onValueChange={setValue} />
    </div>
  );
}

export const Controlado = meta.story({
  name: "Controlado (troca de fora)",
  render: () => <ControlledTabs />,
  parameters: {
    docs: {
      description: {
        story:
          'A tela guarda a aba (`value` + `onValueChange`) e pode trocá-la de fora, como o botão acima. A aba ativa entra na vista com `scrollIntoView({ inline: "nearest", block: "nearest" })`: com a lista à vista, só ela rola; com a lista fora da vista (rolada para fora da tela), o `block: "nearest"` rola a página o mínimo para mostrá-la.',
      },
    },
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
  parameters: {
    docs: {
      description: {
        story:
          "Aba com `href` é desenhada pelo `linkRenderer` do kit e segue sendo uma aba. Com `currentPath` no `KitProvider`, a aba cujo `href` casa a rota fica ativa (a de `href` mais longo; `exact` só casa o caminho igual, como o Resumo). Aqui a vitrine não tem router: o clique só troca o `currentPath`. O `value` controlado vence a rota.",
      },
    },
  },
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
        story:
          "Classes por parte com `classNames` (`list`, `tab`, `count`, `panel` e `scrollButton`, em `tabsParts`), somadas às do kit: aqui as abas ficam em caixa alta, a contagem ganha destaque e o painel ganha recuo e fio no topo. A raiz segue no `className`. A altura da aba muda em 768px (`md`): para vencer, use a mesma variante (`md:h-12`). As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Tabs`); no conflito, vence a da instância. O contraste das classes trocadas é de quem as passa.",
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

export const PorBreakpoint = meta.story({
  name: "Por breakpoint",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    label: "Configurações da loja",
    direction: { base: "horizontal", lg: "vertical" },
    tabs: storeSettingsTabs,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Abre em 390px. `direction={{ base: "horizontal", lg: "vertical" }}`: no celular e no tablet a lista fica sobre o painel e rola; a partir de 1024px (`lg`) vai para a esquerda, e as setas de cima e de baixo passam a andar. A troca é JS, na hidratação (no servidor, a da `base`).',
      },
    },
  },
});

export const CelularPilula = meta.story({
  name: "Celular em pílula",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { label: "Seções do pedido", variant: "pill", tabs: orderTabs },
});
