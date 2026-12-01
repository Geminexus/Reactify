import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Markdown } from "./markdown";

const report = `## Resumo da conciliação

Foram conferidos **1.284 lançamentos** de 3 filiais. Duas divergências passam do limite e precisam de revisão.

| Filial | Lançamentos | Divergência |
| --- | ---: | ---: |
| Goiânia | 612 | US$ 0,0000 |
| Cuiabá | 431 | US$ 18,4275 |
| Campo Grande | 241 | US$ 2,1052 |

### Próximos passos

1. Revisar os lançamentos de Cuiabá.
2. Reenviar o extrato de Campo Grande.

Consulta usada:

\`\`\`sql
select filial, sum(valor) as total
from lancamentos
where conciliado = false
group by filial;
\`\`\`

> O relatório completo está em [Arquivos da execução](https://example.com/arquivos).`;

const meta = {
  title: "Conteúdo/Markdown",
  component: Markdown,
  args: { children: report, streaming: false },
  argTypes: {
    children: {
      control: "text",
      description: "O texto em Markdown (GFM: tabelas, listas de tarefa, links).",
    },
    streaming: {
      control: "boolean",
      description:
        "O texto ainda está chegando: cerca de código aberta e tabela pela metade não quebram nem piscam.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Renderizador único de Markdown do kit: respostas de agentes, descrições de skill, arquivos \`.md\`. HTML cru não é executado.

**Quando usar**
- Todo texto que chega em Markdown, parado ou em stream (\`streaming\`).

**Quando não usar**
- Para texto que a pessoa digita e precisa sair como veio: use texto puro.
- Para um trecho de código isolado: use o \`CodeBlock\`.`,
      },
    },
  },
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Simula o stream: alguns caracteres por vez, em loop. */
function StreamingDemo() {
  const [length, setLength] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setLength((current) => (current >= report.length + 40 ? 0 : current + 4)),
      40,
    );
    return () => clearInterval(timer);
  }, []);
  const done = length >= report.length;
  return (
    <div className="max-w-2xl">
      <Markdown streaming={!done}>{report.slice(0, length)}</Markdown>
    </div>
  );
}

export const EmStream: Story = {
  name: "Em stream",
  parameters: {
    docs: {
      description: {
        story:
          "O cabeçalho da tabela espera a linha separadora; o código já aparece como código antes da cerca fechar.",
      },
    },
  },
  render: () => <StreamingDemo />,
};

export const CercaAberta: Story = {
  name: "Cerca de código aberta",
  args: {
    streaming: true,
    children: "Consulta usada:\n\n```sql\nselect filial, sum(valor)\nfrom lancamentos\n``",
  },
};

export const TabelaPelaMetade: Story = {
  name: "Tabela pela metade",
  args: { streaming: true, children: "Resumo por filial:\n\n| Filial | Lançamentos |\n| --- | -" },
};

export const ConteudoNaoConfiavel: Story = {
  name: "Conteúdo não confiável",
  parameters: {
    docs: {
      description: { story: "HTML cru sai como texto e link `javascript:` perde o destino." },
    },
  },
  args: { children: '<img src="x" onerror="alert(1)">\n\n[abrir](javascript:alert(1))' },
};

export const Celular: Story = { globals: { viewport: { value: "celular", isRotated: false } } };

export const TextosLongos: Story = {
  name: "Textos longos",
  args: {
    children:
      "Arquivo gerado: `relatorio_conciliacao_bancaria_filiais_centro_oeste_2026_11_30_versao_final_revisada.xlsx`\n\nLink: https://example.com/arquivos/execucoes/EXE-7Q3K/relatorio_conciliacao_bancaria_filiais_centro_oeste.xlsx",
  },
  render: (args) => (
    <div className="w-80 border border-dashed border-border p-3">
      <Markdown {...args} />
    </div>
  ),
};
