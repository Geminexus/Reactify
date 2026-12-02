import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Page } from "./page";

function renderPage(saveBar: { dirty: boolean; saving?: boolean }) {
  const onSave = vi.fn();
  const onReset = vi.fn();
  const view = render(
    <Page title="Política de frete" saveBar={{ ...saveBar, onSave, onReset }}>
      <p>Regras de frete grátis</p>
    </Page>,
  );
  return { ...view, onSave, onReset };
}

describe("Page — barra de salvar", () => {
  it("não aparece sem alteração pendente", () => {
    renderPage({ dirty: false });

    expect(screen.queryByRole("button", { name: "Descartar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("aparece com alteração pendente e some quando ela é resolvida", () => {
    const { rerender, onSave, onReset } = renderPage({ dirty: true });
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();

    rerender(
      <Page title="Política de frete" saveBar={{ dirty: false, onSave, onReset }}>
        <p>Regras de frete grátis</p>
      </Page>,
    );
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("Descartar chama onReset e Salvar chama onSave", async () => {
    const user = userEvent.setup();
    const { onSave, onReset } = renderPage({ dirty: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("salvando, não deixa descartar nem salvar de novo", async () => {
    const user = userEvent.setup();
    const { onSave, onReset } = renderPage({ dirty: true, saving: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    await user.click(screen.getByRole("button", { name: /Salvar|Salvando/ }));
    expect(onReset).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
