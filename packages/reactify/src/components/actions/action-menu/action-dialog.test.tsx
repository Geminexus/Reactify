import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";

import { KitProvider } from "../../../lib/kit-provider";
import { runAction } from "./run-action";

// Cada arquivo de teste tem o próprio grafo de módulos: aqui o diálogo do
// host da raiz ainda não foi baixado quando a primeira ação pede para abrir.
describe("ActionConfig.dialog no host da raiz", () => {
  it("abre o diálogo pedido antes de ele carregar, e a última abertura vale", async () => {
    render(
      <KitProvider>
        <p>app</p>
      </KitProvider>,
    );
    act(() => {
      void runAction({ label: "Nova entrega", dialog: { title: "Nova entrega" } });
      void runAction({
        label: "Novo pedido",
        dialog: { title: "Novo pedido", children: <p>Itens do pedido</p> },
      });
    });
    expect(screen.queryByRole("dialog")).toBeNull();

    expect(await screen.findByRole("dialog", { name: "Novo pedido" })).toHaveTextContent(
      "Itens do pedido",
    );
    expect(screen.queryByRole("dialog", { name: "Nova entrega" })).toBeNull();
  });
});
