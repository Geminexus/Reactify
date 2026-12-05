import {
  BoldIcon,
  DownloadIcon,
  InfoIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  SaveIcon,
} from "lucide-react";

import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives/kbd";
import { Tooltip } from "@geminexus/reactify/components/overlay/tooltip/tooltip";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Overlay/Tooltip",
  component: Tooltip,
  args: { content: "Baixar a nota fiscal do pedido", side: "top", children: <span /> },
  argTypes: {
    content: { control: "text", description: "Texto curto da dica." },
    side: {
      control: "inline-radio",
      options: ["top", "right", "bottom", "left"],
      table: { defaultValue: { summary: "top" } },
      description: "Lado preferido; inverte se faltar espaço.",
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      table: { defaultValue: { summary: "center" } },
      description: "Alinhamento do balão no lado escolhido.",
    },
    delay: {
      control: { type: "number", min: 0, step: 100 },
      table: { defaultValue: { summary: "300" } },
      description: "Atraso de abertura em ms (comportamento, não animação).",
    },
    openOnClick: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Abre também no clique e no toque, onde não há hover.",
    },
    disabled: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Desliga a dica sem tirar o elemento da árvore.",
    },
    open: { control: false, description: "Estado controlado opcional." },
    defaultOpen: {
      control: false,
      table: { defaultValue: { summary: "false" } },
      description: "Estado inicial sem `open` (lido só na montagem).",
    },
    onOpenChange: { action: "onOpenChange" },
    className: {
      control: "text",
      description: "Classes extras no balão (cor e estilo, com tokens).",
    },
    classNames: { control: "object", description: "Classes da seta: `arrow`." },
    children: { control: false, description: "O elemento interativo que ancora a dica." },
  },
  parameters: {
    docs: {
      description: {
        component: `Dica ao passar o mouse ou focar com o teclado.

**Quando usar**
- Explicar um botão só de ícone.
- Mostrar o atalho de teclado de uma ação.

**Quando não usar**
- Para informação essencial: no celular não há hover, então ela precisa estar visível.
- Para o motivo de um botão desabilitado: passe o texto em \`disabled="…"\` do \`Button\`, que já abre a dica e o descreve ao leitor de tela.`,
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <div className="p-12">
      <Tooltip {...args}>
        <Button variant="text" color="neutral" size="icon" aria-label="Baixar nota fiscal">
          <DownloadIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  ),
});

const formatting = [
  { label: "Negrito", icon: <BoldIcon aria-hidden /> },
  { label: "Itálico", icon: <ItalicIcon aria-hidden /> },
  { label: "Inserir link", icon: <LinkIcon aria-hidden /> },
  { label: "Lista com marcadores", icon: <ListIcon aria-hidden /> },
];

