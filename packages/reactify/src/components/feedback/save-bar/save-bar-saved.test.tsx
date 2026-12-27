import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { SaveBar } from "./save-bar";
import { KitDefaults } from "../../../lib/kit-defaults";

/** Uma tela com alteração pendente: salvar grava e limpa o `dirty`. */
function Editor({ persistent }: { persistent?: boolean }) {
  const [dirty, setDirty] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setDirty(true)}>
        Editar
      </button>
      <SaveBar
        dirty={dirty}
        persistent={persistent}
        onDiscard={() => setDirty(false)}
        onSave={async () => {
          await Promise.resolve();
          setDirty(false);
        }}
      />
    </>
  );
}

describe("SaveBar: confirmação de salvo, persistente e aviso ao sair", () => {
  it("depois de salvar, confirma 'Alterações salvas' sem botões e some sozinha", async () => {
    const user = userEvent.setup();
    // Tempo curto de sucesso: o teste não depende de relógio falso.
    render(
      <KitDefaults value={{ Timing: { success: 400 } }}>
        <Editor />
      </KitDefaults>,
    );

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    const region = await screen.findByRole("region", { name: "Alterações salvas" });
    expect(region).toHaveAttribute("data-saved");
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();

    await waitFor(() => expect(screen.queryByRole("region")).not.toBeInTheDocument());
  });

  it("descartar não confirma nada: a barra some na hora", async () => {
    const user = userEvent.setup();
    render(<Editor />);
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("persistent fica à vista sem alteração, com os botões desabilitados", async () => {
    const user = userEvent.setup();
    render(<Editor persistent />);
    await user.click(screen.getByRole("button", { name: "Descartar" }));

    expect(screen.getByRole("region", { name: "Alterações salvas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Descartar" })).toBeDisabled();
  });

  it("com dirty, cancela o beforeunload; sem dirty ou com warnOnUnload={false}, não", () => {
    const fire = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const props = { onSave: vi.fn(), onDiscard: vi.fn() };
    const { rerender } = render(<SaveBar dirty {...props} />);
    expect(fire()).toBe(true);
    rerender(<SaveBar dirty warnOnUnload={false} {...props} />);
    expect(fire()).toBe(false);
    rerender(<SaveBar dirty={false} {...props} />);
    expect(fire()).toBe(false);
  });
});
