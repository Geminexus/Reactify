import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { ChipGroup, type ChipGroupItem } from "./chip-group";

const swatches: ChipGroupItem[] = [
  { value: "marca", label: "Marca", color: "primary" },
  { value: "azul", label: "Azul", color: "#1d4ed8" },
  { value: "livre", label: "Livre" },
];

describe("ChipGroup: color do item", () => {
  it("desenha o ponto na cor exata: o sólido do tom ou a cor livre", () => {
    render(<ChipGroup label="Cor da marca" items={swatches} />);

    const dot = (name: string) =>
      screen.getByRole("button", { name }).querySelector<HTMLElement>("[data-slot=chip-group-dot]");
    expect(dot("Marca")?.style.getPropertyValue("--chip-dot")).toBe("var(--primary)");
    expect(dot("Azul")?.style.getPropertyValue("--chip-dot")).toBe("#1d4ed8");
    expect(dot("Livre")).toBeNull();
  });
});

describe("ChipGroup: slots.chip", () => {
  it("recebe o item e o estado; o renderDefault mantém o chip do kit, que marca", async () => {
    const user = userEvent.setup();
    render(
      <ChipGroup
        label="Cor da marca"
        items={swatches}
        slots={{
          chip: ({ item, pressed }, renderDefault) => (
            <span data-testid={`casa-${item.value}`} data-on={pressed || undefined}>
              {renderDefault()}
            </span>
          ),
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Azul" }));

    expect(screen.getByRole("button", { name: "Azul" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("casa-azul")).toHaveAttribute("data-on");
    expect(screen.getByTestId("casa-marca")).not.toHaveAttribute("data-on");
  });

  it("sem o renderDefault, o desenho do app recebe as props do botão e segue no grupo", async () => {
    const user = userEvent.setup();
    render(
      <KitDefaults
        value={{
          ChipGroup: {
            slots: {
              chip: ({ item, props }) => (
                <button {...props} type="button">
                  {`Amostra ${item.textValue ?? String(item.label)}`}
                </button>
              ),
            },
          },
        }}
      >
        <ChipGroup label="Cor da marca" items={swatches} />
      </KitDefaults>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Marca" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    const blue = screen.getByRole("button", { name: "Azul" });
    expect(blue).toHaveFocus();
    expect(blue).toHaveTextContent("Amostra Azul");

    await user.keyboard(" ");
    expect(blue).toHaveAttribute("aria-pressed", "true");
  });

  it("sem o renderDefault, com rótulo em nó sem textValue, avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ChipGroup
        label="Cor da marca"
        items={[{ value: "azul", label: <b>Azul</b> }]}
        slots={{ chip: ({ props }) => <button {...props} type="button" /> }}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("`slots.chip` sem `renderDefault`"));
    error.mockRestore();
  });
});