export const BarraDeFormatacao = meta.story({
  name: "Barra de formatação",
  parameters: {
    docs: {
      description: {
        story:
          "Uma fileira de botões só de ícone, como a de um editor de texto: cada um tem o próprio `aria-label` e a dica repete o nome para quem usa o mouse.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <div
        role="group"
        aria-label="Formatação da descrição do produto"
        className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
      >
        {formatting.map((item) => (
          <Tooltip key={item.label} content={item.label}>
            <Button variant="text" color="neutral" size="icon" aria-label={item.label}>
              {item.icon}
            </Button>
          </Tooltip>
        ))}
      </div>
    </div>
  ),
});

export const ComAtalho = meta.story({
  name: "Com atalho de teclado",
  parameters: {
    docs: {
      description: {
        story: "`content` aceita qualquer nó: aqui, o rótulo e o atalho da ação.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <Tooltip
        content={
          <span className="flex items-center gap-2">
            Salvar rascunho
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>S</Kbd>
            </KbdGroup>
          </span>
        }
      >
        <Button variant="outlined" color="neutral" prependIcon={<SaveIcon />}>
          Salvar
        </Button>
      </Tooltip>
    </div>
  ),
});

export const TextoLongo = meta.story({
  name: "Textos longos",
  render: (args) => (
    <div className="p-12">
      <Tooltip
        {...args}
        content="Este pedido não tem nota fiscal porque o faturamento foi cancelado antes da emissão. Fature de novo para gerar uma nota."
      >
        <Button variant="outlined" color="neutral">
          Baixar nota fiscal
        </Button>
      </Tooltip>
    </div>
  ),
});

export const Atraso = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`delay` define quanto o mouse espera até a dica abrir: 0 abre na hora, 300 é o padrão do kit e 800 serve a botões que ficam lado a lado e não devem piscar dicas à toa. O foco pelo teclado abre sem esperar. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma abrir, a vizinha abre na hora. O padrão do app vai na chave `Tooltip` do `KitProvider.defaults`; a instância vence.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <div
        role="group"
        aria-label="Ações da fatura"
        className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
      >
        {[0, 300, 800].map((delay) => (
          <Tooltip key={delay} content={`Abre após ${delay} ms`} delay={delay}>
            <Button variant="text" color="neutral">
              {delay} ms
            </Button>
          </Tooltip>
        ))}
      </div>
    </div>
  ),
});

export const Alinhamento = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`align` encosta o balão no começo, no centro (o padrão) ou no fim do elemento: na borda da tela ou numa coluna de ações, `end` mantém a dica dentro da área de leitura.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-6 p-12">
      {(["start", "center", "end"] as const).map((align) => (
        <Tooltip key={align} content="Exportar as faturas do mês" align={align} open>
          <Button variant="outlined" color="neutral" prependIcon={<DownloadIcon />}>
            Exportar faturas ({align})
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
});

const freeShipping = "Frete grátis em pedidos acima do mínimo da loja.";

export const NoToque = meta.story({
  name: "No toque",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "No celular não há hover: com `openOnClick`, o toque abre a dica e o toque fora fecha. O `onClick` do botão continua valendo.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <Tooltip content={freeShipping} openOnClick>
        <Button variant="text" color="neutral" size="icon" aria-label="Sobre o frete grátis">
          <InfoIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Sobre o frete grátis" });
    await userEvent.click(trigger);
    await waitFor(() => expect(page.getByText(freeShipping)).toBeVisible());
    // O toque fora fecha.
    await userEvent.click(canvasElement.ownerDocument.body);
    await waitFor(() => expect(page.queryByText(freeShipping)).not.toBeInTheDocument());
    // Reabre, para a vitrine mostrar a dica.
    await userEvent.click(trigger);
    await waitFor(() => expect(page.getByText(freeShipping)).toBeVisible());
  },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Cor e estilo vão por `className` (o balão) e `classNames.arrow` (a seta, listada em `tooltipParts`), com tokens: a seta acompanha o fundo do balão com `bg-primary fill-primary`. A chave `Tooltip` do `KitProvider.defaults` e do `KitDefaults` aceita `delay`, `align`, `className` e `classNames`; as classes somam às da instância.",
      },
    },
  },
  render: () => (
    <div className="flex gap-6 p-12">
      <Tooltip
        content="Reenviar a fatura ao cliente"
        open
        className="bg-primary text-primary-foreground"
        classNames={{ arrow: "bg-primary fill-primary" }}
      >
        <Button variant="outlined" color="neutral">
          Reenviar
        </Button>
      </Tooltip>
      <Tooltip
        content="Excluir o pedido sem volta"
        side="bottom"
        open
        className="bg-destructive text-destructive-foreground"
        classNames={{ arrow: "bg-destructive fill-destructive" }}
      >
        <Button variant="outlined" color="destructive">
          Excluir pedido
        </Button>
      </Tooltip>
    </div>
  ),
  // Os dois balões ficam abertos (controlados: no grupo do `KitProvider` só
  // uma dica abre por vez) para a vitrine mostrar as cores e o axe medir o
  // contraste delas no tema claro (o escuro fica no `contrast.test.ts` dos
  // tokens).
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await waitFor(() => expect(page.getByText("Excluir o pedido sem volta")).toBeVisible());
    await waitFor(() => expect(page.getByText("Reenviar a fatura ao cliente")).toBeVisible());
  },
});
