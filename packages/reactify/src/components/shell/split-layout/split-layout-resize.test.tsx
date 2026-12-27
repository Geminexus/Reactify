import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SplitLayout, useSplitLayout } from "./split-layout";
import { Button } from "../../actions/button/button";

afterEach(() => {
  window.localStorage.clear();
});

function FiltersButton() {
  const split = useSplitLayout();
  return (
    <Button onClick={split?.toggle}>
      {split?.collapsed ? "Mostrar filtros" : "Esconder filtros"}
    </Button>
  );
}

describe("SplitLayout: redimensionar e recolher", () => {
  it("a alça é um separador com valor: as setas mudam a largura e Home/End vão aos limites", () => {
    const onAsideSizeChange = vi.fn();
    render(
      <SplitLayout
        resizable
        defaultAsideSize={320}
        asideMinSize={240}
        asideMaxSize={480}
        onAsideSizeChange={onAsideSizeChange}
        aside={<p>Detalhe</p>}
        asideLabel="Detalhe do pedido"
      >
        <p>Pedidos</p>
      </SplitLayout>,
    );
    const handle = screen.getByRole("separator", { name: "Redimensionar a lateral" });
    expect(handle).toHaveAttribute("aria-valuenow", "320");
    expect(handle).toHaveAttribute("aria-valuemin", "240");
    expect(handle).toHaveAttribute("aria-valuemax", "480");

    // A lateral fica no fim: a seta para a esquerda leva a divisa e a alarga.
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(onAsideSizeChange).toHaveBeenLastCalledWith(336);
    expect(handle).toHaveAttribute("aria-valuenow", "336");

    fireEvent.keyDown(handle, { key: "End" });
    expect(handle).toHaveAttribute("aria-valuenow", "480");
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(handle).toHaveAttribute("aria-valuenow", "480");
    fireEvent.keyDown(handle, { key: "Home" });
    expect(handle).toHaveAttribute("aria-valuenow", "240");
  });

  it("sem resizable nem collapsible não há divisa: a peça segue como era", () => {
    render(
      <SplitLayout aside={<p>Resumo</p>}>
        <p>Itens</p>
      </SplitLayout>,
    );
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(document.querySelector("[data-slot=split-layout-handle]")).toBeNull();
  });

  it("o conteúdo recolhe e mostra a lateral pelo useSplitLayout, e o botão da divisa também", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SplitLayout collapsible aside={<p>Filtros</p>} asideLabel="Filtros">
        <FiltersButton />
      </SplitLayout>,
    );
    const root = container.querySelector("[data-slot=split-layout]")!;
    expect(root).not.toHaveAttribute("data-collapsed");

    await user.click(screen.getByRole("button", { name: "Esconder filtros" }));
    expect(root).toHaveAttribute("data-collapsed");
    expect(screen.getByRole("button", { name: "Mostrar a lateral" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await user.click(screen.getByRole("button", { name: "Mostrar a lateral" }));
    expect(root).not.toHaveAttribute("data-collapsed");
    expect(screen.getByRole("button", { name: "Esconder filtros" })).toBeInTheDocument();
  });

  it("storageKey lembra a largura e o recolhido na visita seguinte", () => {
    const props = { resizable: true, collapsible: true, storageKey: "pedidos-detalhe" };
    const first = render(
      <SplitLayout {...props} defaultAsideSize={300} aside={<p>Detalhe</p>}>
        <p>Pedidos</p>
      </SplitLayout>,
    );
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowLeft" });
    first.unmount();

    render(
      <SplitLayout {...props} defaultAsideSize={300} aside={<p>Detalhe</p>}>
        <p>Pedidos</p>
      </SplitLayout>,
    );
    expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "316");
  });
});
