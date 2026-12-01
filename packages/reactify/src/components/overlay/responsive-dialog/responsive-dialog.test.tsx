import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ResponsiveDialog } from "./responsive-dialog";

function Harness({ onAttemptClose }: { onAttemptClose: () => boolean | Promise<boolean> }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <p>{open ? "estado: aberto" : "estado: fechado"}</p>
      <ResponsiveDialog
        open={open}
        onOpenChange={setOpen}
        title="Editar agente"
        description="Alterações ainda não salvas."
        onAttemptClose={onAttemptClose}
      >
        <input aria-label="Nome" />
      </ResponsiveDialog>
    </>
  );
}

// Listeners `change` registrados no MediaQueryList simulado: o teste do
// breakpoint os dispara como o navegador faria ao girar a tela.
const changeListeners = new Set<() => void>();

function setViewport(width: number) {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: width < 768,
    addEventListener: (_type: string, listener: () => void) => changeListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => changeListeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
}

/** Muda a largura e avisa quem escuta o breakpoint, como o navegador. */
function resizeTo(width: number) {
  setViewport(width);
  act(() => changeListeners.forEach((listener) => listener()));
}

afterEach(() => {
  vi.restoreAllMocks();
  changeListeners.clear();
});

describe.each([
  ["desktop (Dialog)", 1280],
  ["celular (Drawer)", 390],
])("ResponsiveDialog no %s", (_name, width) => {
  beforeEach(() => {
    changeListeners.clear();
    setViewport(width);
  });

  it("Esc com onAttemptClose devolvendo false mantém aberto", async () => {
    const onAttemptClose = vi.fn(() => false);
    render(<Harness onAttemptClose={onAttemptClose} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(onAttemptClose).toHaveBeenCalled());
    expect(screen.getByRole("dialog", { name: "Editar agente" })).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("clique no botão Fechar com false mantém aberto", async () => {
    const onAttemptClose = vi.fn(() => false);
    render(<Harness onAttemptClose={onAttemptClose} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    await waitFor(() => expect(onAttemptClose).toHaveBeenCalled());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("devolver true fecha", async () => {
    render(<Harness onAttemptClose={() => true} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("espera a promessa: false mantém, true fecha", async () => {
    const answers = [false, true];
    const onAttemptClose = vi.fn(async () => answers.shift() ?? true);
    render(<Harness onAttemptClose={onAttemptClose} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onAttemptClose).toHaveBeenCalledTimes(1));
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });
});

describe("ResponsiveDialog clique fora (desktop)", () => {
  it("clique no fundo com false mantém aberto", async () => {
    setViewport(1280);
    const onAttemptClose = vi.fn(() => false);
    render(<Harness onAttemptClose={onAttemptClose} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    const backdrop = document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]');
    expect(backdrop).not.toBeNull();
    await userEvent.click(backdrop!);

    await waitFor(() => expect(onAttemptClose).toHaveBeenCalled());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("ResponsiveDialog guard em andamento", () => {
  beforeEach(() => setViewport(1280));

  it("Esc duplo com resposta pendente chama onAttemptClose uma vez só", async () => {
    let resolveAttempt: (value: boolean) => void = () => {};
    const onAttemptClose = vi.fn(
      () => new Promise<boolean>((resolve) => (resolveAttempt = resolve)),
    );
    render(<Harness onAttemptClose={onAttemptClose} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    await userEvent.keyboard("{Escape}{Escape}");
    expect(onAttemptClose).toHaveBeenCalledTimes(1);

    await act(async () => resolveAttempt(false));
    await userEvent.keyboard("{Escape}");
    expect(onAttemptClose).toHaveBeenCalledTimes(2);
  });

  it("promessa rejeitada mantém aberto e registra o erro no console", async () => {
    const failure = new Error("falha");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const onAttemptClose = vi.fn(() => Promise.reject(failure));
    render(<Harness onAttemptClose={onAttemptClose} />);
    await screen.findByRole("dialog", { name: "Editar agente" });

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure));
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("ResponsiveDialog e o breakpoint com o diálogo aberto", () => {
  it.each([
    ["Dialog para Drawer", 1280, 390, "dialog-content"],
    ["Drawer para Dialog", 390, 1280, "drawer-popup"],
  ])(
    "cruzar 768px aberto (%s) não desmonta o corpo: o digitado sobrevive",
    async (_n, from, to, slot) => {
      setViewport(from);
      render(<Harness onAttemptClose={() => true} />);
      const input = await screen.findByRole("textbox", { name: "Nome" });
      await userEvent.type(input, "Triagem");

      resizeTo(to);

      expect(screen.getByRole("textbox", { name: "Nome" })).toBe(input);
      expect(input).toHaveValue("Triagem");
      // Segue no modo em que abriu, mesmo depois do corte.
      expect(document.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    },
  );

  it("abre já no modo certo: celular abre direto como bottom-sheet", async () => {
    setViewport(390);
    render(<Harness onAttemptClose={() => true} />);
    await screen.findByRole("dialog", { name: "Editar agente" });
    expect(document.querySelector('[data-slot="drawer-popup"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="dialog-content"]')).toBeNull();
  });
});
