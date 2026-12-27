import { expect } from "storybook/test";
import { CreditCardIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  Accordion,
  AccordionItem,
  type AccordionItemConfig,
  type AccordionVariant,
} from "@geminexus/reactify/components/content/accordion/accordion";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import preview from "../../.storybook/preview";

const faq: AccordionItemConfig[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    content:
      "Pedidos pagos até as 14h saem no mesmo dia. Capitais recebem em até 3 dias úteis; as demais cidades, em até 7.",
  },
  {
    id: "troca",
    title: "Como peço uma troca?",
    content:
      "Abra o pedido em Meus pedidos e escolha Trocar item, em até 30 dias depois da entrega. A primeira troca tem frete grátis.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    content:
      "A nota vai para o seu e-mail quando o pedido é faturado e fica disponível na página do pedido.",
  },
];

const meta = preview.meta({
  title: "Conteúdo/Accordion",
  component: Accordion,
  args: {
    items: faq,
    variant: "plain",
    separated: false,
    multiple: false,
    chevron: "end",
    headingLevel: 3,
    disabled: false,
    keepMounted: false,
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "Os itens em configuração: `id`, `title`, `content` e, opcionais, `description`, `prependIcon`, `append` e `disabled`.",
    },
    children: {
      control: false,
      description: "Os itens como `AccordionItem`, no lugar de `items`.",
    },
    variant: {
      control: "inline-radio",
      options: ["plain", "outlined", "tonal"],
      description: "Só os fios, moldura ou fundo tonal.",
      table: { defaultValue: { summary: "plain" } },
    },
    separated: {
      control: "boolean",
      description: "Cada item vira um bloco próprio, com espaço entre eles.",
      table: { defaultValue: { summary: "false" } },
    },
    multiple: {
      control: "boolean",
      description: "Vários itens abertos ao mesmo tempo; `value` passa a ser uma lista.",
      table: { defaultValue: { summary: "false" } },
    },
    density: {
      control: "inline-radio",
      options: [undefined, "compact", "default", "comfortable"],
      description: "A altura do cabeçalho. Sem ela, vale a densidade da subárvore.",
    },
    chevron: {
      control: "inline-radio",
      options: ["start", "end"],
      description: "O lado da seta.",
      table: { defaultValue: { summary: "end" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3, 4, 5, 6],
      description: "O nível do título de cada item.",
      table: { defaultValue: { summary: "3" } },
    },
    disabled: { control: "boolean", description: "Desabilita todos os itens." },
    keepMounted: {
      control: "boolean",
      description: "Mantém o conteúdo fechado no DOM.",
      table: { defaultValue: { summary: "false" } },
    },
    value: {
      control: false,
      description: "O item aberto (ou a lista, com `multiple`), controlado.",
    },
    defaultValue: { control: false, description: "O item aberto de início, sem controlar." },
    onValueChange: { action: "onValueChange" },
    classNames: { control: false, description: "Classes por parte (`accordionParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas frequentes, grupos de configuração, detalhes de uma etapa.",
      },
    },
  },
  render: (args) => (
    <div className="w-xl max-w-full">
      <Accordion {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Como peço uma troca?" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText(/A primeira troca tem frete grátis/)).toBeVisible();
    // Abrir outro fecha o primeiro (sem `multiple`).
    await userEvent.click(canvas.getByRole("button", { name: "Qual o prazo de entrega?" }));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
});

const variants = ["plain", "outlined", "tonal"] as const satisfies readonly AccordionVariant[];

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "`variant` (só fios, moldura, fundo tonal) com os itens juntos e com `separated`. O segundo item abre de início.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-x-8 gap-y-10">
      {variants.flatMap((variant) =>
        [false, true].map((separated) => (
          <section key={`${variant}-${separated}`} className="flex min-w-0 flex-col gap-3">
            <code className="font-mono text-meta text-muted-foreground">
              {variant}
              {separated ? " · separated" : ""}
            </code>
            <Accordion items={faq} variant={variant} separated={separated} defaultValue="troca" />
          </section>
        )),
      )}
    </div>
  ),
});

