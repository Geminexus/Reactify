import { useState } from "react";
import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitProvider } from "../../../lib/kit-provider";
import { Dialog } from "../../overlay/dialog/dialog";
import { confirm } from "./confirm-dialog";

const options = { title: "Excluir a fatura?", confirmLabel: "Excluir fatura", destructive: true };

/** O app só monta o `KitProvider`; o host do `confirm()` vem com ele. */
function renderApp() {
  return render(
    <KitProvider>
      <p>app</p>
    </KitProvider>,
  );
}

function ask(next = options) {
  let result!: Promise<boolean>;
  act(() => {
    result = confirm(next);
  });
  return result;
}

describe("confirm()", () => {
  it("resolve true ao confirmar", async () => {
    renderApp();
    const result = ask();
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    await expect(result).resolves.toBe(true);
  });

  it("resolve false ao cancelar", async () => {
    renderApp();
    const result = ask();
    await userEvent.click(await screen.findByRole("button", { name: "Cancelar" }));
    await expect(result).resolves.toBe(false);
  });

  it("resolve false com Esc", async () => {
    renderApp();
    const result = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    await userEvent.keyboard("{Escape}");
    await expect(result).resolves.toBe(false);
  });

  it("o KitProvider monta um host só: abre um diálogo", async () => {
    renderApp();
    void ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
  });

  it("rejeita sem KitProvider montado", async () => {
    await expect(confirm(options)).rejects.toThrow(/KitProvider/);
  });

  it("uma segunda chamada resolve a primeira com false", async () => {
    renderApp();
    const first = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    const second = ask({ ...options, title: "Excluir outro?" });
    await expect(first).resolves.toBe(false);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    await expect(second).resolves.toBe(true);
  });

  it("desmontar o provider resolve a confirmação pendente com false", async () => {
    const { unmount } = renderApp();
    const result = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    unmount();
    await expect(result).resolves.toBe(false);
  });
});

describe("confirm() com um Dialog aberto", () => {
  function Screen() {
    const [open, setOpen] = useState(true);
    return (
      <KitProvider>
        <p>{open ? "estado: aberto" : "estado: fechado"}</p>
        <Dialog open={open} onOpenChange={setOpen} title="Editar fatura" confirmOnClose>
          <input aria-label="Nome" />
        </Dialog>
      </KitProvider>
    );
  }

  it("confirmar não fecha o Dialog de baixo nem dispara o confirmOnClose", async () => {
    render(<Screen />);
    await screen.findByRole("dialog", { name: "Editar fatura" });
    const result = ask();

    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));

    await expect(result).resolves.toBe(true);
    expect(screen.queryByRole("alertdialog", { name: "Descartar alterações?" })).toBeNull();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("Esc fecha só a confirmação", async () => {
    render(<Screen />);
    await screen.findByRole("dialog", { name: "Editar fatura" });
    const result = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });

    await userEvent.keyboard("{Escape}");

    await expect(result).resolves.toBe(false);
    expect(screen.queryByRole("alertdialog", { name: "Descartar alterações?" })).toBeNull();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("confirm() com providers aninhados", () => {
  it("usa as mensagens do provider raiz, não as do aninhado", async () => {
    const root = (nested: boolean) => (
      <KitProvider messages={{ cancel: "Voltar" }}>
        {nested && (
          <KitProvider messages={{ cancel: "Desistir" }}>
            <p>trecho</p>
          </KitProvider>
        )}
      </KitProvider>
    );
    // O trecho aninhado monta depois da raiz: seria o último host registrado.
    const { rerender } = render(root(false));
    rerender(root(true));
    void ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Desistir" })).not.toBeInTheDocument();
  });
});
