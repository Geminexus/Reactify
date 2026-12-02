import { useEffect, useState } from "react";

import { Markdown } from "./markdown";
import preview from "../../../../.storybook/preview";

const report = `## Resumo da conciliação

Foram conferidos **1.284 lançamentos** de 3 filiais. Duas divergências passam do limite e precisam de revisão.

| Filial | Lançamentos | Divergência |
| --- | ---: | ---: |
| Goiânia | 612 | R$ 0,00 |
| Cuiabá | 431 | R$ 1.842,75 |
| Campo Grande | 241 | R$ 210,52 |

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

> O relatório completo está em [Arquivos do fechamento](https://example.com/arquivos).`;

const releaseNotes = `# Loja online · versão 4.2

Esta versão muda o **checkout** e o cálculo de frete. Leia antes de atualizar o tema da loja.

## Novidades

- Pagamento por Pix com QR Code na própria página do pedido.
- Cupom de desconto aplicado também ao frete, quando a regra permitir.
- Etiqueta de envio gerada em lote, até 200 pedidos por vez.

## Checklist da atualização

- [x] Fazer backup do tema atual
- [x] Conferir as regras de cupom ativas
- [ ] Testar o checkout com um pedido de R$ 1,00
  - [x] Pagamento com Pix
  - [ ] Pagamento com cartão
- [ ] Avisar o time de atendimento

## Configuração

O frete grátis passa a ser configurado no arquivo \`loja.config.json\`:

\`\`\`json
{
  "freteGratis": { "acimaDe": 299.9, "regioes": ["Sul", "Sudeste"] }
}
\`\`\`

---

Dúvidas? Escreva para *suporte@example.com* ou abra um chamado na [central de ajuda](https://example.com/ajuda).`;

const meta = preview.meta({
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
        component: `Renderizador único de Markdown do kit: mensagens de conversa, descrições de produto, notas de versão, arquivos \`.md\`. HTML cru não é executado.

**Quando usar**
- Todo texto que chega em Markdown, parado ou em stream (\`streaming\`).

**Quando não usar**
- Para texto que a pessoa digita e precisa sair como veio: use texto puro.
- Para um trecho de código isolado: use o \`CodeBlock\`.`,
      },
    },
  },
});

export const Playground = meta.story();

export const NotasDeVersao = meta.story({
  name: "Notas de versão",
  parameters: {
    docs: {
      description: {
        story:
          "Documento completo: títulos, lista, lista de tarefas, código com botão de copiar, separador, ênfase e link.",
      },
    },
  },
  args: { children: releaseNotes },
  render: (args) => (
    <div className="max-w-2xl">
      <Markdown {...args} />
    </div>
  ),
});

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

export const EmStream = meta.story({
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
});

export const CercaAberta = meta.story({
  name: "Cerca de código aberta",
  args: {
    streaming: true,
    children: "Consulta usada:\n\n```sql\nselect filial, sum(valor)\nfrom lancamentos\n``",
  },
});

export const TabelaPelaMetade = meta.story({
  name: "Tabela pela metade",
  args: { streaming: true, children: "Resumo por filial:\n\n| Filial | Lançamentos |\n| --- | -" },
});

export const ConteudoNaoConfiavel = meta.story({
  name: "Conteúdo não confiável",
  parameters: {
    docs: {
      description: { story: "HTML cru sai como texto e link `javascript:` perde o destino." },
    },
  },
  args: { children: '<img src="x" onerror="alert(1)">\n\n[abrir](javascript:alert(1))' },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    children:
      "Arquivo gerado: `relatorio_conciliacao_bancaria_filiais_centro_oeste_2026_11_30_versao_final_revisada.xlsx`\n\nLink: https://example.com/arquivos/fechamentos/FEC-7Q3K/relatorio_conciliacao_bancaria_filiais_centro_oeste.xlsx",
  },
  render: (args) => (
    <div className="w-80 border border-dashed border-border p-3">
      <Markdown {...args} />
    </div>
  ),
});
