import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ThemeRegistration } from "shiki/core";
import { describe, expect, it, vi } from "vitest";

import { KitDefaults } from "../../../lib/kit-defaults";
import type { CodeTheme } from "../../../lib/highlighter";
import { Markdown } from "../markdown/markdown";
import { CodeBlock } from "./code-block";

// Tema mínimo: só a palavra-chave ganha cor própria, para o teste saber de
// qual tema veio a cor.
function minimalTheme(name: string, type: "light" | "dark", keyword: string): ThemeRegistration {
  return {
    name,
    type,
    colors: {
      "editor.foreground": type === "light" ? "#111111" : "#eeeeee",
      "editor.background": type === "light" ? "#ffffff" : "#000000",
    },
    tokenColors: [{ scope: ["keyword", "storage"], settings: { foreground: keyword } }],
  };
}

// Loaders estáveis (constantes de módulo), como a TSDoc do tema pede.
const testTheme: CodeTheme = {
  light: () => Promise.resolve({ default: minimalTheme("test-red-light", "light", "#aa0000") }),
  dark: () => Promise.resolve({ default: minimalTheme("test-green-dark", "dark", "#00aa00") }),
};

const otherTheme: CodeTheme = {
  light: () => Promise.resolve({ default: minimalTheme("test-blue-light", "light", "#0000aa") }),
  dark: () => Promise.resolve({ default: minimalTheme("test-gray-dark", "dark", "#888888") }),
};

function lightColor(element: HTMLElement) {
  return element.style.getPropertyValue("--shiki-light").toLowerCase();
}

describe("CodeBlock: tema do realce", () => {
  it("o tema passado colore o código", async () => {
    render(<CodeBlock code="const total = 1" language="ts" theme={testTheme} />);

    const keyword = await screen.findByText("const");

    expect(lightColor(keyword)).toBe("#aa0000");
    expect(keyword.style.getPropertyValue("--shiki-dark").toLowerCase()).toBe("#00aa00");
  });

  it("defaults.CodeBlock.theme vale para o bloco dentro do Markdown", async () => {
    render(
      <KitDefaults value={{ CodeBlock: { theme: testTheme } }}>
        <Markdown>{"Veja:\n\n```ts\nconst total = 1\n```"}</Markdown>
      </KitDefaults>,
    );

    const keyword = await screen.findByText("const");

    expect(lightColor(keyword)).toBe("#aa0000");
  });

  it("trocar o tema com o bloco montado recolore sem sobra do anterior", async () => {
    const code = "const total = 1\nlet frete = 2";
    const { container, rerender } = render(
      <CodeBlock code={code} language="ts" theme={testTheme} />,
    );
    expect(lightColor(await screen.findByText("const"))).toBe("#aa0000");

    rerender(<CodeBlock code={code} language="ts" theme={otherTheme} />);

    await waitFor(() => expect(lightColor(screen.getByText("const"))).toBe("#0000aa"));
    expect(lightColor(screen.getByText("let"))).toBe("#0000aa");
    const colors = [...container.querySelectorAll<HTMLElement>("[style]")].map(lightColor);
    expect(colors).not.toContain("#aa0000");
  });

  it("linguagem fora da lista sai sem cor com qualquer tema", async () => {
    const { container, rerender } = render(
      <CodeBlock code="MOVE TOTAL TO SALDO" language="cobol" theme={testTheme} />,
    );
    rerender(<CodeBlock code="MOVE TOTAL TO SALDO" language="cobol" theme={otherTheme} />);

    // Um bloco em linguagem da lista, renderizado depois: o `const` só vira um
    // elemento à parte quando o realce dele roda. Achá-lo prova que o realce
    // do bloco em cobol, pedido antes, também já teve tempo de rodar.
    render(<CodeBlock code="const total = 1" language="ts" theme={otherTheme} />);
    await screen.findByText("const");

    expect(screen.getByText("MOVE TOTAL TO SALDO")).toBeInTheDocument();
    expect(container.querySelector("[style*='--shiki']")).toBeNull();
  });
});

describe("CodeBlock: nome do código", () => {
  it("o código tem nome (grupo)", () => {
    // Com título, o nome é o título.
    const { rerender } = render(
      <CodeBlock code="select * from pedidos" language="sql" title="pedidos.sql" />,
    );
    expect(screen.getByRole("group", { name: "pedidos.sql" })).toBeInTheDocument();

    // Sem título, o nome diz que é código e, quando há, a linguagem.
    rerender(<CodeBlock code='{ "pedido": 42 }' language="json" />);
    expect(screen.getByRole("group", { name: "Código json" })).toBeInTheDocument();

    rerender(<CodeBlock code="Erro 422: o CEP de entrega é obrigatório." />);
    expect(screen.getByRole("group", { name: "Código" })).toBeInTheDocument();
  });
});

describe("CodeBlock: família do papel code", () => {
  it("o código segue o token de família do papel, sem a mono fixa do primitivo", () => {
    render(<CodeBlock code="select * from pedidos" language="sql" title="pedidos.sql" />);

    const content = screen.getByRole("group", { name: "pedidos.sql" });
    expect(content).not.toHaveClass("font-mono");
    // O `code` de dentro herda do bloco, não leva a mono do preflight.
    expect(content).toHaveClass("[&_code]:[font-family:inherit]");
  });
});

describe("CodeBlock: classNames", () => {
  it("classNames.title chega no título e classNames.copy no botão de copiar", () => {
    render(
      <CodeBlock
        code="select * from pedidos"
        title="pedidos.sql"
        classNames={{ title: "custom-title", copy: "custom-copy" }}
      />,
    );

    expect(screen.getByText("pedidos.sql")).toHaveClass("custom-title");
    expect(screen.getByRole("button", { name: "Copiar código" })).toHaveClass("custom-copy");
  });

  it("className e classNames dos padrões somam com os da instância", () => {
    const { container } = render(
      <KitDefaults
        value={{ CodeBlock: { className: "custom-root", classNames: { header: "custom-head" } } }}
      >
        <CodeBlock
          code="select * from pedidos"
          title="pedidos.sql"
          classNames={{ header: "custom-own-head", line: "custom-line" }}
        />
      </KitDefaults>,
    );

    expect(container.querySelector("[data-slot=code-block]")).toHaveClass("custom-root");
    const header = container.querySelector("[data-slot=code-block-header]");
    expect(header).toHaveClass("custom-head");
    expect(header).toHaveClass("custom-own-head");
    expect(container.querySelector("[data-slot=code-block-line]")).toHaveClass("custom-line");
  });
});

describe("CodeBlock: slotProps.copy", () => {
  it("onClick roda ao clicar em copiar e variant chega ao botão", async () => {
    const onClick = vi.fn();
    // O jsdom não tem área de transferência: o botão a chama depois do `onClick`.
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: () => Promise.resolve() } });
    render(
      <CodeBlock
        code="echo ok"
        language="bash"
        slotProps={{ copy: { onClick, variant: "outline" } }}
      />,
    );

    const copy = await screen.findByRole("button", { name: "Copiar código" });
    fireEvent.click(copy);

    expect(onClick).toHaveBeenCalledTimes(1);
    // A variante do primitivo é só classe: a `outline` difere da `ghost` padrão.
    const plain = render(<CodeBlock code="echo ok" language="bash" />);
    const [, defaultCopy] = await screen.findAllByRole("button", { name: "Copiar código" });
    expect(copy.className).not.toBe(defaultCopy.className);
    plain.unmount();
    vi.unstubAllGlobals();
  });
});
