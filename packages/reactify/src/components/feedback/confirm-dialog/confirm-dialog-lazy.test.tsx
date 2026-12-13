import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitProvider } from "../../../lib/kit-provider";
import { confirm } from "./confirm-dialog";

// Arquivo à parte de propósito: cada arquivo de teste tem o próprio grafo de
// módulos, então aqui a caixa do `confirm()` ainda não foi baixada quando o
// primeiro pedido chega.
describe("confirm() com a caixa ainda carregando", () => {
  it("guarda os pedidos feitos antes da caixa chegar: o segundo cancela o primeiro e abre", async () => {
    render(
      <KitProvider>
        <p>app</p>
      </KitProvider>,
    );
    let first!: Promise<boolean>;
    let second!: Promise<boolean>;
    act(() => {
      first = confirm({ title: "Excluir a fatura?", confirmLabel: "Excluir fatura" });
      second = confirm({ title: "Arquivar o pedido?", confirmLabel: "Arquivar pedido" });
    });
    // O `KitProvider` não traz a caixa: ela chega depois, por `import()`.
    expect(screen.queryByRole("alertdialog")).toBeNull();

    await screen.findByRole("alertdialog", { name: "Arquivar o pedido?" });
    await expect(first).resolves.toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Arquivar pedido" }));
    await expect(second).resolves.toBe(true);
  });
});
