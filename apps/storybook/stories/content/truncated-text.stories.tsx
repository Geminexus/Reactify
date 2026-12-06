import { expect, userEvent, waitFor, within } from "storybook/test";

import {
  TruncatedText,
  TruncatedTextGroup,
} from "@geminexus/reactify/components/content/truncated-text/truncated-text";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";

const describedProducts = [
  {
    name: "Garrafa térmica de inox 750 ml",
    price: "R$ 69,90",
    description:
      "Parede dupla de inox: mantém o café quente por 12 horas e a água gelada por 24. Tampa rosqueável com trava, alça dobrável e boca larga para pôr gelo e lavar com escova. Não vai à lava-louças nem ao micro-ondas.",
  },
  {
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 39,90",
    description: "Esmalte fosco, vai ao micro-ondas.",
  },
];

const meta = preview.meta({
  title: "Conteúdo/TruncatedText",
  component: TruncatedText,
  args: {
    text: "Conciliação dos contratos de manutenção predial com as notas fiscais das terceirizadas",
    className: "max-w-64",
  },
  argTypes: {
    text: {
      control: "text",
      description: "O texto inteiro: aparece no tooltip e, sem `children`, é o que se desenha.",
    },
    lines: {
      control: { type: "number", min: 1, max: 6, step: 1 },
      description: "Quantas linhas mostrar antes de cortar; com mais de uma, o corte é na altura.",
      table: { defaultValue: { summary: "1" } },
    },
    children: {
      control: false,
      description:
        "Conteúdo desenhado no lugar do texto (o termo da busca em destaque); o `text` segue no tooltip.",
    },
    className: {
      control: "text",
      description: "Largura máxima (`max-w-*`) e tipografia do texto.",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte: `tooltip`, o balão com o texto inteiro (`truncatedTextParts`).",
    },
    render: {
      control: false,
      description: "Elemento no lugar do `<span>` (um link, o título de uma peça).",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Texto que corta com reticências quando não cabe; cortado, abre inteiro num tooltip no mouse e no foco.",
      },
    },
  },
});

export const Playground = meta.story();

export const Inteiro = meta.story({
  name: "Cabe inteiro",
  parameters: {
    docs: { description: { story: "Sem corte, não há tooltip nem parada de Tab." } },
  },
  args: { text: "Caneca" },
});

export const EmGrupo = meta.story({
  name: "Em grupo",
  parameters: {
    docs: {
      description: {
        story: "Num grupo, os tooltips dividem o atraso: passar de um nome ao outro abre na hora.",
      },
    },
  },
  render: (args) => (
    <TruncatedTextGroup>
      <ul className="flex flex-col gap-2 text-ui">
        {[
          "Contrato de fornecimento de mobiliário sob medida para a loja do centro",
          "Resumo diário das vendas por região e canal",
          "Caneca",
        ].map((text) => (
          <li key={text}>
            <TruncatedText {...args} text={text} />
          </li>
        ))}
      </ul>
    </TruncatedTextGroup>
  ),
});

export const CaudaNoInicio = meta.story({
  name: "Cauda no início",
  parameters: {
    docs: {
      description: {
        story:
          "A cauda do “j” na borda esquerda não é cortada, e o texto fica alinhado aos de cima.",
      },
    },
  },
  render: (args) => (
    <TruncatedTextGroup>
      <ul className="flex flex-col gap-2 text-ui">
        {[
          "joana.lima@bompreco.com.br",
          "julio@livrariadobairro.com.br e o endereço de cobrança da filial",
          "jlopes@doisirmaos.ind.br",
          "compras@vidaplena.com.br",
        ].map((text) => (
          <li key={text}>
            <TruncatedText {...args} text={text} />
          </li>
        ))}
      </ul>
    </TruncatedTextGroup>
  ),
});

export const DuasLinhas = meta.story({
  name: "Duas linhas",
  parameters: {
    docs: {
      description: {
        story:
          "Com `lines={2}`, a descrição longa corta na segunda linha; a curta cabe e não vira parada de Tab.",
      },
    },
  },
  args: { lines: 2 },
  render: (args) => (
    <TruncatedTextGroup>
      <div className="grid w-full max-w-2xl grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
        {describedProducts.map((product) => (
          <Card
            key={product.name}
            title={product.name}
            // O rodapé desce até a base: o preço alinha entre os cartões.
            classNames={{ actions: "mt-auto" }}
            actions={<span className="mr-auto text-title tabular-nums">{product.price}</span>}
          >
            <TruncatedText
              {...args}
              text={product.description}
              className="text-meta text-muted-foreground"
            />
          </Card>
        ))}
      </div>
    </TruncatedTextGroup>
  ),
  // No navegador o corte é real: a descrição longa corta na altura, vira
  // parada de Tab e abre o tooltip; a curta cabe e não é parada de Tab.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [long, short] = describedProducts.map((product) => canvas.getByText(product.description));
    await waitFor(() => expect(long).toHaveAttribute("tabindex", "0"));
    await expect(short).not.toHaveAttribute("tabindex");

    await userEvent.hover(long);
    const body = within(canvasElement.ownerDocument.body);
    await waitFor(() =>
      expect(body.getAllByText(describedProducts[0].description)).toHaveLength(2),
    );
    await userEvent.unhover(long);
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames.tooltip` no balão; passe o mouse ou o foco no texto cortado.",
      },
    },
  },
  args: {
    text: "Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda.",
    className: "max-w-56 font-medium",
    classNames: { tooltip: "max-w-sm border border-border shadow-md" },
  },
});
