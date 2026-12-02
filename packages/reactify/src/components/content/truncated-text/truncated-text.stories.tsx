import { TruncatedText, TruncatedTextGroup } from "./truncated-text";
import preview from "../../../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/TruncatedText",
  component: TruncatedText,
  args: {
    text: "Conciliação dos contratos de manutenção predial com as notas fiscais das terceirizadas",
    className: "max-w-64",
  },
  argTypes: {
    text: { control: "text", description: "O texto inteiro; cortado, aparece no tooltip." },
    className: {
      control: "text",
      description: "Largura máxima (`max-w-*`) e tipografia do texto.",
    },
    render: {
      control: false,
      description: "Elemento no lugar do `<span>` (um link, o título de uma peça).",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Texto de uma linha que corta com reticências quando não cabe; cortado, o texto inteiro abre num tooltip no mouse e no foco.

**Quando usar**
- Nome de cliente, produto ou arquivo numa célula, trilha ou cartão estreito.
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

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});
