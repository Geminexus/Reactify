import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { matchesWidth } from "../../../test/match-media";
import { Button } from "../../actions/button/button";
import { Confirmation, type ConfirmationProps } from "./confirmation";

beforeEach(() => {
  // O jsdom não tem `matchMedia`; o Dialog lê o breakpoint da tela por ele.
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matchesWidth(query, 1280),
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

const invoice = {
  title: "Excluir a fatura?",
  confirmLabel: "Excluir fatura",
  destructive: true,
} satisfies Partial<ConfirmationProps>;

/** Promessa que o teste resolve na hora que quiser. */
function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("Confirmation não controlada", () => {
  function renderWithTrigger(onConfirm: ConfirmationProps["onConfirm"]) {
    render(<Confirmation {...invoice} trigger={<Button>Excluir</Button>} onConfirm={onConfirm} />);
  }

  async function openAndConfirm() {
    await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
  }

  it("fecha quando onConfirm resolve", async () => {
    const run = deferred();
    renderWithTrigger(() => run.promise);
    await openAndConfirm();

    expect(screen.getByRole("alertdialog")).toHaveAttribute("aria-busy", "true");
    await act(async () => run.resolve());

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("mostra o erro quando onConfirm rejeita e segue aberta", async () => {
    renderWithTrigger(() => Promise.reject({ problem: { detail: "Fatura já paga" } }));
    await openAndConfirm();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Não foi possível concluir");
    expect(alert).toHaveTextContent("Fatura já paga");
    expect(screen.getByRole("alertdialog", { name: "Excluir a fatura?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Excluir fatura" })).toBeEnabled();
  });

  it("onConfirm que lança antes da Promise mostra o erro, sem ficar carregando", async () => {
    renderWithTrigger(() => {
      throw { problem: { detail: "Fatura já paga" } };
    });
    await openAndConfirm();

    expect(await screen.findByRole("alert")).toHaveTextContent("Fatura já paga");
    expect(screen.getByRole("alertdialog")).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeEnabled();
  });
});

describe("Confirmation controlada", () => {
  it("fechada pelo app e reaberta, não mostra o erro antigo", async () => {
    const props = {
      ...invoice,
      onOpenChange: () => {},
      onConfirm: () => Promise.reject(new Error("rede")),
    };
    const { rerender } = render(<Confirmation {...props} open />);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    await screen.findByRole("alert");

    rerender(<Confirmation {...props} open={false} />);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    rerender(<Confirmation {...props} open />);

    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("a Promise de uma abertura anterior não age na caixa reaberta", async () => {
    const run = deferred();
    const onOpenChange = vi.fn();
    const props = { ...invoice, onOpenChange, onConfirm: () => run.promise };
    const { rerender } = render(<Confirmation {...props} open />);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));

    rerender(<Confirmation {...props} open={false} />);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    rerender(<Confirmation {...props} open />);
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    await act(async () => run.resolve());

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alertdialog")).not.toHaveAttribute("aria-busy");
  });
});