export const Multiplo = meta.story({
  name: "Múltiplo",
  args: { multiple: true, defaultValue: ["prazo", "nota"], variant: "outlined" },
  parameters: {
    docs: { description: { story: "Com `multiple`, abrir um item não fecha os outros." } },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Como peço uma troca?" }));
    await expect(canvas.getByRole("button", { name: "Qual o prazo de entrega?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  },
});

export const ComIconeDescricaoESelo = meta.story({
  name: "Com ícone, descrição e selo",
  parameters: {
    docs: {
      description: {
        story:
          "`prependIcon`, `description` e `append` por item. O selo fica dentro do botão do cabeçalho: nada clicável ali.",
      },
    },
  },
  args: {
    variant: "outlined",
    defaultValue: "entrega",
    items: [
      {
        id: "itens",
        title: "Itens do pedido",
        description: "3 produtos, 1 volume",
        prependIcon: <PackageIcon aria-hidden />,
        append: (
          <Chip variant="tonal" color="success" density="compact">
            Separado
          </Chip>
        ),
        content: "Luminária de mesa, cabo de 2 m e lâmpada de 9 W, embalados juntos.",
      },
      {
        id: "entrega",
        title: "Entrega",
        description: "Transportadora Rota Sul, previsão para sexta-feira",
        prependIcon: <TruckIcon aria-hidden />,
        append: (
          <Chip variant="tonal" color="progress" density="compact">
            Em transporte
          </Chip>
        ),
        content:
          "Saiu do centro de distribuição de Curitiba na terça-feira. O código de rastreio foi enviado por e-mail.",
      },
      {
        id: "pagamento",
        title: "Pagamento",
        description: "Cartão de crédito, em 3 parcelas sem juros",
        prependIcon: <CreditCardIcon aria-hidden />,
        append: (
          <Chip variant="tonal" color="warning" density="compact">
            Em análise
          </Chip>
        ),
        content:
          "A operadora costuma confirmar em até 1 hora. Você recebe um aviso quando aprovar.",
      },
    ],
  },
});

export const ConteudoQueFechaOItem = meta.story({
  name: "Conteúdo que fecha o item",
  parameters: {
    docs: {
      description: {
        story:
          "Itens como `AccordionItem`, com o conteúdo em função: o botão de dentro do painel chama `close` e fecha o próprio item, sem estado no app.",
      },
    },
  },
  args: { items: undefined, variant: "outlined", defaultValue: "endereco" },
  render: (args) => (
    <div className="w-xl max-w-full">
      <Accordion {...args}>
        <AccordionItem
          id="endereco"
          title="Endereço de entrega"
          description="Rua das Acácias, 120, Curitiba"
          prependIcon={<MapPinIcon aria-hidden />}
        >
          {({ close }) => (
            <div className="flex flex-col items-start gap-3">
              <p>
                Confira o endereço antes de seguir. Quem recebe precisa apresentar um documento.
              </p>
              <Button variant="flat" color="primary" size="sm" onClick={close}>
                Confirmar endereço
              </Button>
            </div>
          )}
        </AccordionItem>
        <AccordionItem
          id="frete"
          title="Frete"
          description="Entrega padrão, até 5 dias úteis"
          prependIcon={<TruckIcon aria-hidden />}
        >
          {({ close }) => (
            <div className="flex flex-col items-start gap-3">
              <p>A entrega expressa chega em 2 dias úteis, por um valor a mais.</p>
              <Button variant="flat" color="primary" size="sm" onClick={close}>
                Manter entrega padrão
              </Button>
            </div>
          )}
        </AccordionItem>
      </Accordion>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: /Endereço de entrega/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Confirmar endereço" }));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
});

export const Desabilitado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`disabled` no item trava só ele; na raiz, trava todos.",
      },
    },
  },
  args: {
    variant: "outlined",
    items: [
      faq[0],
      {
        id: "retirada",
        title: "Posso retirar na loja?",
        description: "Indisponível nesta região",
        disabled: true,
        content: "A retirada vale para as lojas de Curitiba e de Londrina.",
      },
      faq[2],
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /Posso retirar na loja/ })).toBeDisabled();
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: ComIconeDescricaoESelo.input.args,
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`accordionParts`): o título em versalete, a seta no tom primário e o conteúdo com um fio à esquerda.",
      },
    },
  },
  args: {
    defaultValue: "prazo",
    classNames: {
      title: "text-caption tracking-wide uppercase",
      chevron: "text-primary",
      content: "ms-1 border-s-2 border-primary ps-4",
    },
  },
});
