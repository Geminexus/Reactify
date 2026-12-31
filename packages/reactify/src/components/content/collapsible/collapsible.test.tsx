import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Collapsible, useCollapsible } from "./collapsible";

function CloseFromInside() {
  const section = useCollapsible();
  return (
    <button type="button" onClick={section?.close}>
      Aplicar
    </button>
  );
}

describe("Collapsible", () => {
  it("o botão abre e fecha, com aria-expanded apontando o trecho", async () => {
    const onOpenChange = vi.fn();
    render(
      <Collapsible trigger="Filtros avançados" onOpenChange={onOpenChange}>
        Só pedidos atrasados.
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Filtros avançados" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Só pedidos atrasados.")).not.toBeInTheDocument();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const content = screen.getByText("Só pedidos atrasados.");
    expect(trigger).toHaveAttribute("aria-controls", content.parentElement?.id);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("pelo teclado: Enter e espaço no botão alternam", async () => {
    render(<Collapsible trigger="Detalhes">Entrega na portaria.</Collapsible>);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Detalhes" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByText("Entrega na portaria.")).toBeInTheDocument();
    await userEvent.keyboard(" ");
    expect(screen.getByRole("button", { name: "Detalhes" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("o conteúdo fecha o trecho pelo `useCollapsible()` e pela função com estado", async () => {
    const onOpenChange = vi.fn();
    render(
      <Collapsible trigger="Filtros" defaultOpen onOpenChange={onOpenChange}>
        {({ open }) => (
          <>
            <span>{open ? "aberto" : "fechado"}</span>
            <CloseFromInside />
          </>
        )}
      </Collapsible>,
    );
    expect(screen.getByText("aberto")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Filtros" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("controlado sem botão: o `open` do app manda e o `panelId` nomeia o trecho", () => {
    const { rerender } = render(
      <Collapsible open={false} panelId="detalhes-do-pedido">
        Nota fiscal 1042.
      </Collapsible>,
    );
    expect(screen.queryByText("Nota fiscal 1042.")).not.toBeInTheDocument();
    rerender(
      <Collapsible open panelId="detalhes-do-pedido">
        Nota fiscal 1042.
      </Collapsible>,
    );
    expect(screen.getByText("Nota fiscal 1042.").parentElement).toHaveAttribute(
      "id",
      "detalhes-do-pedido",
    );
  });

  it("`disabled` não abre; `keepMounted` deixa o conteúdo fechado no DOM", async () => {
    render(
      <Collapsible trigger="Observações" disabled keepMounted>
        Entregar na portaria.
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Observações" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Entregar na portaria.")).not.toBeVisible();
  });

  it("sem botão, sem `open` e sem função no conteúdo, avisa em dev como abrir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Collapsible>Nada abre este trecho.</Collapsible>);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("nada abre o trecho"));
    error.mockRestore();
  });
});
