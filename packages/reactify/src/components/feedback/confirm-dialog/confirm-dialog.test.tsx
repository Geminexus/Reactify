import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { confirm, ConfirmHost } from "./confirm-dialog";

const options = { title: "Excluir o agente?", confirmLabel: "Excluir agente", destructive: true };

describe("confirm()", () => {
  it("resolve true ao confirmar", async () => {
    render(<ConfirmHost />);
    let result!: Promise<boolean>;
    act(() => {
      result = confirm(options);
    });
    await userEvent.click(await screen.findByRole("button", { name: "Excluir agente" }));
    await expect(result).resolves.toBe(true);
  });

  it("resolve false ao cancelar", async () => {
    render(<ConfirmHost />);
    let result!: Promise<boolean>;
    act(() => {
      result = confirm(options);
    });
    await userEvent.click(await screen.findByRole("button", { name: "Cancelar" }));
    await expect(result).resolves.toBe(false);
  });

  it("resolve false com Esc", async () => {
    render(<ConfirmHost />);
    let result!: Promise<boolean>;
    act(() => {
      result = confirm(options);
    });
    await screen.findByRole("alertdialog");
    await userEvent.keyboard("{Escape}");
    await expect(result).resolves.toBe(false);
  });

  it("rejeita sem host montado", async () => {
    await expect(confirm(options)).rejects.toThrow(/ConfirmHost/);
  });

  it("uma segunda chamada resolve a primeira com false", async () => {
    render(<ConfirmHost />);
    let first!: Promise<boolean>;
    let second!: Promise<boolean>;
    act(() => {
      first = confirm(options);
    });
    await screen.findByRole("alertdialog");
    act(() => {
      second = confirm({ ...options, title: "Excluir outro?" });
    });
    await expect(first).resolves.toBe(false);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir agente" }));
    await expect(second).resolves.toBe(true);
  });

  it("desmontar o host resolve a confirmação pendente com false", async () => {
    const { unmount } = render(<ConfirmHost />);
    let result!: Promise<boolean>;
    act(() => {
      result = confirm(options);
    });
    await screen.findByRole("alertdialog");
    unmount();
    await expect(result).resolves.toBe(false);
  });
});
