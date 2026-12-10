import { Fragment, type ReactElement } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { closePartialMarkdown } from "./close-partial-markdown";
import {
  Markdown,
  markdownParts,
  markdownStates,
  type MarkdownPart,
  type MarkdownProps,
  type MarkdownSlotVars,
} from "./markdown";
import { KitDefaults } from "../../../lib/kit-defaults";
import { checkSlotsAndAttrs } from "../../../test/piece-contract";
import { KitProvider, type LinkRenderer } from "../../../lib/kit-provider";

/** Texto de todos os blocos de código renderizados. */
function codeBlocksText(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("pre")).map((pre) => pre.textContent ?? "");
}

describe("Markdown: renderizador sob demanda", () => {
  it("mostra o texto cru na primeira pintura e troca pelo renderizado quando o renderizador chega", async () => {
    // Módulo novo: o renderizador ainda não carregou nesta instância do `lazy`.
    vi.resetModules();
    const fresh = await import("./markdown");
    const source = "**Pedido 42** confirmado.\n\n- Caneca\n- Camiseta";

    const { container } = render(<fresh.Markdown className="max-w-md">{source}</fresh.Markdown>);

    // Antes do renderizador, o fonte aparece como veio, sem caixa vazia.
    const root = container.querySelector("[data-slot=markdown]");
    expect(root).toHaveTextContent("**Pedido 42** confirmado. - Caneca - Camiseta");
    expect(root).toHaveClass("max-w-md");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    expect(await screen.findByRole("list")).toBeInTheDocument();
    expect(screen.getByText("Pedido 42", { selector: "strong" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=markdown]")).not.toHaveTextContent("**");
  });

  it("falha ao carregar o renderizador: mostra o texto cru, não derruba a árvore e tenta de novo na próxima montagem", async () => {
    const network = { fail: true };
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.resetModules();
    vi.doMock("./markdown-renderer", async (importOriginal) => {
      if (network.fail) throw new Error("Falha de rede ao baixar o chunk.");
      return importOriginal();
    });
    try {
      const fresh = await import("./markdown");
      const source = "**Pedido 42** confirmado.\n\n- Caneca\n- Camiseta";
      const page = (
        <main>
          <h1>Resumo do pedido</h1>
          <fresh.Markdown>{source}</fresh.Markdown>
        </main>
      );

      const first = render(page);
      // O aviso de dev sai quando a falha chega ao boundary do Markdown.
      await vi.waitFor(() =>
        expect(consoleError).toHaveBeenCalledWith(
          "Markdown: o renderizador não carregou. O texto aparece sem formatação.",
        ),
      );
      expect(screen.getByRole("heading", { name: "Resumo do pedido" })).toBeInTheDocument();
      expect(first.container.querySelector("[data-slot=markdown]")).toHaveTextContent(
        "**Pedido 42** confirmado. - Caneca - Camiseta",
      );
      expect(screen.queryByRole("list")).not.toBeInTheDocument();
      first.unmount();

      // A rede volta: a próxima montagem refaz o `import()` e renderiza.
      network.fail = false;
      render(page);
      expect(await screen.findByRole("list")).toBeInTheDocument();
      expect(screen.getByText("Pedido 42", { selector: "strong" })).toBeInTheDocument();
    } finally {
      vi.doUnmock("./markdown-renderer");
      consoleError.mockRestore();
    }
  });
});

describe("Markdown: bloco de código enquanto o destaque carrega", () => {
  it("o bloco provisório rola pelo teclado: recebe o foco pelo Tab e tem nome", async () => {
    // O destaque nunca chega: o bloco fica no provisório, como na primeira
    // pintura de uma tela estreita, onde o código transborda.
    vi.resetModules();
    vi.doMock("../code-block/code-block", () => new Promise(() => undefined));
    try {
      const fresh = await import("./markdown");
      const user = userEvent.setup();
      render(
        <fresh.Markdown>
          {'Resposta do pedido:\n\n```json\n{ "pedido": 1042 }\n```'}
        </fresh.Markdown>,
      );
      await screen.findByText("Resposta do pedido:");

      await user.tab();
      expect(screen.getByRole("group", { name: "Código json" })).toHaveFocus();
    } finally {
      // Sem o reset, a importação pendurada fica no cache e os testes
      // seguintes esperam por um destaque que nunca chega.
      vi.doUnmock("../code-block/code-block");
      vi.resetModules();
    }
  });
});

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

  it("abertura de cerca sem a linguagem completa não desenha bloco vazio", async () => {
    const { container } = render(<Markdown streaming>{"Segue o script:\n\n```pyt"}</Markdown>);

    expect(await screen.findByText("Segue o script:")).toBeInTheDocument();
    expect(container.querySelector("pre")).toBeNull();
    expect(container).not.toHaveTextContent("```");
  });

  it("tabela pela metade: segura o cabeçalho até a linha separadora e então vira tabela", async () => {
    const header = "Resumo da semana:\n\n| Produto | Preço |";
    const { rerender } = render(<Markdown streaming>{header}</Markdown>);

    expect(await screen.findByText("Resumo da semana:")).toBeInTheDocument();
    expect(screen.queryByText(/\| Produto/)).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    rerender(<Markdown streaming>{`${header}\n| --- | --- |\n| Caneca | 39,90 |\n`}</Markdown>);

    expect(screen.getByRole("columnheader", { name: "Produto" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Caneca" })).toBeInTheDocument();
  });

  it("com o stream encerrado, o texto aparece como veio", async () => {
    // Em stream, esta linha seria segurada como cabeçalho de tabela.
    render(<Markdown>{"| a | b |"}</Markdown>);

    // O parágrafo é do renderizador; o texto cru de antes dele não está num `<p>`.
    expect(await screen.findByText("| a | b |", { selector: "p" })).toBeInTheDocument();
  });

  it.each(["Opções:\n-", "Opções:\n- ", "Opções:\n=="])(
    "linha de traços pela metade não transforma o parágrafo anterior em título (%j)",
    async (text) => {
      render(<Markdown streaming>{text}</Markdown>);

      expect(await screen.findByText("Opções:")).toBeInTheDocument();
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    },
  );
});

describe("Markdown — conteúdo não confiável", () => {
  it("não executa HTML cru nem link javascript:", async () => {
    const { container } = render(
      <Markdown>
        {
          '<img src="x" onerror="alert(1)">\n\n<script>alert(1)</script>\n\n[abrir](javascript:alert(1))'
        }
      </Markdown>,
    );

    expect(await screen.findByText("abrir")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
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
  it("imagem de outra origem não carrega: vira link para a imagem", async () => {
    const { container } = render(
      <Markdown>{"Veja: ![Gráfico de custo](https://rastreio.example/pixel.png)"}</Markdown>,
    );

    expect(await screen.findByRole("link", { name: "Gráfico de custo" })).toHaveAttribute(
      "href",
      "https://rastreio.example/pixel.png",
    );
    expect(container.querySelector("img")).toBeNull();
  });

  it("imagem da mesma origem aparece", async () => {
    render(<Markdown>{"![Gráfico de custo](/files/grafico.png)"}</Markdown>);
    expect(await screen.findByRole("img", { name: "Gráfico de custo" })).toBeInTheDocument();
  });

  it("origem permitida pela prop aparece", async () => {
    render(
      <Markdown allowedImageOrigins={["https://arquivos.example"]}>
        {"![Capa](https://arquivos.example/capa.png)"}
      </Markdown>,
    );
    expect(await screen.findByRole("img", { name: "Capa" })).toBeInTheDocument();
  });
});

/** Render do servidor: sem `window`, como no Node. */
function renderWithoutWindow(element: ReactElement): string {
  vi.stubGlobal("window", undefined);
  try {
    return renderToString(element);
  } finally {
    vi.unstubAllGlobals();
  }
}

// Estável (constante de módulo), como o `KitProvider` pede.
const routerLink: LinkRenderer = (href, children, props) => (
  <a href={href} data-router-link="" {...props}>
    {children}
  </a>
);

describe("Markdown: links", () => {
  it("link relativo vai pelo linkRenderer na mesma aba", async () => {
    render(
      <KitProvider linkRenderer={routerLink}>
        <Markdown>{"Veja o [pedido 42](/pedidos/42)."}</Markdown>
      </KitProvider>,
    );

    const link = await screen.findByRole("link", { name: "pedido 42" });
    expect(link).toHaveAttribute("href", "/pedidos/42");
    expect(link).toHaveAttribute("data-router-link");
    expect(link).not.toHaveAttribute("target");
  });

  it("link externo abre em nova aba e same-tab tira o _blank", async () => {
    const text = "Rastreie no [site da transportadora](https://transportadora.example/rastreio).";
    const { rerender } = render(<Markdown>{text}</Markdown>);

    const link = await screen.findByRole("link", { name: "site da transportadora" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");

    rerender(<Markdown externalLinks="same-tab">{text}</Markdown>);
    const sameTab = screen.getByRole("link", { name: "site da transportadora" });
    expect(sameTab).toHaveAttribute("href", "https://transportadora.example/rastreio");
    expect(sameTab).not.toHaveAttribute("target");
  });

  it("link absoluto da mesma origem vai pelo linkRenderer na mesma aba", async () => {
    const href = `${window.location.origin}/pedidos/42`;
    render(
      <KitProvider linkRenderer={routerLink}>
        <Markdown>{`Veja o [pedido 42](${href}).`}</Markdown>
      </KitProvider>,
    );

    const link = await screen.findByRole("link", { name: "pedido 42" });
    // A origem da tela é lida num efeito: depois dele, o link é interno.
    await vi.waitFor(() => expect(link).not.toHaveAttribute("target"));
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("data-router-link");
  });

  it("hidrata o HTML do servidor sem divergência e depois aplica a origem da tela", async () => {
    const image = `${window.location.origin}/files/capa.png`;
    const text = `![Capa](${image}) no [pedido](${window.location.origin}/pedidos/42).`;
    // Carrega o renderizador no cliente antes do render do servidor.
    const first = render(<Markdown>{text}</Markdown>);
    await screen.findByRole("link", { name: "pedido" });
    first.unmount();

    const html = renderWithoutWindow(<Markdown>{text}</Markdown>);
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const consoleError = vi.spyOn(console, "error");
    let root: Root | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, <Markdown>{text}</Markdown>);
      });

      expect(await within(container).findByRole("img", { name: "Capa" })).toHaveAttribute(
        "src",
        image,
      );
      expect(within(container).getByRole("link", { name: "pedido" })).not.toHaveAttribute("target");
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });

  it("o primeiro render não lê window.location", async () => {
    const text =
      "![Capa](/files/capa.png) e ![Pixel](https://rastreio.example/pixel.png), no [pedido](/pedidos/42).";
    // Carrega o renderizador no cliente: o render do servidor sai já desenhado.
    render(<Markdown>{text}</Markdown>);
    await screen.findByRole("img", { name: "Capa" });

    const html = renderWithoutWindow(<Markdown>{text}</Markdown>);

    // A mesma regra do cliente: relativa carrega; a de fora vira link.
    expect(html).toContain('src="/files/capa.png"');
    expect(html).not.toContain('src="https://rastreio.example/pixel.png"');
    expect(html).toContain('href="https://rastreio.example/pixel.png"');
  });
});

describe("Markdown: lista de tarefas", () => {
  it("cada item vira uma caixa só de leitura, marcada ou não como no texto", async () => {
    render(<Markdown>{"- [x] Fazer backup do tema\n- [ ] Avisar o atendimento"}</Markdown>);

    const boxes = await screen.findAllByRole("checkbox");
    expect(boxes).toHaveLength(2);
    expect(boxes[0]).toBeChecked();
    expect(boxes[1]).not.toBeChecked();
    for (const box of boxes) expect(box).toBeDisabled();
  });

  it("a caixa tem o texto do item como nome acessível", async () => {
    render(<Markdown>{"- [x] Fazer backup do tema\n- [ ] Avisar o atendimento"}</Markdown>);

    expect(await screen.findByRole("checkbox", { name: "Fazer backup do tema" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Avisar o atendimento" })).not.toBeChecked();
  });

  it("com subtarefas, a caixa de fora tem só o texto do próprio item como nome", async () => {
    render(
      <Markdown>
        {"- [ ] Fechar o pedido\n  - [x] Conferir o estoque\n  - [ ] Emitir a fatura"}
      </Markdown>,
    );

    expect(await screen.findByRole("checkbox", { name: "Fechar o pedido" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Conferir o estoque" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Emitir a fatura" })).not.toBeChecked();
  });

  it("em lista solta (itens com parágrafo), cada caixa tem o texto do próprio item", async () => {
    render(<Markdown>{"- [x] Separar os produtos\n\n- [ ] Agendar a entrega"}</Markdown>);

    expect(await screen.findByRole("checkbox", { name: "Separar os produtos" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Agendar a entrega" })).not.toBeChecked();
  });
});

const invoiceTable = "| Item | Valor |\n| --- | ---: |\n| Caneca | 39,90 |\n| Camiseta | 79,00 |";

describe("Markdown: slots", () => {
  it("slot table embrulha o padrão: o wrapper e a tabela aparecem", async () => {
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

    const region = await screen.findByRole("region", { name: "Itens da fatura" });
    expect(within(region).getByRole("table")).toBeInTheDocument();
    expect(within(region).getByRole("cell", { name: "Caneca" })).toBeInTheDocument();
  });

  it("slot a troca o link e recebe o href", async () => {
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

    const link = await screen.findByRole("link", { name: "pedido 42" });
    expect(link).toHaveAttribute("href", "/pedidos/42");
    expect(link).toHaveAttribute("data-router-link");
    expect(link).not.toHaveAttribute("target");
  });

  it("slot de img que embrulha o padrão não carrega imagem de outra origem", async () => {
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

    expect(await screen.findByRole("link", { name: "Foto do produto" })).toHaveAttribute(
      "href",
      "https://rastreio.example/pixel.png",
    );
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("figure")).not.toBeNull();
    expect(seen.at(-1)).toBe(false);
  });

  it("slot de img recebe allowed verdadeiro para a mesma origem", async () => {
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

    expect(await screen.findByRole("img", { name: "Foto do produto" })).toBeInTheDocument();
    expect(seen.at(-1)).toBe(true);
  });

  it("slot null de hr não desenha o divisor", async () => {
    const { container } = render(
      <Markdown slots={{ hr: null }}>{"Pedido fechado.\n\n---\n\nFatura emitida."}</Markdown>,
    );

    expect(await screen.findByText("Fatura emitida.")).toBeInTheDocument();
    expect(container.querySelector("hr")).toBeNull();
  });

  it("slot do KitDefaults interno substitui o do provider, e o da instância substitui ambos", async () => {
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

    expect(await screen.findByTestId("level-subtree")).toBeInTheDocument();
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

  it("slot undefined na instância não apaga o dos padrões", async () => {
    render(
      <KitDefaults value={{ Markdown: { slots: { hr: <span data-testid="level-subtree" /> } } }}>
        <Markdown slots={{ hr: undefined }}>{"Pedido fechado.\n\n---\n\nFatura emitida."}</Markdown>
      </KitDefaults>,
    );

    expect(await screen.findByTestId("level-subtree")).toBeInTheDocument();
  });

  it("slot null na instância vence o slot dos padrões: o elemento não aparece", async () => {
    const { container } = render(
      <KitDefaults value={{ Markdown: { slots: { hr: <span data-testid="level-subtree" /> } } }}>
        <Markdown slots={{ hr: null }}>{"Pedido fechado.\n\n---\n\nFatura emitida."}</Markdown>
      </KitDefaults>,
    );

    expect(await screen.findByText("Fatura emitida.")).toBeInTheDocument();
    expect(screen.queryByTestId("level-subtree")).not.toBeInTheDocument();
    expect(container.querySelector("hr")).toBeNull();
  });

  it("slot li que embrulha o padrão mantém a caixa da tarefa com o texto do item", async () => {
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

    expect(await screen.findByRole("checkbox", { name: "Fechar o pedido" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Conferir o estoque" })).toBeChecked();
    expect(tasks).toContain(true);
    expect(tasks).toContain(false);
  });

  it("slot codeBlock recebe o código e a linguagem", async () => {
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

    const block = await screen.findByTestId("custom-code");
    expect(block).toHaveTextContent("select * from pedidos;");
    expect(block).toHaveAttribute("data-language", "sql");
  });
});

describe("Markdown: classNames", () => {
  it("classNames.th chega em cada cabeçalho e o padrão de Markdown soma em td", async () => {
    render(
      <KitDefaults value={{ Markdown: { classNames: { td: "level-subtree" } } }}>
        <Markdown classNames={{ th: "custom-head", td: "custom-cell" }}>{invoiceTable}</Markdown>
      </KitDefaults>,
    );

    for (const header of await screen.findAllByRole("columnheader")) {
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

    expect(await screen.findByRole("listitem")).toHaveClass("custom-item");
    expect(container.querySelector("blockquote")).toHaveClass("custom-quote");
    expect(screen.getByRole("checkbox", { name: "Separar" })).toHaveClass("custom-box");
    for (const row of screen.getAllByRole("row")) expect(row).toHaveClass("custom-row");
    await screen.findByRole("button", { name: "Copiar código" });
    expect(container.querySelector("[data-slot=code-block]")).toHaveClass("custom-code");
  });

  it("slotProps.codeBlock chega ao CodeBlock e soma à classNames.codeBlock", async () => {
    const { container } = render(
      <Markdown
        classNames={{ codeBlock: "custom-code" }}
        slotProps={{ codeBlock: { className: "slot-code", classNames: { header: "slot-header" } } }}
      >
        {"```txt\nok\n```"}
      </Markdown>,
    );

    await screen.findByRole("button", { name: "Copiar código" });
    const block = container.querySelector("[data-slot=code-block]");
    expect(block).toHaveClass("custom-code", "slot-code");
    expect(container.querySelector("[data-slot=code-block-header]")).toHaveClass("slot-header");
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

describe("Markdown: guarda dos elementos renderizados", () => {
  it("data-slot e data-* da tabela e do bloco de código seguem o contrato", async () => {
    render(<Markdown>{`${invoiceTable}\n\n\`\`\`ts\nconst total = 42;\n\`\`\``}</Markdown>);
    // Espera o renderizador (lazy) e o bloco de código desenhados.
    await screen.findByRole("button", { name: "Copiar código" });
    expect(document.querySelector("[data-slot=markdown-table-frame]")).not.toBeNull();

    const violations = checkSlotsAndAttrs(
      {
        slot: "markdown",
        parts: markdownParts,
        states: markdownStates,
        subpieceSlots: ["code-block", "button"],
        internalAttrs: [
          "data-variant",
          "data-size",
          "data-copied",
          "data-wrap",
          "data-numbered",
          "data-base-ui-focusable",
          "data-base-ui-tooltip-trigger",
          "data-rootownerid",
        ],
      },
      "markdown",
    );
    expect(violations, violations.join("\n")).toEqual([]);
  });
});

describe("Markdown: contrato das partes", () => {
  it("as variáveis dos slots têm as chaves das partes, menos as molduras da tabela", () => {
    // `tableFrame` é a moldura do kit: sem slot (o slot `table` a embrulha).
    type Keys = keyof MarkdownSlotVars;
    type SlotParts = Exclude<MarkdownPart, "tableFrame" | "tableBorder">;
    const exact: [Keys] extends [SlotParts] ? ([SlotParts] extends [Keys] ? true : false) : false =
      true;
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

describe("Markdown: moldura da tabela", () => {
  afterEach(() => vi.restoreAllMocks());

  it("classNames.tableFrame vai no elemento que rola e leva os data-scroll-*", async () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(800);
    render(<Markdown classNames={{ tableFrame: "custom-frame" }}>{invoiceTable}</Markdown>);

    const frame = await screen.findByRole("region");
    expect(frame).toHaveClass("custom-frame");
    expect(frame).toHaveAttribute("data-scroll-end");
    expect(screen.getByRole("table")).not.toHaveClass("custom-frame");
  });
});
