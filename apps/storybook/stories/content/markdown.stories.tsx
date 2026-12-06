import { Markdown } from "@geminexus/reactify/components/content/markdown/markdown";
import { expect, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";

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
    className: {
      control: "text",
      description: "Classes extras na raiz do texto (largura, margem).",
    },
    classNames: {
      control: "object",
      description:
        "Classes por elemento (`markdownParts`: `h1`…`h6`, `p`, `ul`, `ol`, `li`, `a`, `strong`, `em`, `del`, `blockquote`, `hr`, `code`, `codeBlock`, `table`, `thead`, `tr`, `th`, `td`, `img`, `taskCheckbox`), somadas às do kit.",
    },
    externalLinks: {
      control: "inline-radio",
      options: ["new-tab", "same-tab"],
      description:
        'Onde abre o link externo (`https://…`): em nova aba, com `rel="noreferrer noopener"`, ou na mesma. O relativo vai sempre pelo `linkRenderer`, na mesma aba.',
      table: { defaultValue: { summary: '"new-tab"' } },
    },
    allowedImageOrigins: {
      control: "object",
      description:
        "Origens de onde imagens podem carregar, além da própria tela; imagem de outra origem vira link.",
    },
    slots: {
      control: false,
      description:
        "Renderizador por elemento, com as mesmas partes. Exceção declarada: troca o elemento inteiro; `renderDefault()` desenha o padrão para embrulhar.",
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Renderizador único de Markdown do kit, parado ou em stream; HTML cru não é executado.",
      },
    },
  },
});

export const Playground = meta.story();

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

export const Variantes = meta.story({
  name: "Variantes (títulos)",
  parameters: {
    docs: {
      description: {
        story:
          "Os seis níveis de título, com ênfase e riscado no texto: `h5` desce ao tamanho do texto de apoio, e `h6` se separa dele pela cor.",
      },
    },
  },
  args: {
    children: `# Manual de estoque
## Recebimento
### Conferência da nota
#### Itens com divergência
##### Avaria no transporte
Registre a foto da embalagem *antes* de abrir o volume.
###### Observação
O prazo antigo de ~~48 horas~~ passou a **24 horas** a partir de dezembro.`,
  },
  render: (args) => (
    <div className="max-w-xl">
      <Markdown {...args} />
    </div>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

const deliveryChecklist = `### Entrega 4471 · Distribuidora Horizonte
> Cliente pediu entrega entre 8h e 11h, pela doca dos fundos. Ligar para o recebimento 15 minutos antes de chegar, porque a portaria não libera caminhão sem aviso.

- [x] Separar os 42 volumes do pedido 2026-0457
- [x] Conferir as notas fiscais e o romaneio
- [ ] Agendar a coleta com a transportadora
  - [x] Cotar frete com duas transportadoras
  - [ ] Confirmar a janela de entrega com o cliente
- [ ] Enviar o código de rastreio por e-mail`;

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em `blockquote` e `li`, somadas às do kit.",
      },
    },
  },
  args: {
    children: deliveryChecklist,
    classNames: {
      blockquote: "rounded-lg border-l-4 border-brand bg-muted py-2 pr-3 text-foreground",
      li: "border-b border-border py-1.5 last:border-b-0",
    },
  },
  render: (args) => (
    <div className="max-w-xl">
      <Markdown {...args} />
    </div>
  ),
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

const wideTable = `| Pedido | Cliente | Transportadora | Previsão | Volumes | Valor |
| --- | --- | --- | --- | ---: | ---: |
| 2026-0457 | Mercado Central | Rápido Sul Logística | 12/12/2026 | 42 | R$ 1.345,60 |
| 2026-0458 | Distribuidora Horizonte | Translago Cargas | 13/12/2026 | 8 | R$ 957,60 |`;

export const TabelaLarga = meta.story({
  name: "Tabela larga",
  parameters: {
    docs: {
      description: {
        story:
          "A tabela que não cabe rola na moldura: a moldura vira uma parada de Tab, com nome, e as setas rolam. Valor alinhado à direita não quebra linha.",
      },
    },
  },
  args: { children: wideTable },
  render: (args) => (
    <div className="w-80">
      <Markdown {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    // Sem a parada de Tab, quem usa o teclado não alcança o que passa da moldura.
    const frame = await canvas.findByRole("region", { name: "Tabela com rolagem lateral" });
    await userEvent.tab();
    await expect(frame).toHaveFocus();
    // O texto do valor ocupa uma linha só (a célula estica com a linha toda).
    const range = document.createRange();
    range.selectNodeContents(canvas.getByText("R$ 1.345,60"));
    const lines = new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top)));
    await expect(lines.size).toBe(1);
    // A ponta que esconde coluna esmaece (degradê na máscara) e se marca, como no ButtonToggle.
    await waitFor(() => expect(frame).toHaveAttribute("data-scroll-end"));
    await expect(frame).not.toHaveAttribute("data-scroll-start");
    await expect(getComputedStyle(frame).maskImage).toContain("linear-gradient");
    await expect(getComputedStyle(frame).getPropertyValue("--fade-end")).not.toBe("0px");
    frame.scrollLeft = frame.scrollWidth;
    await waitFor(() => expect(frame).toHaveAttribute("data-scroll-start"));
    await expect(frame).not.toHaveAttribute("data-scroll-end");
  },
});
