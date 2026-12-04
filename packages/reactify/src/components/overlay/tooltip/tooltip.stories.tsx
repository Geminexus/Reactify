import { BoldIcon, DownloadIcon, ItalicIcon, LinkIcon, ListIcon, SaveIcon } from "lucide-react";

import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "../../actions/button/button";
import { Kbd, KbdGroup } from "../../../primitives/kbd";
import { Tooltip } from "./tooltip";
import preview from "../../../../../../apps/docs/.storybook/preview";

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
    delay: {
      control: { type: "number", min: 0, step: 100 },
      table: { defaultValue: { summary: "300" } },
      description: "Atraso de abertura em ms (comportamento, não animação).",
    },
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
- Explicar um botão só de ícone ou o motivo de uma ação desabilitada.
- Mostrar o atalho de teclado de uma ação.

**Quando não usar**
- Para informação essencial: no celular não há hover, então ela precisa estar visível.`,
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
          "`delay` define quanto o mouse espera até a dica abrir: 0 abre na hora, 300 é o padrão do kit e 800 serve a botões que ficam lado a lado e não devem piscar dicas à toa. O foco pelo teclado abre sem esperar. O padrão do app vai na chave `Tooltip` do `KitProvider.defaults`; a instância vence.",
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

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Cor e estilo vão por `className` (o balão) e `classNames.arrow` (a seta, listada em `tooltipParts`), com tokens: a seta acompanha o fundo do balão com `bg-primary fill-primary`. A chave `Tooltip` do `KitProvider.defaults` e do `KitDefaults` aceita `delay`, `className` e `classNames`; as classes somam às da instância.",
      },
    },
  },
  render: () => (
    <div className="flex gap-6 p-12">
      <Tooltip
        content="Reenviar a fatura ao cliente"
        delay={0}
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
        delay={0}
        className="bg-destructive text-destructive-foreground"
        classNames={{ arrow: "bg-destructive fill-destructive" }}
      >
        <Button variant="outlined" color="destructive">
          Excluir pedido
        </Button>
      </Tooltip>
    </div>
  ),
  // Abre os dois balões (um pelo mouse, outro pelo foco) para a vitrine
  // mostrar as cores e o axe medir o contraste delas no tema claro (o escuro
  // fica no `contrast.test.ts` dos tokens).
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    canvas.getByRole("button", { name: "Excluir pedido" }).focus();
    await userEvent.hover(canvas.getByRole("button", { name: "Reenviar" }));
    await waitFor(() => expect(page.getByText("Excluir o pedido sem volta")).toBeVisible());
    await waitFor(() => expect(page.getByText("Reenviar a fatura ao cliente")).toBeVisible());
    await expect(page.getByText("Excluir o pedido sem volta")).toBeVisible();
  },
});
