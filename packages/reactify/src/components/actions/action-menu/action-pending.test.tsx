import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ActionBar } from "../action-bar/action-bar";
import { KitProvider } from "../../../lib/kit-provider";

/** Uma promessa que o teste termina quando quer. */
function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
}

describe("ação assíncrona (onSelect que devolve promessa)", () => {
  it("fica em andamento até a promessa terminar e avisa o sucesso", async () => {
    const user = userEvent.setup();
    const work = deferred();
    const onSelect = vi.fn(() => work.promise);
    render(
      <KitProvider>
        <ActionBar
          overflowBelow={false}
          actions={[
            { id: "export", label: "Exportar", onSelect, successMessage: "Exportação pronta" },
          ]}
        />
      </KitProvider>,
    );
    const button = screen.getByRole("button", { name: "Exportar" });
    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    // Em andamento, o segundo clique não roda de novo.
    await user.click(button);
    expect(onSelect).toHaveBeenCalledTimes(1);

    work.resolve();
    await waitFor(() => expect(button).not.toHaveAttribute("aria-busy"));
    expect(await screen.findByText("Exportação pronta")).toBeInTheDocument();
  });

  it("a rejeição vira aviso com o detalhe do erro, nunca a message crua", async () => {
    const user = userEvent.setup();
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = Object.assign(new Error("Request failed with status code 409"), {
      detail: "O pedido já foi faturado",
    });
    render(
      <KitProvider>
        <ActionBar
          overflowBelow={false}
          actions={[
            { id: "cancel", label: "Cancelar pedido", onSelect: () => Promise.reject(failure) },
          ]}
        />
      </KitProvider>,
    );
    const button = screen.getByRole("button", { name: "Cancelar pedido" });
    await user.click(button);
    expect(await screen.findByText("O pedido já foi faturado")).toBeInTheDocument();
    expect(screen.queryByText(/Request failed/)).not.toBeInTheDocument();
    await waitFor(() => expect(button).not.toHaveAttribute("aria-busy"));
    expect(logged).toHaveBeenCalledWith(failure);
    logged.mockRestore();
  });
});
