import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { closePartialMarkdown } from "./close-partial-markdown";
import { Markdown } from "./markdown";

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
