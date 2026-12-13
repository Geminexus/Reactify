import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { AZ_INDEX_LABELS, ScrollIndex, indexPosition } from "./scroll-index";

const sections = [
  { label: "A", offset: 0 },
  { label: "C", offset: 2 },
];

function Customers(props: {
  onJump?: (label: string, offset: number) => void;
  labels?: readonly string[];
}) {
  return (
    <ScrollIndex sections={sections} layout="column" {...props}>
      <ul>
        {["Ana", "Alice", "Carla", "Caio"].map((name, index) => (
          <li key={name} {...indexPosition(index)}>
            {name}
          </li>
        ))}
      </ul>
    </ScrollIndex>
  );
}

describe("ScrollIndex", () => {
  it("a faixa tem um botão por rótulo, e o rótulo sem itens fica desabilitado", () => {
    render(<Customers labels={AZ_INDEX_LABELS} />);
    const nav = screen.getByRole("navigation", { name: "Índice" });

    expect(nav.querySelectorAll("button")).toHaveLength(27);
    expect(screen.getByRole("button", { name: "C" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "B" })).toBeDisabled();
  });

  it("o salto chama onJump com a seção e a posição do primeiro item", async () => {
    const onJump = vi.fn();
    render(<Customers onJump={onJump} />);

    await userEvent.click(screen.getByRole("button", { name: "C" }));
    expect(onJump).toHaveBeenCalledWith("C", 2);
  });

  it("sem seções, nem faixa nem chip; a lista aparece", () => {
    render(
      <ScrollIndex sections={[]}>
        <p>Sem ordem por nome</p>
      </ScrollIndex>,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByText("Sem ordem por nome")).toBeInTheDocument();
  });

  it("o slot item troca o conteúdo do rótulo, com o estado", () => {
    render(
      <ScrollIndex
        sections={sections}
        layout="column"
        slots={{ item: ({ label, present }) => (present ? `${label}•` : label) }}
      >
        <p>Lista</p>
      </ScrollIndex>,
    );
    expect(screen.getByRole("button", { name: "C•" })).toBeInTheDocument();
  });

  it("indexPosition marca a posição do item", () => {
    expect(indexPosition(7)).toEqual({ "data-index-pos": "7" });
  });
});
