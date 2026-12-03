import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Chip } from "./chip";

describe("Chip com fechar", () => {
  it("o botão de fechar tem o nome das mensagens do kit e chama onClose uma vez", async () => {
    const onClose = vi.fn();
    render(
      <Chip closable onClose={onClose}>
        Status: ativo
      </Chip>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Remover" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closeLabel troca o nome do botão de fechar", () => {
    render(
      <Chip closable closeLabel="Remover filtro Status" onClose={() => {}}>
        Status: ativo
      </Chip>,
    );

    expect(screen.getByRole("button", { name: "Remover filtro Status" })).toBeInTheDocument();
  });

  it("sem closable não há botão", () => {
    render(<Chip onClose={() => {}}>Status: ativo</Chip>);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Chip classNames", () => {
  it("classNames.close chega no botão de remover e o padrão do Chip soma no rótulo", () => {
    render(
      <KitDefaults
        value={{
          Button: { className: "custom-button-defaults" },
          Chip: { classNames: { label: "custom-label-defaults" } },
        }}
      >
        <Chip closable classNames={{ close: "custom-close-instance" }}>
          Frete grátis
        </Chip>
      </KitDefaults>,
    );

    const close = screen.getByRole("button", { name: /remover/i });
    expect(close).toHaveClass("custom-close-instance", "custom-button-defaults");
    expect(screen.getByText("Frete grátis")).toHaveClass("custom-label-defaults");
  });

  it("classNames.close vence o className dos padrões do Button no conflito", () => {
    render(
      <KitDefaults value={{ Button: { className: "size-9" } }}>
        <Chip closable classNames={{ close: "size-7" }}>
          Frete grátis
        </Chip>
      </KitDefaults>,
    );

    const close = screen.getByRole("button", { name: /remover/i });
    expect(close).toHaveClass("size-7");
    expect(close).not.toHaveClass("size-9");
  });

  it("classNames.prependIcon e appendIcon chegam na casa de cada ícone", () => {
    render(
      <Chip
        prependIcon={<svg data-testid="before" />}
        appendIcon={<svg data-testid="after" />}
        classNames={{ prependIcon: "custom-before", appendIcon: "custom-after" }}
      >
        Frete grátis
      </Chip>,
    );

    expect(screen.getByTestId("before").parentElement).toHaveClass("custom-before");
    expect(screen.getByTestId("after").parentElement).toHaveClass("custom-after");
  });
});
