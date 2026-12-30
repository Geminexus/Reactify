import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("o bloco simples é decorativo e não anuncia carregamento", () => {
    render(<Skeleton className="h-4 w-32" />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("o preset anuncia o carregamento da região", () => {
    render(<Skeleton preset="text" lines={4} />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("o aria-label de quem usa vira o nome do carregamento", () => {
    render(<Skeleton preset="list" rows={2} aria-label="Carregando clientes" />);

    expect(screen.getByRole("status", { name: "Carregando clientes" })).toBeInTheDocument();
  });

  it("um aria-label indefinido não apaga o nome padrão", () => {
    // Quem repassa props opcionais manda a chave com `undefined`.
    const props: { "aria-label"?: string } = { "aria-label": undefined };
    render(<Skeleton preset="card" {...props} />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("a tabela por número tem tantas colunas quanto o pedido", () => {
    render(<Skeleton preset="table" columns={5} rows={3} />);

    const loading = screen.getByRole("status", { name: "Carregando" });
    expect(within(loading).getAllByRole("columnheader", { hidden: true })).toHaveLength(5);
  });

  it("a tabela por descrição repete o cabeçalho real das colunas", () => {
    render(
      <Skeleton
        preset="table"
        columns={[
          { header: "Produto", width: "10rem" },
          { header: "Estoque", width: "3rem", align: "end" },
        ]}
      />,
    );

    const headers = within(screen.getByRole("status")).getAllByRole("columnheader", {
      hidden: true,
    });
    expect(headers.map((header) => header.textContent)).toEqual(["Produto", "Estoque"]);
  });
});

describe("Skeleton classNames", () => {
  it("className vai na região e classNames.block em cada bloco do preset", () => {
    render(
      <KitDefaults value={{ Skeleton: { className: "custom-region-defaults" } }}>
        <Skeleton
          preset="text"
          lines={3}
          aria-label="Carregando clientes"
          className="custom-region"
          classNames={{ block: "custom-block" }}
        />
      </KitDefaults>,
    );

    const region = screen.getByRole("status", { name: "Carregando clientes" });
    expect(region).toHaveClass("custom-region", "custom-region-defaults");
    expect(region.querySelectorAll(".custom-block")).toHaveLength(3);
  });

  it("classNames.block dos padrões soma no bloco da tabela", () => {
    render(
      <KitDefaults value={{ Skeleton: { classNames: { block: "custom-block-defaults" } } }}>
        <Skeleton preset="table" rows={2} columns={2} />
      </KitDefaults>,
    );

    const region = screen.getByRole("status", { name: "Carregando" });
    expect(region.querySelectorAll(".custom-block-defaults").length).toBeGreaterThan(0);
  });
});

describe("Skeleton envoltório", () => {
  it("loading false mostra os filhos; true, o preset", () => {
    const { rerender } = render(
      <Skeleton preset="card" loading={false}>
        <p>Pedido 1042</p>
      </Skeleton>,
    );

    expect(screen.getByText("Pedido 1042")).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    rerender(
      <Skeleton preset="card" loading>
        <p>Pedido 1042</p>
      </Skeleton>,
    );

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryByText("Pedido 1042")).not.toBeInTheDocument();
  });

  it("preset com filhos e sem loading avisa que os filhos não aparecem", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <Skeleton preset="card">
          <p>Fatura 2024-118</p>
        </Skeleton>,
      );

      expect(error).toHaveBeenCalledWith(expect.stringContaining("`loading`"));
    } finally {
      error.mockRestore();
    }
  });

  // O aviso sai uma vez por mensagem: o caso dos padrões cobre o `hide`
  // resolvido (a instância passa pelo mesmo caminho).
  it("`hide` resolvido (aqui, dos padrões) com loading false avisa que não esconde os filhos", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <KitDefaults value={{ Skeleton: { hide: "md" } }}>
          <Skeleton preset="card" loading={false}>
            <p>Estoque do depósito</p>
          </Skeleton>
        </KitDefaults>,
      );

      expect(screen.getByText("Estoque do depósito")).toBeVisible();
      expect(error).toHaveBeenCalledWith(expect.stringContaining("Skeleton: `hide`"));
    } finally {
      error.mockRestore();
    }
  });
});

