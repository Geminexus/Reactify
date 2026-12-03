import { Fragment } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { closePartialMarkdown } from "./close-partial-markdown";
import {
  Markdown,
  markdownParts,
  type MarkdownPart,
  type MarkdownProps,
  type MarkdownSlotVars,
} from "./markdown";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";

/** Texto de todos os blocos de código renderizados. */
function codeBlocksText(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("pre")).map((pre) => pre.textContent ?? "");
}

describe("Markdown em stream (Review Focus 4)", () => {
  it("cerca de código aberta: o código já recebido aparece como código, sem o fechamento pela metade", async () => {
    const { container, rerender } = render(
      <Markdown streaming>{"Veja a consulta:\n\n```txt\nselect * from pedidos;\n``"}</Markdown>,
    );
    await screen.findByRole("button", { name: "Copiar código" });

    expect(screen.getByText("Veja a consulta:")).toBeInTheDocument();
    expect(codeBlocksText(container)).toEqual(["select * from pedidos;"]);

    rerender(
      <Markdown streaming>
        {
          "Veja a consulta:\n\n```txt\nselect * from pedidos;\n```\n\nPronto, a consulta lista os pedidos."
        }
      </Markdown>,
    );

    // Ao chegar o fechamento, o bloco segue um só, sem duplicar nem perder texto.
    expect(codeBlocksText(container)).toEqual(["select * from pedidos;"]);
    expect(screen.getByText("Pronto, a consulta lista os pedidos.")).toBeInTheDocument();
  });

  it("abertura de cerca sem a linguagem completa não desenha bloco vazio", () => {
    const { container } = render(<Markdown streaming>{"Segue o script:\n\n```pyt"}</Markdown>);

    expect(screen.getByText("Segue o script:")).toBeInTheDocument();
    expect(container.querySelector("pre")).toBeNull();
    expect(container).not.toHaveTextContent("```");
  });

  it("tabela pela metade: segura o cabeçalho até a linha separadora e então vira tabela", () => {
    const header = "Resumo da semana:\n\n| Produto | Preço |";
    const { rerender } = render(<Markdown streaming>{header}</Markdown>);

    expect(screen.getByText("Resumo da semana:")).toBeInTheDocument();
    expect(screen.queryByText(/\| Produto/)).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    rerender(<Markdown streaming>{`${header}\n| --- | --- |\n| Caneca | 39,90 |\n`}</Markdown>);

    expect(screen.getByRole("columnheader", { name: "Produto" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Caneca" })).toBeInTheDocument();
  });

  it("com o stream encerrado, o texto aparece como veio", () => {
    // Em stream, esta linha seria segurada como cabeçalho de tabela.
    render(<Markdown>{"| a | b |"}</Markdown>);

    expect(screen.getByText("| a | b |")).toBeInTheDocument();
  });

  it.each(["Opções:\n-", "Opções:\n- ", "Opções:\n=="])(
    "linha de traços pela metade não transforma o parágrafo anterior em título (%j)",
    (text) => {
      render(<Markdown streaming>{text}</Markdown>);

      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
      expect(screen.getByText("Opções:")).toBeInTheDocument();
    },
  );
});

describe("Markdown — conteúdo não confiável", () => {
  it("não executa HTML cru nem link javascript:", () => {
    const { container } = render(
      <Markdown>
        {
          '<img src="x" onerror="alert(1)">\n\n<script>alert(1)</script>\n\n[abrir](javascript:alert(1))'
        }
      </Markdown>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText("abrir")).toBeInTheDocument();
    expect(container.querySelector('[href^="javascript:"]')).toBeNull();
  });
});

describe("closePartialMarkdown", () => {
  it("cerca de quatro crases não fecha com três", () => {
    expect(closePartialMarkdown("````md\n```ts\nconst a = 1;")).toBe(
      "````md\n```ts\nconst a = 1;\n````",
    );
  });

  it("cerca de til fecha com til", () => {
    expect(closePartialMarkdown("~~~\nls -la\n~")).toBe("~~~\nls -la\n~~~");
  });

  it("código inline no começo da linha não é segurado", () => {
    expect(closePartialMarkdown("`pnpm install` instala as dep")).toBe(
      "`pnpm install` instala as dep",
    );
  });

  it("três linhas com barra sem separadora não são tabela e aparecem", () => {
    const text = "| um\n| dois\n| três";
    expect(closePartialMarkdown(text)).toBe(text);
  });
});

describe("Markdown: imagens", () => {
  it("imagem de outra origem não carrega: vira link para a imagem", () => {
    const { container } = render(
      <Markdown>{"Veja: ![Gráfico de custo](https://rastreio.example/pixel.png)"}</Markdown>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: "Gráfico de custo" })).toHaveAttribute(
      "href",
      "https://rastreio.example/pixel.png",
    );
  });

  it("imagem da mesma origem aparece", () => {
    render(<Markdown>{"![Gráfico de custo](/files/grafico.png)"}</Markdown>);
    expect(screen.getByRole("img", { name: "Gráfico de custo" })).toBeInTheDocument();
  });

  it("origem permitida pela prop aparece", () => {
    render(
      <Markdown allowedImageOrigins={["https://arquivos.example"]}>
        {"![Capa](https://arquivos.example/capa.png)"}
      </Markdown>,
    );
    expect(screen.getByRole("img", { name: "Capa" })).toBeInTheDocument();
  });
});

describe("Markdown: lista de tarefas", () => {
  it("cada item vira uma caixa só de leitura, marcada ou não como no texto", () => {
    render(<Markdown>{"- [x] Fazer backup do tema\n- [ ] Avisar o atendimento"}</Markdown>);

    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(2);
    expect(boxes[0]).toBeChecked();
    expect(boxes[1]).not.toBeChecked();
    for (const box of boxes) expect(box).toBeDisabled();
  });

  it("a caixa tem o texto do item como nome acessível", () => {
    render(<Markdown>{"- [x] Fazer backup do tema\n- [ ] Avisar o atendimento"}</Markdown>);

    expect(screen.getByRole("checkbox", { name: "Fazer backup do tema" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Avisar o atendimento" })).not.toBeChecked();
  });

  it("com subtarefas, a caixa de fora tem só o texto do próprio item como nome", () => {
    render(
      <Markdown>
        {"- [ ] Fechar o pedido\n  - [x] Conferir o estoque\n  - [ ] Emitir a fatura"}
      </Markdown>,
    );

    expect(screen.getByRole("checkbox", { name: "Fechar o pedido" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Conferir o estoque" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Emitir a fatura" })).not.toBeChecked();
  });

  it("em lista solta (itens com parágrafo), cada caixa tem o texto do próprio item", () => {
    render(<Markdown>{"- [x] Separar os produtos\n\n- [ ] Agendar a entrega"}</Markdown>);

    expect(screen.getByRole("checkbox", { name: "Separar os produtos" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Agendar a entrega" })).not.toBeChecked();
  });
});

const invoiceTable = "| Item | Valor |\n| --- | ---: |\n| Caneca | 39,90 |\n| Camiseta | 79,00 |";

describe("Markdown: slots", () => {
  it("slot table embrulha o padrão: o wrapper e a tabela aparecem", () => {
    render(
      <Markdown
        slots={{
          table: (_vars, renderDefault) => (
            <section aria-label="Itens da fatura">{renderDefault()}</section>
          ),
        }}
      >
        {invoiceTable}
      </Markdown>,
    );

    const region = screen.getByRole("region", { name: "Itens da fatura" });
    expect(within(region).getByRole("table")).toBeInTheDocument();
    expect(within(region).getByRole("cell", { name: "Caneca" })).toBeInTheDocument();
  });

  it("slot a troca o link e recebe o href", () => {
    render(
      <Markdown
        slots={{
          a: ({ href, children }) => (
            <a href={href} data-router-link="">
              {children}
            </a>
          ),
        }}
      >
        {"Veja o [pedido 42](/pedidos/42)."}
      </Markdown>,
    );

    const link = screen.getByRole("link", { name: "pedido 42" });
    expect(link).toHaveAttribute("href", "/pedidos/42");
    expect(link).toHaveAttribute("data-router-link");
    expect(link).not.toHaveAttribute("target");
  });

  it("slot de img que embrulha o padrão não carrega imagem de outra origem", () => {
    const seen: boolean[] = [];
    const { container } = render(
      <Markdown
        slots={{
          img: (vars, renderDefault) => {
            seen.push(vars.allowed);
            return <figure>{renderDefault()}</figure>;
          },
        }}
      >
        {"![Foto do produto](https://rastreio.example/pixel.png)"}
      </Markdown>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: "Foto do produto" })).toHaveAttribute(
      "href",
      "https://rastreio.example/pixel.png",
    );
    expect(container.querySelector("figure")).not.toBeNull();
    expect(seen.at(-1)).toBe(false);
  });

  it("slot de img recebe allowed verdadeiro para a mesma origem", () => {
    const seen: boolean[] = [];
    render(
      <Markdown
        slots={{
          img: (vars, renderDefault) => {
            seen.push(vars.allowed);
            return renderDefault();
          },
        }}
      >
        {"![Foto do produto](/files/caneca.png)"}
      </Markdown>,
    );

    expect(screen.getByRole("img", { name: "Foto do produto" })).toBeInTheDocument();
    expect(seen.at(-1)).toBe(true);
  });

  it("slot null de hr não desenha o divisor", () => {
    const { container } = render(
      <Markdown slots={{ hr: null }}>{"Pedido fechado.\n\n---\n\nFatura emitida."}</Markdown>,
    );

    expect(container.querySelector("hr")).toBeNull();
    expect(screen.getByText("Fatura emitida.")).toBeInTheDocument();
  });

  it("slot do KitDefaults interno substitui o do provider, e o da instância substitui ambos", () => {
    const text = "Pedido fechado.\n\n---\n\nFatura emitida.";
    const outer = <span data-testid="level-provider" />;
    const inner = <span data-testid="level-subtree" />;
    const { rerender } = render(
      <KitProvider defaults={{ Markdown: { slots: { hr: outer } } }}>
        <KitDefaults value={{ Markdown: { slots: { hr: inner } } }}>
          <Markdown>{text}</Markdown>
        </KitDefaults>
      </KitProvider>,
    );

    expect(screen.getByTestId("level-subtree")).toBeInTheDocument();
    expect(screen.queryByTestId("level-provider")).not.toBeInTheDocument();

    rerender(
      <KitProvider defaults={{ Markdown: { slots: { hr: outer } } }}>
        <KitDefaults value={{ Markdown: { slots: { hr: inner } } }}>
          <Markdown slots={{ hr: <span data-testid="level-instance" /> }}>{text}</Markdown>
        </KitDefaults>
      </KitProvider>,
    );

    expect(screen.getByTestId("level-instance")).toBeInTheDocument();
    expect(screen.queryByTestId("level-subtree")).not.toBeInTheDocument();
    expect(screen.queryByTestId("level-provider")).not.toBeInTheDocument();
  });

  it("slot undefined na instância não apaga o dos padrões", () => {
    render(
      <KitDefaults value={{ Markdown: { slots: { hr: <span data-testid="level-subtree" /> } } }}>
        <Markdown slots={{ hr: undefined }}>{"Pedido fechado.\n\n---\n\nFatura emitida."}</Markdown>
      </KitDefaults>,
    );

    expect(screen.getByTestId("level-subtree")).toBeInTheDocument();
  });

  it("slot null na instância vence o slot dos padrões: o elemento não aparece", () => {
    const { container } = render(
      <KitDefaults value={{ Markdown: { slots: { hr: <span data-testid="level-subtree" /> } } }}>
        <Markdown slots={{ hr: null }}>{"Pedido fechado.\n\n---\n\nFatura emitida."}</Markdown>
      </KitDefaults>,
    );

    expect(screen.queryByTestId("level-subtree")).not.toBeInTheDocument();
    expect(container.querySelector("hr")).toBeNull();
    expect(screen.getByText("Fatura emitida.")).toBeInTheDocument();
  });

  it("slot li que embrulha o padrão mantém a caixa da tarefa com o texto do item", () => {
    const tasks: boolean[] = [];
    render(
      <Markdown
        slots={{
          li: (vars, renderDefault) => {
            tasks.push(vars.task);
            return <Fragment>{renderDefault()}</Fragment>;
          },
        }}
      >
        {"- [ ] Fechar o pedido\n  - [x] Conferir o estoque\n- Item comum"}
      </Markdown>,
    );

    expect(screen.getByRole("checkbox", { name: "Fechar o pedido" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Conferir o estoque" })).toBeChecked();
    expect(tasks).toContain(true);
    expect(tasks).toContain(false);
  });

  it("slot codeBlock recebe o código e a linguagem", () => {
    render(
      <Markdown
        slots={{
          codeBlock: ({ code, language }) => (
            <pre data-testid="custom-code" data-language={language}>
              {code}
            </pre>
          ),
        }}
      >
        {"```sql\nselect * from pedidos;\n```"}
      </Markdown>,
    );

    const block = screen.getByTestId("custom-code");
    expect(block).toHaveTextContent("select * from pedidos;");
    expect(block).toHaveAttribute("data-language", "sql");
  });
});

describe("Markdown: classNames", () => {
  it("classNames.th chega em cada cabeçalho e o padrão de Markdown soma em td", () => {
    render(
      <KitDefaults value={{ Markdown: { classNames: { td: "level-subtree" } } }}>
        <Markdown classNames={{ th: "custom-head", td: "custom-cell" }}>{invoiceTable}</Markdown>
      </KitDefaults>,
    );

    for (const header of screen.getAllByRole("columnheader")) {
      expect(header).toHaveClass("custom-head");
    }
    for (const cell of screen.getAllByRole("cell")) {
      expect(cell).toHaveClass("level-subtree", "custom-cell");
    }
  });

  it("classNames chegam nas partes de lista, citação, código e caixa de tarefa", async () => {
    const { container } = render(
      <Markdown
        classNames={{
          blockquote: "custom-quote",
          li: "custom-item",
          tr: "custom-row",
          codeBlock: "custom-code",
          taskCheckbox: "custom-box",
        }}
      >
        {`> Entrega amanhã.\n\n- [x] Separar\n\n${invoiceTable}\n\n\`\`\`txt\nok\n\`\`\``}
      </Markdown>,
    );

    expect(container.querySelector("blockquote")).toHaveClass("custom-quote");
    expect(screen.getByRole("listitem")).toHaveClass("custom-item");
    expect(screen.getByRole("checkbox", { name: "Separar" })).toHaveClass("custom-box");
    for (const row of screen.getAllByRole("row")) expect(row).toHaveClass("custom-row");
    await screen.findByRole("button", { name: "Copiar código" });
    expect(container.querySelector("[data-slot=kit-code-block]")).toHaveClass("custom-code");
  });

  it("rerender com classNames iguais em objeto novo não remonta o bloco de código nem a caixa", async () => {
    const text = "- [x] Separar\n\n```txt\nok\n```";
    const { rerender } = render(<Markdown classNames={{ li: "custom-item" }}>{text}</Markdown>);
    const copy = await screen.findByRole("button", { name: "Copiar código" });
    const box = screen.getByRole("checkbox", { name: "Separar" });

    rerender(<Markdown classNames={{ li: "custom-item" }}>{text}</Markdown>);

    expect(screen.getByRole("button", { name: "Copiar código" })).toBe(copy);
    expect(screen.getByRole("checkbox", { name: "Separar" })).toBe(box);
  });
});

describe("Markdown: contrato das partes", () => {
  it("as variáveis dos slots têm exatamente as chaves das partes", () => {
    type Keys = keyof MarkdownSlotVars;
    const exact: [Keys] extends [MarkdownPart]
      ? [MarkdownPart] extends [Keys]
        ? true
        : false
      : false = true;
    expect(exact).toBe(true);
    expect(markdownParts).toContain("tr");
  });

  it("parte desconhecida em classNames e em slots não compila", () => {
    // @ts-expect-error — `tabela` não é parte do Markdown.
    const classNames: MarkdownProps["classNames"] = { tabela: "x" };
    // @ts-expect-error — `tabela` não é parte do Markdown.
    const slots: MarkdownProps["slots"] = { tabela: null };
    expect([classNames, slots]).toHaveLength(2);
  });
});
