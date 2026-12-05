import { expect, userEvent, waitFor, within } from "storybook/test";

import {
  TruncatedText,
  TruncatedTextGroup,
} from "@geminexus/reactify/components/content/truncated-text/truncated-text";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { productImage } from "./product-card.fixtures";
import preview from "../../.storybook/preview";

const describedProducts = [
  {
    name: "Garrafa térmica de inox 750 ml",
    image: "garrafa",
    alt: "Garrafa térmica verde de tampa preta",
    price: "R$ 69,90",
    description:
      "Parede dupla de inox: mantém o café quente por 12 horas e a água gelada por 24. Tampa rosqueável com trava, alça dobrável e boca larga para pôr gelo e lavar com escova. Não vai à lava-louças nem ao micro-ondas.",
  },
  {
    name: "Caneca de cerâmica 350 ml",
    image: "caneca",
    alt: "Caneca de cerâmica terracota",
    price: "R$ 39,90",
    description: "Esmalte fosco, vai ao micro-ondas.",
  },
];

/** Destaca cada ocorrência do termo, sem diferenciar maiúsculas. */
function highlight(text: string, term: string) {
  const parts = text.split(new RegExp(`(${term})`, "i"));
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="rounded-xs bg-primary/15 text-foreground dark:bg-primary/35">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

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
        component: `Texto que corta com reticências quando não cabe, em uma linha ou em \`lines\` linhas; cortado, o texto inteiro abre num tooltip no mouse e no foco.

**Quando usar**
- Nome de cliente, produto ou arquivo numa célula, trilha ou cartão estreito.
- Descrição curta num cartão, em duas ou três linhas (\`lines\`).
- Vários na mesma área (as células de uma tabela): envolva com \`TruncatedTextGroup\`.

**Quando não usar**
- Texto que a pessoa precisa ler inteiro de relance (instrução, erro): deixe quebrar a linha.
- No celular como única forma de ler o nome: lá não há mouse; prefira quebrar.`,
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
          "A cauda do “j” que passa da borda esquerda não é cortada, nem com o texto cortado no fim; o texto fica alinhado aos de cima.",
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

export const ComoLink = meta.story({
  name: "Como link",
  parameters: {
    docs: {
      description: {
        story: "Com `render`, o próprio link corta e abre o tooltip; o foco é o do link.",
      },
    },
  },
  args: {
    render: (
      <a href="#/clientes/4f2a9c" className="underline decoration-brand underline-offset-4" />
    ),
  },
});

export const DuasLinhas = meta.story({
  name: "Duas linhas",
  parameters: {
    docs: {
      description: {
        story:
          "Com `lines={2}`, a descrição do produto quebra e corta no fim da segunda linha; o tooltip abre com ela inteira. A descrição curta cabe e não vira parada de Tab. Lado a lado a partir de 640px (`sm`).",
      },
    },
  },
  args: { lines: 2 },
  render: (args) => (
    <TruncatedTextGroup>
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {describedProducts.map((product) => (
          <Card
            key={product.name}
            media={
              <img
                src={productImage(product.image)}
                alt={product.alt}
                className="aspect-video object-cover"
              />
            }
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

export const TermoEmDestaque = meta.story({
  name: "Termo em destaque",
  parameters: {
    docs: {
      description: {
        story:
          "Em `children`, o resultado da busca desenha o termo em destaque; o `text` é o que o tooltip mostra e o que se mede.",
      },
    },
  },
  render: (args) => (
    <TruncatedTextGroup>
      <ul aria-label="Produtos com “caneca”" className="flex max-w-64 flex-col gap-2 text-ui">
        {[
          "Caneca de cerâmica 350 ml",
          "Jogo com 6 canecas esmaltadas e suporte de madeira para a cozinha",
          "Kit presente: caneca, coador de pano e café especial moído na hora",
        ].map((text) => (
          <li key={text}>
            <TruncatedText {...args} text={text}>
              {highlight(text, "caneca")}
            </TruncatedText>
          </li>
        ))}
      </ul>
    </TruncatedTextGroup>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`tooltip`, listada em `truncatedTextParts`), somadas às do kit: aqui o balão do tooltip ganha mais largura e um fio. O texto segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `TruncatedText`); no conflito, vence a da instância. Passe o mouse ou o foco no texto cortado.",
      },
    },
  },
  args: {
    text: "Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda.",
    className: "max-w-56 font-medium",
    classNames: { tooltip: "max-w-sm border border-border shadow-md" },
  },
});