describe("Skeleton preset table: densidade da subárvore", () => {
  it("sem density, a célula lê a variável da subárvore", () => {
    render(
      <div data-density="compact">
        <Skeleton preset="table" rows={1} columns={2} />
      </div>,
    );

    expect(document.querySelector("tbody td")).toHaveClass("py-(--density-row-padding-y)");
  });

  it("com density, a célula lê a variável da densidade pedida", () => {
    render(
      <div data-density="compact">
        <Skeleton preset="table" rows={1} columns={2} density="comfortable" />
      </div>,
    );

    expect(document.querySelector("tbody td")).toHaveClass(
      "py-(--density-comfortable-row-padding-y)",
    );
  });
});

describe("Skeleton presets list e card: densidade da subárvore", () => {
  it.each([
    {
      preset: "list",
      selector: "[aria-hidden] > div > div",
      expected: "py-(--density-row-padding-y)",
    },
    { preset: "card", selector: "[aria-hidden] > div", expected: "p-(--density-block-padding)" },
  ] as const)(
    "$preset sem density lê a variável da subárvore",
    ({ preset, selector, expected }) => {
      render(
        <div data-density="compact">
          <Skeleton preset={preset} />
        </div>,
      );

      expect(document.querySelector(selector)).toHaveClass(expected);
    },
  );

  it("list solto com density usa a escala da célula, como as linhas da List", () => {
    render(<Skeleton preset="list" rows={1} density="compact" />);

    expect(document.querySelector("[aria-hidden] > div")).toHaveClass(
      "[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    );
    expect(document.querySelector("[aria-hidden] > div > div")).toHaveClass(
      "py-(--density-row-padding-y)",
    );
  });

  it("table em cartões (contêiner estreito) herda a densidade da subárvore", () => {
    render(
      <div data-density="compact">
        <Skeleton preset="table" rows={1} columns={2} />
      </div>,
    );

    expect(document.querySelector(".hidden > div")).toHaveClass("p-(--density-block-padding)");
  });
});

describe("Skeleton: densidade por breakpoint e cardBelow", () => {
  it("density por breakpoint vira uma classe por breakpoint, também vinda da global", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <KitDefaults value={{ global: { density: { base: "compact", md: "comfortable" } } }}>
          <Skeleton preset="table" rows={1} columns={1} />
        </KitDefaults>,
      );
      const cell = document.querySelector("tbody td");
      expect(cell).toHaveClass("py-(--density-compact-row-padding-y)");
      expect(cell).toHaveClass("md:py-(--density-comfortable-row-padding-y)");
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("cardBelow vai ao data-card-below do contêiner; false vira none", () => {
    const { rerender } = render(<Skeleton preset="table" rows={1} columns={1} />);
    expect(screen.getByRole("status")).toHaveAttribute("data-card-below", "md");
    rerender(<Skeleton preset="table" rows={1} columns={1} cardBelow={false} />);
    expect(screen.getByRole("status")).toHaveAttribute("data-card-below", "none");
  });
});

it("o cardBelow do KitDefaults.Skeleton chega ao preset table", () => {
  render(
    <KitDefaults value={{ Skeleton: { cardBelow: "lg" } }}>
      <Skeleton preset="table" rows={1} columns={1} />
    </KitDefaults>,
  );
  expect(screen.getByRole("status")).toHaveAttribute("data-card-below", "lg");
});

describe("Skeleton presets metric e form", () => {
  it("metric desenha o selo e o gráfico só quando pedidos", () => {
    const { container, rerender } = render(<Skeleton preset="metric" />);
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-slot=skeleton-block]")).toHaveLength(2);
    rerender(<Skeleton preset="metric" delta sparkline />);
    expect(container.querySelectorAll("[data-slot=skeleton-block]")).toHaveLength(4);
  });

  it("form desenha rótulo e campo por campo, mais os botões das ações", () => {
    const { container, rerender } = render(<Skeleton preset="form" fields={4} actions={2} />);
    expect(container.querySelectorAll("[data-slot=skeleton-block]")).toHaveLength(4 * 2 + 2);
    rerender(<Skeleton preset="form" fields={2} actions={0} />);
    expect(container.querySelectorAll("[data-slot=skeleton-block]")).toHaveLength(4);
  });
});
