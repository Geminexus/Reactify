import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Button } from "../components/actions/button/button";
import { Card } from "../components/content/card/card";
import { Dialog } from "../components/overlay/dialog/dialog";
import { Drawer } from "../components/shell/drawer/drawer";
import { SplitLayout } from "../components/shell/split-layout/split-layout";

// As peças que fornecem o escopo de contêiner (painéis, drawer, diálogo e, por
// opt-in, o cartão): o `hide` de dentro resolve pelo contêiner (`@kit-`), o
// `breakpointsOf="screen"` volta à tela e o `hide` da própria peça segue o pai.

function exportButton() {
  return screen.getByRole("button", { name: "Exportar pedidos" });
}

describe("escopo de contêiner nas peças", () => {
  it('com `breakpointsOf="container"`, o `hide` de dentro do Card resolve pelo contêiner', () => {
    render(
      <Card title="Pedidos" breakpointsOf="container">
        <Button hide="md">Exportar pedidos</Button>
      </Card>,
    );
    expect(exportButton()).toHaveClass("@kit-md:hidden");
    expect(exportButton()).not.toHaveClass("md:hidden");
  });

  it("sem o opt-in, o Card herda o escopo do painel em volta", () => {
    render(
      <SplitLayout
        asideLabel="Resumo"
        aside={
          <Card title="Resumo do pedido">
            <Button hide="md">Exportar pedidos</Button>
          </Card>
        }
      >
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    expect(exportButton()).toHaveClass("@kit-md:hidden");
  });

  it('`breakpointsOf="screen"` no Card escapa do painel em volta', () => {
    render(
      <SplitLayout
        asideLabel="Resumo"
        aside={
          <Card title="Resumo do pedido" breakpointsOf="screen">
            <Button hide="md">Exportar pedidos</Button>
          </Card>
        }
      >
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    expect(exportButton()).toHaveClass("md:hidden");
  });

  it("sem o opt-in e fora de contêiner, o conteúdo do Card segue a tela", () => {
    render(
      <Card title="Pedidos">
        <Button hide="md">Exportar pedidos</Button>
      </Card>,
    );
    expect(exportButton()).toHaveClass("md:hidden");
  });

  it("trocar o `breakpointsOf` do Card não remonta o conteúdo", async () => {
    const card = (breakpointsOf?: "container") => (
      <Card title="Pedido 1042" breakpointsOf={breakpointsOf}>
        <input aria-label="Observação" />
      </Card>
    );
    const { rerender } = render(card());
    await userEvent.type(screen.getByRole("textbox", { name: "Observação" }), "Entregar à tarde");
    rerender(card("container"));
    expect(screen.getByRole("textbox", { name: "Observação" })).toHaveValue("Entregar à tarde");
  });

  it("o `hide` do próprio Card segue o escopo do pai, não o que ele cria", () => {
    render(
      <>
        <Card title="Faturas" headingLevel={2} hide="md" breakpointsOf="container" />
        <Card title="Clientes" breakpointsOf="container">
          <Card title="Entregas" headingLevel={3} hide="md" />
        </Card>
      </>,
    );
    expect(screen.getByRole("region", { name: "Faturas" })).toHaveClass("md:hidden");
    expect(screen.getByRole("region", { name: "Entregas" })).toHaveClass("@kit-md:hidden");
  });

  it("cada painel do SplitLayout é um contêiner, com o escape para a tela", () => {
    const { rerender } = render(
      <SplitLayout asideLabel="Resumo" aside={<Button hide="mobile">Exportar pedidos</Button>}>
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    expect(exportButton()).toHaveClass("@max-kit-md:hidden");
    rerender(
      <SplitLayout
        asideLabel="Resumo"
        breakpointsOf="screen"
        aside={<Button hide="mobile">Exportar pedidos</Button>}
      >
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    expect(exportButton()).toHaveClass("max-md:hidden");
  });

  it("a Drawer permanente é um contêiner; o `hide` dela segue o pai", () => {
    render(
      <Drawer label="Filtros de pedidos" hide="mobile">
        <Button hide="md">Exportar pedidos</Button>
      </Drawer>,
    );
    expect(exportButton()).toHaveClass("@kit-md:hidden");
    expect(screen.getByRole("complementary", { name: "Filtros de pedidos" })).toHaveClass(
      "max-md:hidden",
    );
  });

  it("a Drawer temporária não esconde o painel aberto (o fundo ficaria sem ele)", () => {
    render(
      <Drawer label="Filtros de pedidos" mode="temporary" defaultOpen hide="mobile">
        <Button hide="md">Exportar pedidos</Button>
      </Drawer>,
    );
    expect(screen.getByRole("dialog", { name: "Filtros de pedidos" })).not.toHaveClass(
      "max-md:hidden",
    );
    expect(exportButton()).toHaveClass("@kit-md:hidden");
  });

  it('com `breakpointsOf="container"`, o conteúdo do Dialog resolve pela caixa', () => {
    render(
      <Dialog title="Exportar" defaultOpen breakpointsOf="container">
        <Button hide="md">Exportar pedidos</Button>
      </Dialog>,
    );
    expect(exportButton()).toHaveClass("@kit-md:hidden");
    expect(screen.getByRole("dialog", { name: "Exportar" })).toHaveClass("@container");
  });

  it("sem o opt-in, o conteúdo do Dialog segue a tela", () => {
    render(
      <Dialog title="Exportar" defaultOpen>
        <Button hide="md">Exportar pedidos</Button>
      </Dialog>,
    );
    expect(exportButton()).toHaveClass("md:hidden");
    expect(screen.getByRole("dialog", { name: "Exportar" })).not.toHaveClass("@container");
  });

  it("sem o opt-in, o Dialog aberto de um painel segue a tela (o portal sai do painel)", () => {
    render(
      <SplitLayout
        asideLabel="Resumo"
        aside={
          <Dialog title="Exportar" defaultOpen>
            <Button hide="md">Exportar pedidos</Button>
          </Dialog>
        }
      >
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    expect(exportButton()).toHaveClass("md:hidden");
  });

  it("trocar o `breakpointsOf` do Dialog não remonta o conteúdo", async () => {
    const dialog = (breakpointsOf?: "container") => (
      <Dialog title="Observação" defaultOpen breakpointsOf={breakpointsOf}>
        <input aria-label="Observação do pedido" />
      </Dialog>
    );
    const { rerender } = render(dialog());
    const field = () => screen.getByRole("textbox", { name: "Observação do pedido" });
    await userEvent.type(field(), "Entregar à tarde");
    rerender(dialog("container"));
    expect(field()).toHaveValue("Entregar à tarde");
  });
});
