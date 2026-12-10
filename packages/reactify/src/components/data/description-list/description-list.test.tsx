import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KitDefaults } from "../../../lib/kit-defaults";
import { DescriptionList } from "./description-list";

const order = [
  { label: "Cliente", value: "Ana Souza" },
  { label: "Prazo de entrega", value: undefined },
  { label: "Total", value: "R$ 182,40" },
];

describe("DescriptionList — pares", () => {
  it("valor vazio (undefined, null ou texto vazio) é lido como sem valor; 0 é valor", () => {
    render(
      <DescriptionList
        items={[
          { label: "Prazo", value: undefined },
          { label: "Cupom", value: null },
          { label: "Observação", value: "" },
          { label: "Itens", value: 0 },
        ]}
      />,
    );

    const definitions = screen.getAllByRole("definition");
    for (const empty of definitions.slice(0, 3)) {
      expect(within(empty).getByText("Sem valor")).toBeInTheDocument();
    }
    expect(definitions[3]).toHaveTextContent("0");
  });

  it("sem pares, mostra o `empty` e marca data-empty", () => {
    const { container } = render(
      <DescriptionList items={[]} empty={<p>Nenhum dado de entrega.</p>} />,
    );

    expect(screen.getByText("Nenhum dado de entrega.")).toBeInTheDocument();
    expect(screen.queryByRole("term")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-empty");
  });

  it("par sem rótulo avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<DescriptionList items={[{ label: "", value: "Ana Souza" }]} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("par sem `label`"));
    error.mockRestore();
  });
});

describe("DescriptionList — carregando", () => {
  it("os valores viram esqueleto e os rótulos ficam; a região anuncia e a raiz fica ocupada", () => {
    const { container } = render(<DescriptionList items={order} loading />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Cliente",
      "Prazo de entrega",
      "Total",
    ]);
    expect(screen.queryByText("Ana Souza")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(container.firstElementChild).not.toHaveAttribute("data-empty");
  });

  it("sem pares, desenha três pares de esqueleto, não o `empty`", () => {
    render(<DescriptionList items={[]} loading empty={<p>Nenhum dado.</p>} />);

    expect(screen.getAllByRole("term")).toHaveLength(3);
    expect(screen.queryByText("Nenhum dado.")).not.toBeInTheDocument();
  });
});

describe("DescriptionList — layout", () => {
  it("data-layout diz o layout pedido; por breakpoint, vale o da base antes da medida", () => {
    const { container, rerender } = render(<DescriptionList items={order} />);
    expect(container.firstElementChild).toHaveAttribute("data-layout", "inline");

    rerender(<DescriptionList items={order} layout={{ base: "stacked", md: "inline" }} />);
    expect(container.firstElementChild).toHaveAttribute("data-layout", "stacked");
  });
});

describe("DescriptionList — layout no celular", () => {
  // Bug: o degrau de contêiner do padrão casava junto do `max-md:` do celular
  // num tablet em retrato; os degraus ficam presos à tela a partir do celular.
  it("`{ mobile }` composto com o KitDefaults prende os degraus de contêiner à tela", () => {
    const { container } = render(
      <KitDefaults value={{ DescriptionList: { layout: { base: "stacked", sm: "inline" } } }}>
        <DescriptionList items={order} layout={{ mobile: "stacked" }} />
      </KitDefaults>,
    );

    const classes = container.querySelector("dl > div")!.className.split(" ");
    expect(classes).toContain("md:@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]");
    expect(classes).toContain("max-md:grid-cols-1");
    expect(classes).not.toContain("@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]");
  });
});

describe("DescriptionList — slots", () => {
  it("o slot `value` recebe o par e a posição e embrulha o padrão com renderDefault", () => {
    render(
      <DescriptionList
        items={[
          { id: "cliente", label: "Cliente", value: "Ana Souza" },
          { id: "total", label: "Total", value: "R$ 182,40" },
        ]}
        slots={{
          value: ({ item, index }, renderDefault) =>
            item.id === "total" ? (
              <strong>
                {renderDefault()} ({index})
              </strong>
            ) : (
              renderDefault()
            ),
        }}
      />,
    );

    const definitions = screen.getAllByRole("definition");
    expect(definitions[0]).toHaveTextContent(/^Ana Souza$/);
    expect(within(definitions[1]!).getByText("R$ 182,40 (1)").tagName).toBe("STRONG");
  });
});
