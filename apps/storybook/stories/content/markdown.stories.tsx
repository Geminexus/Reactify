import { Children, useEffect, useState, type ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";

import { Markdown } from "@geminexus/reactify/components/content/markdown/markdown";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { KitProvider, type LinkRenderer } from "@geminexus/reactify/lib/kit-provider";
import preview from "../../.storybook/preview";

// O "router" da story: o link interno não sai da vitrine; o externo abre a aba.
const storyLink: LinkRenderer = (href, children, props) => (
  <a
    href={href}
    onClick={(event) => {
      if (props.target !== "_blank") event.preventDefault();
    }}
    {...props}
  >
    {children}
  </a>
);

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

export const LinksInternos = meta.story({
  name: "Links internos",
  parameters: {
    docs: {
      description: {
        story:
          "O link relativo (`/pedidos/42`) vai pelo `linkRenderer` do `KitProvider`, na mesma aba, como o resto da navegação do app (aqui um `<a>` de teste que não sai da story); o do site da transportadora abre em nova aba.",
      },
    },
  },
  args: {
    children: `O [pedido 42](/pedidos/42) saiu do centro de distribuição na terça e segue com a fatura [FT-2026-1187](/faturas/FT-2026-1187).

Acompanhe a entrega no [site da transportadora](https://example.com/rastreio/BR8812345) com o código **BR8812345**. Se o endereço mudou, atualize em [Clientes › Mercado Central](/clientes/mercado-central) antes das 16h.`,
  },
  render: (args) => (
    <KitProvider linkRenderer={storyLink}>
      <div className="max-w-xl">
        <Markdown {...args} />
      </div>
    </KitProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const order = await canvas.findByRole("link", { name: "pedido 42" });
    await expect(order).not.toHaveAttribute("target");
    await expect(canvas.getByRole("link", { name: "site da transportadora" })).toHaveAttribute(
      "target",
      "_blank",
    );
  },
});

export const TitulosMenores = meta.story({
  name: "Títulos menores",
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

const orderNote = `## Pedido 2026-0457
Separação concluída na quinta. Os itens abaixo seguem no mesmo volume; o cliente pediu nota única.

| Produto | Quantidade | Valor |
| --- | ---: | ---: |
| Caneca esmaltada 350 ml | 24 | R$ 958,80 |
| Camiseta algodão orgânico, tamanhos variados | 60 | R$ 4.740,00 |
| Ecobag de lona crua | 120 | R$ 2.280,00 |

## Próximos passos
Confira o [cadastro do cliente](/clientes/horizonte) e emita a [fatura do pedido](/faturas/2026-0457).`;

/** Texto puro dos filhos de um título (o react-markdown entrega texto e ênfases). */
function textOf(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => (typeof child === "string" || typeof child === "number" ? String(child) : ""))
    .join("");
}

function slugOf(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * O consumidor liga os slots ao próprio app: links internos pelo router (aqui
 * um router de exemplo, que só mostra a rota), títulos com âncora e a tabela
 * dentro do cartão da tela, com a ação de exportar.
 */
function RenderersDemo() {
  const [route, setRoute] = useState("/pedidos/2026-0457");
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <p className="text-meta text-muted-foreground">
        Rota atual: <code className="font-mono">{route}</code>
      </p>
      <Markdown
        slots={{
          a: ({ href, children }, renderDefault) =>
            href?.startsWith("/") ? (
              <a
                href={href}
                className="rounded-sm text-foreground underline decoration-brand underline-offset-4 focus-visible:focus-outline"
                onClick={(event) => {
                  event.preventDefault();
                  setRoute(href);
                }}
              >
                {children}
              </a>
            ) : (
              renderDefault()
            ),
          // Embrulha o padrão: o título mantém as classes do kit e as de
          // `classNames.h2`, e a âncora fica ao lado dele.
          h2: ({ children }, renderDefault) => {
            const id = slugOf(textOf(children));
            return (
              <div id={id} className="group flex items-baseline gap-2">
                {renderDefault()}
                <a
                  href={`#${id}`}
                  aria-label={`Link para a seção ${textOf(children)}`}
                  className="rounded-sm text-meta text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:focus-outline"
                >
                  #
                </a>
              </div>
            );
          },
          table: (_vars, renderDefault) => (
            <Card
              title="Itens do pedido"
              actions={
                <Button variant="outlined" color="neutral">
                  Exportar CSV
                </Button>
              }
            >
              {renderDefault()}
            </Card>
          ),
        }}
      >
        {orderNote}
      </Markdown>
    </div>
  );
}

export const Renderizadores = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          'Renderizador por elemento com `slots`. **Exceção declarada:** no Markdown o slot troca o elemento inteiro, não só o conteúdo; `renderDefault()` desenha o padrão para embrulhá-lo sem perder a rolagem da tabela, o `rel` do link, a regra de imagem e o `<label>` da tarefa. Aqui a tabela entra num `Card` com título e a ação "Exportar CSV", os links internos (`/…`) vão pelo router do app (o de fora segue o padrão) e os títulos ganham âncora. Em `p` e `li`, quando `vars.task` é verdadeiro, chame `renderDefault()`: é ele que dá à caixa da tarefa o texto do item como nome. Em `img`, `vars.allowed` diz se a origem passou pela regra; o padrão transforma a imagem de fora em link. Os slots também valem nos padrões (chave `Markdown`): o nível mais específico que define a parte substitui os de fora, e `null` não desenha o elemento.',
      },
    },
  },
  render: () => <RenderersDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("link", { name: "fatura do pedido" }));
    await expect(canvas.getByText("/faturas/2026-0457")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Exportar CSV" })).toBeInTheDocument();
  },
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
        story:
          "Classes por elemento com `classNames` (as partes estão em `markdownParts`), somadas às do kit: aqui a citação vira um aviso com fundo e borda de destaque, e cada item da lista ganha respiro e um fio. Em `codeBlock`, as classes vão como `className` do `CodeBlock`; em `table`, na `<table>`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Markdown`) e somam de fora para dentro, a instância por último. O layout não muda por largura de tela. O contraste das classes do consumidor é responsabilidade dele.",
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
